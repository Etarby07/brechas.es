import clave from './clave.json'

const formato = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })
const cifradoDisponible = !!globalThis.crypto?.subtle
const codificador = new TextEncoder()
let clavePublica: Promise<CryptoKey> | undefined
const obtenerClave = () =>
  (clavePublica ??= crypto.subtle.importKey('jwk', clave, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, [
    'wrapKey',
  ]))

const nodosPorForm = new WeakMap<
  HTMLFormElement,
  {
    button: HTMLButtonElement
    estado: HTMLElement
    ayuda: HTMLElement
    usados: HTMLElement
    sinScript: HTMLElement
  }
>()

function nodosDe(form: HTMLFormElement) {
  let nodos = nodosPorForm.get(form)
  if (!nodos) {
    nodos = {
      button: form.querySelector<HTMLButtonElement>('button[type="submit"]')!,
      estado: form.querySelector<HTMLElement>('#estado')!,
      ayuda: form.querySelector<HTMLElement>('#minimo')!,
      usados: form.querySelector<HTMLElement>('#usados')!,
      sinScript: form.querySelector<HTMLElement>('#sin-script')!,
    }
    nodosPorForm.set(form, nodos)
  }
  return nodos
}

function actualizar(texto: HTMLTextAreaElement) {
  const { button, estado, ayuda, usados, sinScript } = nodosDe(texto.form!)
  const mensaje = texto.value.trim()
  const faltan = texto.minLength - mensaje.length
  usados.textContent = formato.format(texto.value.length)
  if (!texto.value) ayuda.textContent = `Mínimo ${texto.minLength} caracteres`
  else if (faltan > 0)
    ayuda.textContent = faltan === 1 ? 'Falta 1 carácter' : `Faltan ${faltan} caracteres`
  else ayuda.textContent = 'Solo texto'

  button.disabled =
    !cifradoDisponible || texto.readOnly || faltan > 0 || texto.value.length > texto.maxLength
  if (!cifradoDisponible)
    estado.textContent =
      'Para cifrar el aviso, abre la web por HTTPS en un navegador compatible con Web Crypto.'
  sinScript.hidden = true
  return { button, estado, mensaje }
}

function iniciar() {
  const texto = document.querySelector<HTMLTextAreaElement>('#aviso textarea#texto')
  if (texto) actualizar(texto)
}

function mostrarRecibo(form: HTMLFormElement, recibido: boolean) {
  const recibo = form.querySelector<HTMLElement>('#recibo')!
  const texto = form.querySelector<HTMLTextAreaElement>('#texto')!
  form.querySelector<HTMLElement>('#redaccion')!.hidden = recibido
  recibo.hidden = !recibido
  const destino = recibido ? recibo : texto
  destino.focus({ preventScroll: true })
  destino.scrollIntoView({ block: 'nearest' })
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return
  const otro = event.target.closest<HTMLButtonElement>('#aviso #otro')
  if (otro?.form) mostrarRecibo(otro.form, false)
})

document.addEventListener('input', (event) => {
  const texto = event.target
  if (!(texto instanceof HTMLTextAreaElement) || !texto.matches('#aviso #texto')) return
  const { estado } = actualizar(texto)
  if (cifradoDisponible) estado.textContent = ''
})

document.addEventListener('submit', async (event) => {
  const form = event.target
  if (!(form instanceof HTMLFormElement) || form.id !== 'aviso') return
  event.preventDefault()
  const texto = form.querySelector<HTMLTextAreaElement>('#texto')!
  const { button, estado, mensaje } = actualizar(texto)
  if (button.disabled) return

  button.disabled = texto.readOnly = true
  button.setAttribute('aria-busy', 'true')
  estado.textContent = ''
  try {
    const [pub, key] = await Promise.all([
      obtenerClave(),
      crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']),
    ])
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const [wrapped, data] = await Promise.all([
      crypto.subtle.wrapKey('raw', key, pub, 'RSA-OAEP'),
      crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, codificador.encode(mensaje)),
    ])
    const res = await fetch('/api/aviso', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      body: new Blob([wrapped, iv, data], { type: 'application/octet-stream' }),
    })
    if (res.status === 201) {
      texto.value = ''
      mostrarRecibo(form, true)
    } else {
      estado.textContent =
        res.status === 429
          ? 'Demasiados intentos. Espera un minuto y vuelve a intentarlo.'
          : 'No se pudo guardar el aviso. Vuelve a intentarlo más tarde.'
    }
  } catch {
    estado.textContent =
      'No hemos podido confirmar el envío. Comprueba tu conexión e inténtalo de nuevo.'
  } finally {
    button.removeAttribute('aria-busy')
    texto.readOnly = false
    actualizar(texto)
  }
})

iniciar()
window.addEventListener('pageshow', iniciar)

fetch('/api/correo')
  .then((res) => res.json())
  .then(({ activo }) => {
    if (activo) {
      document.getElementById('correo')!.hidden = false
      document.getElementById('pendiente')!.hidden = true
    }
  })
  .catch(() => {})
