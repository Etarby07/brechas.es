const byId = (id: string) => document.getElementById(id)!
const buscar = byId('buscar') as HTMLInputElement
const clearSearch = () => {
  buscar.value = ''
  render()
  buscar.focus()
}
byId('borrar').addEventListener('click', clearSearch)
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
    return
  if (event.key === 'Escape' && event.target === buscar) {
    event.preventDefault()
    if (buscar.value) clearSearch()
    else buscar.blur()
  }
  if (event.key === '/' && !document.activeElement?.matches('input,textarea,select,[contenteditable]')) {
    event.preventDefault()
    buscar.focus()
  }
})
const year = byId('year') as HTMLSelectElement
const risk = byId('risk') as HTMLSelectElement
const repite = byId('repite') as HTMLInputElement
const rows = [...document.querySelectorAll<HTMLElement>('[data-company]')]
const companies = [...document.querySelectorAll<HTMLElement>('[data-id]')]
const counts = new Map(companies.map((c) => [c.dataset.id, Number(c.dataset.count)]))
const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const tabs = document.querySelectorAll<HTMLAnchorElement>('.toolbar a')
function render() {
  const empresas = location.hash === '#empresas'
  tabs.forEach((tab, i) => tab.setAttribute('aria-current', String(i === Number(empresas))))
  byId('empresas').hidden = !empresas
  byId('brechas').hidden = empresas
  const query = norm(buscar.value)
  const matching = new Set()
  let total = 0
  for (const row of rows) {
    const d = row.dataset
    row.hidden =
      !norm(d.search!).includes(query) ||
      (!!year.value && year.value !== d.year) ||
      (!!risk.value && risk.value !== d.risk) ||
      (repite.checked && counts.get(d.company)! < 2)
    if (!row.hidden) {
      matching.add(d.company)
      total++
    }
  }
  for (const c of companies) c.hidden = !matching.has(c.dataset.id)
  byId('empty').hidden = total > 0
  byId('total').textContent =
    total +
    (total === 1 ? ' brecha en ' : ' brechas en ') +
    matching.size +
    (matching.size === 1 ? ' empresa' : ' empresas')
  tabs[0].querySelector('span')!.textContent = String(total)
  tabs[1].querySelector('span')!.textContent = String(matching.size)
  byId('filtrar').classList.toggle('active', !!(year.value || risk.value || repite.checked))
}
tabs.forEach((tab) =>
  tab.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    history.pushState(null, '', tab.hash)
    render()
  }),
)
window.addEventListener('hashchange', render)
window.addEventListener('pageshow', render)
buscar.addEventListener('input', render)
for (const el of [year, risk, repite]) el.addEventListener('change', render)
byId('filtrar').addEventListener('click', () => {
  const filters = byId('filtros')
  filters.hidden = !filters.hidden
  byId('filtrar').setAttribute('aria-expanded', String(!filters.hidden))
})
document.querySelectorAll('.reset').forEach((button) =>
  button.addEventListener('click', () => {
    year.value = risk.value = ''
    if (button.closest('#empty')) buscar.value = ''
    repite.checked = false
    render()
    buscar.focus()
  }),
)
const orden = byId('orden')
orden.addEventListener('click', () => {
  const asc = orden.classList.toggle('asc')
  orden.setAttribute(
    'aria-label',
    'Fecha, más ' + (asc ? 'antiguas' : 'recientes') + ' primero. Cambiar orden',
  )
  byId('lista').append(...rows.reverse())
})
render()
