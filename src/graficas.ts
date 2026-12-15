for (const grafica of document.querySelectorAll<HTMLElement>('.columnas')) {
  const columnas = [...grafica.querySelectorAll<SVGRectElement>('.columna')]
  const lectura = grafica.querySelector('output')!
  const valor = document.createElement('strong')
  const mes = document.createElement('span')
  lectura.append(valor, mes)
  let activa = -1

  const mostrar = (siguiente: number) => {
    if (siguiente === activa) return
    columnas[activa]?.classList.remove('activa')
    activa = siguiente
    lectura.hidden = activa < 0
    if (activa < 0) return
    const columna = columnas[activa]
    columna.classList.add('activa')
    valor.textContent = columna.dataset.valor!
    mes.textContent = columna.dataset.mes!
    const centro = ((activa + 0.5) / columnas.length) * grafica.clientWidth
    const limite = grafica.clientWidth - lectura.offsetWidth
    lectura.style.left = Math.max(0, Math.min(limite, centro - lectura.offsetWidth / 2)) + 'px'
  }
  const acotar = (i: number) => Math.max(0, Math.min(columnas.length - 1, i))
  const seguir = (event: PointerEvent) => {
    const { left, width } = grafica.getBoundingClientRect()
    mostrar(acotar(Math.floor(((event.clientX - left) / width) * columnas.length)))
  }
  grafica.addEventListener('pointermove', seguir)
  grafica.addEventListener('pointerdown', seguir)
  grafica.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') mostrar(-1)
  })
  grafica.addEventListener('focus', () => {
    if (activa < 0) mostrar(columnas.length - 1)
  })
  grafica.addEventListener('blur', () => mostrar(-1))
  grafica.addEventListener('keydown', (event) => {
    const destino = {
      ArrowLeft: activa - 1,
      ArrowRight: activa + 1,
      Home: 0,
      End: columnas.length - 1,
    }[event.key]
    if (event.key === 'Escape') mostrar(-1)
    if (destino === undefined) return
    event.preventDefault()
    mostrar(acotar(destino))
  })
}
