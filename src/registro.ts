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

// La URL propia de cada combinación de filtros. Pedirla directamente ahorra una redirección.
const destino = () => {
  const [, vista] = new URL(buscador.action).pathname.split('/')
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return ruta(vista as Vista, leer('', new URLSearchParams(campos))!)
}

// Caché LRU en memoria (60 s, máx. 20 respuestas parciales): alternar filtros o volver atrás cuesta 0 ms.
const cacheParcial = new Map<string, { html: string; expira: number }>()
const leerCache = (url: string) => {
  const entrada = cacheParcial.get(url)
  if (!entrada) return undefined
  if (Date.now() > entrada.expira) {
    cacheParcial.delete(url)
    return undefined
  }
  cacheParcial.delete(url)
  cacheParcial.set(url, entrada)
  return entrada.html
}
const guardarCache = (url: string, html: string) => {
  if (cacheParcial.size >= 20) {
    const primera = cacheParcial.keys().next().value
    if (primera) cacheParcial.delete(primera)
  }
  cacheParcial.set(url, { html, expira: Date.now() + 60_000 })
}

let peticion: AbortController | undefined
let espera: ReturnType<typeof setTimeout>
let actual = location.pathname + location.search

async function actualizar(escribiendo = false, historial = false) {
  clearTimeout(espera)
  const url = historial ? location.pathname + location.search : destino()
  if (!historial && url === actual) return
  peticion?.abort()
  const { signal } = (peticion = new AbortController())
  try {
    let texto = leerCache(url)
    if (texto === undefined) {
      // X-Parcial devuelve solo título, pestañas y resultados sin Layout, CSS ni JSON-LD.
      const respuesta = await fetch(url, { signal, headers: { 'X-Parcial': '1' } })
      if (!respuesta.ok) throw new Error()
      texto = await respuesta.text()
      if (signal.aborted) return
      guardarCache(url, texto)
    }
    const pagina = new DOMParser().parseFromString(texto, 'text/html')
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
  actualizar(true)
  buscar.focus()
}

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  actualizar()
})
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  espera = setTimeout(actualizar, 200, true)
})
panel.addEventListener('change', () => actualizar())
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtros) f.value = ''
  reiteradas.checked = false
  actualizar()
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

// Botón «volver arriba» del listado, fusionado aquí para ahorrar una petición JS extra.
const boton = document.getElementById('arriba')
const ancla = document.getElementById('ancla-arriba')
if (boton && ancla) {
  new IntersectionObserver(
    ([entrada]) => {
      boton.classList.toggle('visible', !entrada.isIntersecting && entrada.boundingClientRect.top < 0)
    },
    { rootMargin: '200% 0px 0px 0px' },
  ).observe(ancla)
  boton.addEventListener('click', () => {
    const titulo = document.getElementById('titulo')!
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches
    titulo.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' })
    // El foco pasa al título: el botón se oculta y el teclado sigue desde el inicio.
    titulo.tabIndex = -1
    titulo.focus({ preventScroll: true })
  })
}
