import { leer, ruta, type Vista } from './data/filtros'

// Script ligero de la portada: atajos, panel de filtros, envío a la URL canónica y carga diferida de la gráfica.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtros = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const reiteradas = campo<HTMLInputElement>('repite')

const ir = () => {
  const [, vista] = new URL(buscador.action).pathname.split('/')
  const campos = new FormData(buscador) as unknown as Record<string, string>
  location.assign(ruta(vista as Vista, leer('', new URLSearchParams(campos))!))
}
const borrar = () => {
  buscar.value = ''
  buscar.focus()
}

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  ir()
})
panel.addEventListener('change', ir)
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtros) f.value = ''
  reiteradas.checked = false
})
filtrar.addEventListener('click', () => {
  panel.dataset.animar = ''
  panel.hidden = !panel.hidden
  filtrar.setAttribute('aria-expanded', String(!panel.hidden))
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

// Carga la interactividad de la gráfica solo cuando el visitante se acerca a «El contexto, en cifras».
const grafica = document.querySelector('.columnas')
if (grafica) {
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return
      observador.disconnect()
      import('./graficas')
    },
    { rootMargin: '250px 0px' },
  )
  observador.observe(grafica)
}
