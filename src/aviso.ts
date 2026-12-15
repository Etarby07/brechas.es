import clave from './clave.json'

const formato = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })
const cifradoDisponible = !!globalThis.crypto?.subtle

// Consultar el formulario actual también cubre una restauración o sustitución del DOM.
function actualizar(texto: HTMLTextAreaElement) {
  const form = texto.form!
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
  const estado = form.querySelector<HTMLElement>('#estado')!
  const mensaje = texto.value.trim()
  const faltan = texto.minLength - mensaje.length
  const ayuda = form.querySelector<HTMLElement>('#minimo')!
  form.querySelector('#usados')!.textContent = formato.format(texto.value.length)
  if (!texto.value) ayuda.textContent = `Mínimo ${texto.minLength} caracteres`
  else if (faltan > 0)
    ayuda.textContent = faltan === 1 ? 'Falta 1 carácter' : `Faltan ${faltan} caracteres`
  else ayuda.textContent = 'Solo texto'

  button.disabled =
    !cifradoDisponible || texto.readOnly || faltan > 0 || texto.value.length > texto.maxLength
  if (!cifradoDisponible)
    estado.textContent =
      'Para cifrar el aviso, abre la web por HTTPS en un navegador compatible con Web Crypto.'
  form.querySelector<HTMLElement>('#sin-script')!.hidden = true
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
    const pub = await crypto.subtle.importKey(
      'jwk',
      clave,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['wrapKey'],
    )
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt'])
    const wrapped = await crypto.subtle.wrapKey('raw', key, pub, 'RSA-OAEP')
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const data = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(mensaje),
    )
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
document.addEventListener('astro:page-load', iniciar)

fetch('/api/correo')
  .then((res) => res.json())
  .then(({ activo }) => {
    if (activo) {
      document.getElementById('correo')!.hidden = false
      document.getElementById('pendiente')!.hidden = true
    }
  })
  .catch(() => {})
