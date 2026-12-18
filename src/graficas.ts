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

export function iniciarMapa() {
  for (const caja of document.querySelectorAll<HTMLElement>('.mapa-caja')) {
    const svg = caja.querySelector<SVGSVGElement>('svg.mapa')
    const lectura = caja.querySelector<HTMLOutputElement>('output')
    if (!svg || !lectura) continue

    const titulo = document.createElement('strong')
    const detalle = document.createElement('span')
    lectura.append(titulo, detalle)

    const regiones = new Map<string, SVGElement>()
    for (const el of svg.querySelectorAll<SVGElement>('.region')) {
      const nombre = el.dataset.region
      if (nombre) regiones.set(nombre, el)
    }

    const filas = new Map<string, HTMLLIElement>()
    const lista = caja.closest('.territorio')?.querySelector<HTMLUListElement>('.barras')
    if (lista) {
      for (const li of lista.querySelectorAll<HTMLLIElement>('li')) {
        const nombre = li.querySelector('span')?.textContent?.trim()
        if (nombre) filas.set(nombre, li)
      }
    }

    const [, , vbW, vbH] = (svg.getAttribute('viewBox') ?? '0 0 510 420').split(' ').map(Number)
    let activa = ''

    const mostrar = (nombre: string) => {
      if (nombre === activa) return
      if (activa) {
        regiones.get(activa)?.classList.remove('activa')
        filas.get(activa)?.classList.remove('activa')
      }
      activa = nombre
      const region = nombre ? regiones.get(nombre) : undefined
      lectura.hidden = !region
      if (!region) return

      region.classList.add('activa')
      filas.get(nombre)?.classList.add('activa')
      const n = Number(region.dataset.n ?? 0)
      const unidad = n === 1 ? 'notificación' : 'notificaciones'
      titulo.textContent = nombre
      detalle.textContent = `${region.dataset.v!} ${unidad} · ${region.dataset.p!}`

      const rect = svg.getBoundingClientRect()
      const cx = (Number(region.dataset.x) / vbW) * rect.width
      const cy = (Number(region.dataset.y) / vbH) * rect.height
      const ancho = lectura.offsetWidth
      const alto = lectura.offsetHeight
      const x = Math.max(0, Math.min(rect.width - ancho, cx - ancho / 2))
      const y = cy - alto - 14 < 0 ? cy + 16 : cy - alto - 14
      lectura.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
    }

    for (const [nombre, region] of regiones) {
      region.addEventListener('pointerenter', () => mostrar(nombre), { passive: true })
      region.addEventListener('pointerdown', () => mostrar(nombre), { passive: true })
      region.addEventListener('focus', () => mostrar(nombre))
      region.addEventListener('blur', () => {
        if (activa === nombre) mostrar('')
      })
      region.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') mostrar('')
      })
    }

    svg.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'touch') mostrar('')
    })

    for (const [nombre, li] of filas) {
      li.addEventListener('pointerenter', () => mostrar(nombre), { passive: true })
      li.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'touch' && activa === nombre) mostrar('')
      })
    }
  }
}

if (document.querySelector('.estadisticas')) {
  iniciarGraficas()
  iniciarMapa()
}
