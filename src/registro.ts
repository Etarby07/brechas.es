import type { RegistroCliente } from 'virtual:registro-estatico'
import { clave, describir, leer, ruta, type Filtros, type Vista } from './data/filtros'
import { fecha, miniatura, original, riesgos, type Distintivos, type Riesgo } from './data/registro'

const buscador = document.querySelector<HTMLFormElement>('#buscador')!
const campo = <T extends HTMLElement>(id: string) => buscador.querySelector<T>('#' + id)!
const buscar = campo<HTMLInputElement>('buscar')
const filtrar = campo('filtrar')
const panel = campo('filtros')
const filtrosSelect = [...panel.querySelectorAll<HTMLSelectElement>('select')]
const year = campo<HTMLSelectElement>('year')
const risk = campo<HTMLSelectElement>('risk')
const reiteradas = campo<HTMLInputElement>('repite')

const entidadesHtml: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidadesHtml[c])
const conMarca = (titulo: string) => (titulo.length + 13 <= 65 ? titulo + ' · brechas.es' : titulo)
const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`
const logoHtml = (id: string, i: number) =>
  `<img src="${import.meta.env.PROD ? miniatura(id) : original(id)}" width="28" height="28" decoding="async" loading="${i < 6 ? 'eager' : 'lazy'}" fetchpriority="low" alt="">`

function normalizar(s: string) {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 127) return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
  }
  return s.toLowerCase().trim()
}

interface EntidadLocal extends Distintivos {
  id: string
  nombre: string
  brechas: number
  ultima: string
}

interface BrechaLocal extends Distintivos {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  riesgoIdx: number
  resumen: string
  revisar: boolean
  texto: string
}

interface DatosLocales {
  brechas: BrechaLocal[]
  empresasOrdenadas: EntidadLocal[]
  repetidas: Set<string>
}

let promesaDatos: Promise<DatosLocales | null> | undefined

// Carga perezosa del índice estático (/datos/registro.json, 0 invocaciones de Worker).
function cargarDatos(): Promise<DatosLocales | null> {
  if (!promesaDatos) {
    promesaDatos = fetch(`/datos/registro.json?v=${import.meta.env.BRECHAS_BUILD}`)
      .then((res) => (res.ok ? (res.json() as Promise<RegistroCliente>) : null))
      .then((raw) => {
        if (!raw) return null
        const conteo = new Int32Array(raw.e.length)
        const ultima = new Array<string>(raw.e.length).fill('')
        const brechas: BrechaLocal[] = new Array(raw.b.length)
        for (let i = 0; i < raw.b.length; i++) {
          const [ei, fechaIso, riesgoIdx, resumen, extraNorm, revisar] = raw.b[i]
          const [id, nombre, ibex35, gran_empresa, publica, participacion_publica] = raw.e[ei]
          conteo[ei]++
          if (!ultima[ei]) ultima[ei] = fechaIso
          brechas[i] = {
            empresa: id,
            nombre,
            ibex35,
            gran_empresa,
            publica,
            participacion_publica,
            fecha: fechaIso,
            riesgo: riesgos[riesgoIdx],
            riesgoIdx,
            resumen,
            revisar: !!revisar,
            texto: `${normalizar(`${nombre} ${id} ${resumen}`)} ${extraNorm}`,
          }
        }
        const repetidas = new Set<string>()
        const empresasOrdenadas: EntidadLocal[] = []
        const alfabetico = new Intl.Collator('es').compare
        for (let i = 0; i < raw.e.length; i++) {
          if (!conteo[i]) continue
          const [id, nombre, ibex35, gran_empresa, publica, participacion_publica] = raw.e[i]
          if (conteo[i] > 1) repetidas.add(id)
          empresasOrdenadas.push({
            id,
            nombre,
            ibex35,
            gran_empresa,
            publica,
            participacion_publica,
            brechas: conteo[i],
            ultima: ultima[i],
          })
        }
        empresasOrdenadas.sort((a, b) => alfabetico(a.nombre, b.nombre))
        return { brechas, empresasOrdenadas, repetidas }
      })
      .catch(() => {
        promesaDatos = undefined
        return null
      })
  }
  return promesaDatos
}

function leyendaHtml(lista: (Distintivos & { revisar?: boolean })[]) {
  let pendiente = false
  let ibex = false
  let publica = false
  let factura = false
  let participada = false
  for (const e of lista) {
    if (!pendiente && e.revisar) pendiente = true
    if (!ibex && e.ibex35) ibex = true
    if (!publica && e.publica) publica = true
    if (!factura && e.gran_empresa) factura = true
    if (!participada && e.participacion_publica) participada = true
    if (pendiente && ibex && publica && factura && participada) break
  }
  const items: [string, string][] = []
  if (pendiente) items.push(['pendiente', 'Alcance por confirmar'])
  if (ibex) items.push(['ibex', 'IBEX 35'])
  if (publica) items.push(['publica', 'Sector público'])
  if (factura) items.push(['factura', 'Factura +1.000 M€'])
  if (participada) items.push(['participada', 'Participación pública'])
  if (!items.length) return ''
  return `<ul class="leyenda-lista" aria-hidden="true">${items
    .map(([clase, texto]) => `<li>${iconoUse(clase, 15)}${texto}</li>`)
    .join('')}</ul>`
}

function etiquetasIconosHtml(empresa: Distintivos & { nombre: string }, porConfirmar: boolean) {
  const { nombre, ibex35, gran_empresa, publica, participacion_publica } = empresa
  const partes: string[] = []
  if (porConfirmar)
    partes.push(
      `<span class="icono pendiente" role="img" aria-label="Alcance por confirmar">${iconoUse('pendiente', 17)}</span>`,
    )
  if (ibex35) {
    if (ibex35 === nombre)
      partes.push(
        `<span class="icono ibex-propia" role="img" aria-label="IBEX 35">${iconoUse('ibex', 17)}</span>`,
      )
    else {
      const d = esc(`Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`)
      partes.push(
        `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('ibex', 17)}</span>`,
      )
    }
  }
  if (publica) {
    const fija = publica === 'empresa' ? 'publica-empresa' : 'publica-organismo'
    const label = publica === 'empresa' ? 'Empresa pública' : 'Organismo público'
    partes.push(
      `<span class="icono ${fija}" role="img" aria-label="${label}">${iconoUse('publica', 17)}</span>`,
    )
  }
  if (gran_empresa)
    partes.push(
      `<span class="icono factura" role="img" aria-label="Factura +1.000 M€">${iconoUse('factura', 17)}</span>`,
    )
  if (participacion_publica) {
    const d = esc('Participación pública: ' + participacion_publica)
    partes.push(
      `<span class="icono" role="img" aria-label="${d}" data-d="${d}">${iconoUse('participada', 17)}</span>`,
    )
  }
  return partes.length ? `<span class="etiquetas">${partes.join('')}</span>` : ''
}

const vistaActual = (): Vista => (new URL(buscador.action).pathname.split('/')[1] as Vista) || 'brechas'

function fijarOrden(antiguas: boolean) {
  let hidden = buscador.querySelector<HTMLInputElement>('input[name="orden"]')
  if (antiguas) {
    if (!hidden) {
      hidden = document.createElement('input')
      hidden.type = 'hidden'
      hidden.name = 'orden'
      hidden.value = 'antiguas'
      buscador.prepend(hidden)
    }
  } else hidden?.remove()
}

function filtrosFormulario(): Filtros {
  const campos = new FormData(buscador) as unknown as Record<string, string>
  return leer('', new URLSearchParams(campos))!
}

function renderLocal(datos: DatosLocales, vista: Vista, filtros: Filtros) {
  const porEmpresa = vista === 'empresas'
  const qNorm = filtros.q ? normalizar(filtros.q) : ''
  const filtradas: BrechaLocal[] = []
  for (const b of datos.brechas) {
    if (filtros.anio && !b.fecha.startsWith(filtros.anio)) continue
    if (filtros.riesgo && b.riesgo !== filtros.riesgo) continue
    if (filtros.reiteradas && !datos.repetidas.has(b.empresa)) continue
    if (qNorm && !b.texto.includes(qNorm)) continue
    filtradas.push(b)
  }
  if (filtros.antiguas) filtradas.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0))
  const ids = new Set(filtradas.map((b) => b.empresa))
  const empresas = porEmpresa ? datos.empresasOrdenadas.filter((e) => ids.has(e.id)) : []

  const detalle = describir(filtros, vista)
  const titulo =
    (porEmpresa
      ? 'Empresas con brechas de seguridad'
      : detalle
        ? 'Brechas de seguridad'
        : 'Todas las brechas') +
    (detalle ? ' ' + detalle : porEmpresa ? '' : ' de seguridad') +
    (filtros.q ? ` con «${filtros.q}»` : '')
  const total =
    filtradas.length +
    (filtradas.length === 1 ? ' brecha en ' : ' brechas en ') +
    ids.size +
    (ids.size === 1 ? ' empresa' : ' empresas')
  const descripcion = `${titulo}: ${total} en España, con ${porEmpresa ? 'el número de casos y la fecha del último aviso de cada una' : 'los datos afectados, la fecha del aviso y las fuentes de cada caso'}.`
  const noindex = !!filtros.q || !filtradas.length
  const url = ruta(vista, filtros)
  const path = url.split('?')[0]
  const canonical = location.origin + path

  let resultadosHtml: string
  if (!filtradas.length) {
    resultadosHtml = `<div id="empty"><p>Sin resultados para esta búsqueda.</p><a href="${esc(ruta(vista))}">Ver todo el registro</a></div>`
  } else if (porEmpresa) {
    const filas = empresas
      .map(
        (e, i) =>
          `<a class="row grid" href="/empresa/${e.id}/"><strong>${logoHtml(e.id, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e, false)}</span></strong><span>${e.brechas}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time></a>`,
      )
      .join('')
    resultadosHtml = `<div id="empresas">${leyendaHtml(empresas)}<div class="head grid"><span>Empresa</span><span>Brechas</span><span>Último aviso</span></div>${filas}</div>`
  } else {
    const ordenHref = esc(ruta(vista, { ...filtros, antiguas: !filtros.antiguas }))
    const ordenLabel = `Fecha, más ${filtros.antiguas ? 'antiguas' : 'recientes'} primero. Cambiar orden`
    const filas = filtradas
      .map(
        (b, i) =>
          `<a class="row grid" href="/brecha/${b.empresa}-${b.fecha}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.empresa, i)}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, b.revisar)}</span></strong><span class="data">${esc(b.resumen)}</span><span class="risk level${b.riesgoIdx}">${b.riesgo}</span></a>`,
      )
      .join('')
    resultadosHtml = `<div id="brechas">${leyendaHtml(filtradas)}<div class="head grid"><a id="orden"${filtros.antiguas ? ' class="asc"' : ''} href="${ordenHref}" aria-label="${ordenLabel}">Fecha <span class="ic ic-down ic-14" aria-hidden="true"></span></a><span>Empresa</span><span class="data">Datos afectados</span><a href="/criterios/#riesgo">Riesgo</a></div>${filas}</div>`
  }

  const vistasHtml =
    `<a href="${esc(ruta('brechas', filtros))}"${vista === 'brechas' ? ' aria-current="true"' : ''}>Brechas <span>${filtradas.length}</span></a>` +
    `<a href="${esc(ruta('empresas', { ...filtros, antiguas: undefined }))}"${vista === 'empresas' ? ' aria-current="true"' : ''}>Empresas <span>${ids.size}</span></a>`

  return { titulo, total, descripcion, noindex, canonical, resultadosHtml, vistasHtml, url }
}

function aplicarSeo(descripcion: string, noindex: boolean, canonical: string) {
  const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"]'
  document.head.querySelectorAll(seo).forEach((el) => el.remove())
  const frag = document.createDocumentFragment()
  const desc = document.createElement('meta')
  desc.name = 'description'
  desc.content = descripcion
  frag.append(desc)
  if (noindex) {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    frag.append(robots)
  } else {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'max-image-preview:large'
    frag.append(link, robots)
  }
  document.head.append(frag)
}

let peticion: AbortController | undefined
let espera: ReturnType<typeof setTimeout>
let actual = location.pathname + location.search

async function actualizar(
  escribiendo = false,
  historial = false,
  objetivo?: { vista: Vista; filtros: Filtros },
) {
  clearTimeout(espera)
  const vista = objetivo?.vista ?? vistaActual()
  const filtros = objetivo?.filtros ?? filtrosFormulario()
  const url = historial ? location.pathname + location.search : ruta(vista, filtros)
  if (!historial && url === actual) return

  peticion?.abort()
  const { signal } = (peticion = new AbortController())

  const fundido = !escribiendo && !matchMedia('(prefers-reduced-motion: reduce)').matches
  const datos = await cargarDatos()
  if (signal.aborted) return

  if (datos) {
    const vistaFinal = historial ? (location.pathname.split('/')[1] as Vista) || vista : vista
    const filtrosFinal = historial
      ? (leer(
          location.pathname.split('/').filter(Boolean).slice(1).join('/'),
          new URLSearchParams(location.search),
        ) ?? filtros)
      : filtros
    const { titulo, total, descripcion, noindex, canonical, resultadosHtml, vistasHtml } = renderLocal(
      datos,
      vistaFinal,
      filtrosFinal,
    )
    const cambiar = () => {
      document.getElementById('titulo')!.textContent = titulo
      document.getElementById('vistas')!.innerHTML = vistasHtml
      document.getElementById('resultados')!.innerHTML = resultadosHtml
    }
    if (fundido && document.startViewTransition)
      await document.startViewTransition(cambiar).updateCallbackDone
    else cambiar()
    document.getElementById('total')!.textContent = total
    document.title = conMarca(titulo)
    if (!escribiendo) aplicarSeo(descripcion, noindex, canonical)
    buscador.action = ruta(vistaFinal)
    fijarOrden(!!filtrosFinal.antiguas && vistaFinal === 'brechas')
    filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || reiteradas.checked)
    if (actual !== url) {
      actual = url
      if (!historial) history[escribiendo ? 'replaceState' : 'pushState'](null, '', actual)
    }
    return
  }

  // Fallback al servidor si /datos/registro.json no se pudo descargar.
  try {
    const respuesta = await fetch(url, { signal, headers: { 'X-Parcial': '1' } })
    if (!respuesta.ok) throw new Error()
    const texto = await respuesta.text()
    if (signal.aborted) return
    const pagina = new DOMParser().parseFromString(texto, 'text/html')
    const cambiar = () => {
      for (const id of ['titulo', 'vistas', 'resultados'])
        document.getElementById(id)!.replaceWith(pagina.getElementById(id)!)
    }
    if (fundido && document.startViewTransition)
      await document.startViewTransition(cambiar).updateCallbackDone
    else cambiar()
    document.getElementById('total')!.textContent = pagina.getElementById('total')!.textContent
    document.title = pagina.title
    if (!escribiendo) {
      const seo = 'meta[name="description"],meta[name="robots"],link[rel="canonical"]'
      document.head.querySelectorAll(seo).forEach((el) => el.remove())
      document.head.append(...pagina.head.querySelectorAll(seo))
    }
    filtrar.classList.toggle('active', filtrosSelect.some((f) => f.value) || reiteradas.checked)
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

// Precarga del índice estático en cuanto el usuario muestra intención de filtrar o buscar.
buscar.addEventListener('focus', () => void cargarDatos(), { once: true })
filtrar.addEventListener('pointerenter', () => void cargarDatos(), { once: true })
document
  .getElementById('vistas')!
  .addEventListener('pointerenter', () => void cargarDatos(), { once: true })

buscador.addEventListener('submit', (event) => {
  event.preventDefault()
  actualizar()
})
buscar.addEventListener('input', () => {
  clearTimeout(espera)
  espera = setTimeout(actualizar, 80, true)
})
panel.addEventListener('change', () => actualizar())
campo('borrar').addEventListener('click', borrar)
campo<HTMLButtonElement>('limpiar').addEventListener('click', () => {
  for (const f of filtrosSelect) f.value = ''
  reiteradas.checked = false
  actualizar()
})
filtrar.addEventListener('click', () => {
  void cargarDatos()
  panel.dataset.animar = ''
  panel.hidden = !panel.hidden
  filtrar.setAttribute('aria-expanded', String(!panel.hidden))
})

// Cambiar de pestaña (Brechas ↔ Empresas) u orden (Recientes ↔ Antiguas) en cliente sin tocar el Worker.
document.addEventListener('click', (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  if (!(event.target instanceof Element)) return
  const enlace = event.target.closest<HTMLAnchorElement>('#vistas a, #orden')
  if (!enlace) return
  const destino = new URL(enlace.href)
  const partes = destino.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  if (vista !== 'brechas' && vista !== 'empresas') return
  const estado = leer(partes.slice(1).join('/'), destino.searchParams)
  if (!estado) return
  event.preventDefault()
  actualizar(false, false, { vista, filtros: estado })
})

window.addEventListener('popstate', () => {
  if (actual === location.pathname + location.search) return
  const partes = location.pathname.split('/').filter(Boolean)
  const vista = partes[0] as Vista
  const estado = leer(partes.slice(1).join('/'), new URLSearchParams(location.search))
  if ((vista !== 'brechas' && vista !== 'empresas') || !estado) return location.reload()
  buscador.action = ruta(vista)
  buscar.value = estado.q ?? ''
  year.value = estado.anio ?? ''
  risk.value = estado.riesgo ? clave(estado.riesgo) : ''
  reiteradas.checked = !!estado.reiteradas
  fijarOrden(!!estado.antiguas && vista === 'brechas')
  actualizar(false, true, { vista, filtros: estado })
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
