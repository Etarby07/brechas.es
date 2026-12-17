// Script ligero de la portada: atajos, panel de filtros, envío a la URL canónica y carga diferida de la gráfica.
// No importa filtros.ts para evitar un micro-chunk compartido (859 B) que forzaba 2 RTT en serie en / y /brechas/.
const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtros = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const reiteradas = campo<HTMLInputElement>('repite')

const ir = () => {
  const vista = new URL(buscador.action).pathname.split('/')[1] || 'brechas'
  const partes = [
    vista,
    /^20\d\d$/.test(year.value) && year.value,
    risk.value && 'riesgo-' + risk.value,
    reiteradas.checked && 'reiteradas',
  ]
  const q = buscar.value.trim().slice(0, 100)
  const query = q ? '?q=' + encodeURIComponent(q) : ''
  location.assign('/' + partes.filter(Boolean).join('/') + '/' + query)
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
      void import('./graficas').then((m) => m.iniciarGraficas())
    },
    { rootMargin: '250px 0px' },
  )
  observador.observe(grafica)
}

export {}
