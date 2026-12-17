const formatoMes = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
})
const meses = new Map<string, string>()
const nombreMes = (periodo: string) => {
  let texto = meses.get(periodo)
  if (!texto) {
    texto = formatoMes.format(new Date(periodo + '-01T12:00:00Z'))
    meses.set(periodo, texto)
  }
  return texto
}

export function iniciarGraficas() {
  for (const grafica of document.querySelectorAll<HTMLElement>('.columnas')) {
    const columnas = [...grafica.querySelectorAll<SVGRectElement>('rect')]
    const unidad = grafica.dataset.u!
    const lectura = grafica.querySelector('output')!
    const valor = document.createElement('strong')
    const mes = document.createElement('span')
    lectura.append(valor, mes)
    let activa = -1
    let anchoGrafica = 0
    let izquierdaGrafica = 0

    const medir = () => {
      const rect = grafica.getBoundingClientRect()
      izquierdaGrafica = rect.left
      anchoGrafica = rect.width
    }
    new ResizeObserver(medir).observe(grafica)

    const mostrar = (siguiente: number) => {
      if (siguiente === activa) return
      columnas[activa]?.classList.remove('activa')
      activa = siguiente
      lectura.hidden = activa < 0
      if (activa < 0) return
      if (!anchoGrafica) medir()
      const columna = columnas[activa]
      columna.classList.add('activa')
      valor.textContent = `${columna.dataset.v!} ${unidad}`
      mes.textContent = nombreMes(columna.dataset.m!)
      const anchoLectura = lectura.offsetWidth
      const centro = ((activa + 0.5) / columnas.length) * anchoGrafica
      const x = Math.max(0, Math.min(anchoGrafica - anchoLectura, centro - anchoLectura / 2))
      lectura.style.transform = `translateX(${Math.round(x)}px)`
    }
    const acotar = (i: number) => Math.max(0, Math.min(columnas.length - 1, i))
    const seguir = (event: PointerEvent) => {
      if (!anchoGrafica) medir()
      mostrar(acotar(Math.floor(((event.clientX - izquierdaGrafica) / anchoGrafica) * columnas.length)))
    }
    grafica.addEventListener('pointerenter', medir, { passive: true })
    grafica.addEventListener('pointermove', seguir, { passive: true })
    grafica.addEventListener(
      'pointerdown',
      (event) => {
        medir()
        seguir(event)
      },
      { passive: true },
    )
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
}

if (document.querySelector('.estadisticas')) iniciarGraficas()
