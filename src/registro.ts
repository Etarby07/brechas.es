import { clave, leer, ruta, type Vista } from './data/filtros'

const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtros = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const reiteradas = campo<HTMLInputElement>('repite')
// En la portada, buscar o filtrar lleva a la lista completa.
const vivo = buscador.hasAttribute('data-vivo')
// La URL propia de cada combinación de filtros. Pedirla directamente ahorra una redirección.
const destino = () => {
  const [, vista] = new URL(buscador.action).pathname.split('/')
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return ruta(vista as Vista, leer('', new URLSearchParams(campos))!)
}
let peticion: AbortController | undefined
let espera: ReturnType<typeof setTimeout>
let actual = location.pathname + location.search

async function actualizar(escribiendo = false, historial = false) {
  clearTimeout(espera)
  const url = historial ? location.pathname + location.search : destino()
  if (!vivo) return location.assign(url)
  if (!historial && url === actual) return
  peticion?.abort()
  const { signal } = (peticion = new AbortController())
  try {
    // X-Parcial devuelve solo título, pestañas y resultados sin Layout, CSS inline ni JSON-LD.
    const respuesta = await fetch(url, { signal, headers: { 'X-Parcial': '1' } })
    if (!respuesta.ok) throw new Error()
    const pagina = new DOMParser().parseFromString(await respuesta.text(), 'text/html')
    if (signal.aborted) return
    const cambiar = () => {
      for (const id of ['titulo', 'vistas', 'resultados'])
        document.getElementById(id)!.replaceWith(pagina.getElementById(id)!)
    }
    // Un filtro cambia toda la lista de una vez: un fundido breve evita el salto.
    // Al escribir no, porque la lista se actualiza con cada tecla.
    const fundido = !escribiendo && !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (fundido && document.startViewTransition)
      await document.startViewTransition(cambiar).updateCallbackDone
    else cambiar()
    document.getElementById('total')!.textContent = pagina.getElementById('total')!.textContent
    document.title = pagina.title
    // Al filtrar (no al teclear) actualiza las etiquetas esenciales de la URL visible.
    if (!escribiendo) {
      const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"]'
      document.head.querySelectorAll(seo).forEach((el) => el.remove())
      document.head.append(...pagina.head.querySelectorAll(seo))
    }
    filtrar.classList.toggle('active', filtros.some((f) => f.value) || reiteradas.checked)
    if (actual !== url) {
      actual = url
      if (!historial) history[escribiendo ? 'replaceState' : 'pushState'](null, '', actual)
    }
  } catch {
    if (!signal.aborted) location.assign(url)
  }
}
const borrar = () => {
  buscar.value = ''
  if (vivo) actualizar(true)
  buscar.focus()
}

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  actualizar()
})
buscar.addEventListener('input', () => {
  if (!vivo) return
  clearTimeout(espera)
  espera = setTimeout(actualizar, 200, true)
})
panel.addEventListener('change', () => actualizar())
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtros) f.value = ''
  reiteradas.checked = false
  if (vivo) actualizar()
})
filtrar.addEventListener('click', () => {
  panel.dataset.animar = ''
  panel.hidden = !panel.hidden
  filtrar.setAttribute('aria-expanded', String(!panel.hidden))
})
window.addEventListener('popstate', () => {
  if (actual === location.pathname + location.search) return
  const partes = location.pathname.split('/').filter(Boolean)
  const estado = leer(partes.slice(1).join('/'), new URLSearchParams(location.search))
  if (!estado) return location.reload()
  buscar.value = estado.q ?? ''
  year.value = estado.anio ?? ''
  risk.value = estado.riesgo ? clave(estado.riesgo) : ''
  reiteradas.checked = !!estado.reiteradas
  actualizar(false, true)
})
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
    return
  if (event.key === 'Escape' && event.target === buscar) {
    event.preventDefault()
    if (buscar.value) borrar()
    else buscar.blur()
  }
  if (event.key === '/' && !document.activeElement?.matches('input,textarea,select,[contenteditable]')) {
    event.preventDefault()
    buscar.focus()
  }
})
