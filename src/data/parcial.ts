import * as datos from './consultas'
import { describir, ruta, type Filtros, type Vista } from './filtros'
import {
  fecha,
  miniatura,
  original,
  riesgos,
  slug,
  type Distintivos,
  type Empresa,
  type Resumen,
} from './registro'
import { conMarca } from './textos'

const entidadesHtml: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => entidadesHtml[c])

const iconoUse = (name: string, size: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}"><use href="#i-${name}"></use></svg>`

const logoHtml = (id: string, i: number) => {
  const loading = i < 6 ? 'eager' : 'lazy'
  if (import.meta.env.PROD) {
    return `<picture><source srcset="${miniatura(id, 'avif')}" type="image/avif"><img src="${miniatura(id, 'webp')}" width="28" height="28" decoding="async" loading="${loading}" fetchpriority="low" alt=""></picture>`
  }
  return `<picture><img src="${original(id)}" width="28" height="28" decoding="async" loading="${loading}" fetchpriority="low" alt=""></picture>`
}

function leyendaHtml(empresas: (Distintivos & { revisar?: string | null })[]) {
  let pendiente = false
  let ibex = false
  let publica = false
  let factura = false
  let participada = false
  for (const e of empresas) {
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
  const items: [string, string][] = []
  if (porConfirmar)
    items.push([
      'pendiente',
      'Alcance por confirmar: aún no se ha aclarado si hubo datos personales afectados o cuáles',
    ])
  if (ibex35)
    items.push([
      'ibex',
      ibex35 === nombre
        ? 'Forma parte del IBEX 35'
        : `Pertenece al grupo ${ibex35}, que forma parte del IBEX 35`,
    ])
  if (publica)
    items.push([
      'publica',
      publica === 'empresa'
        ? 'Empresa pública: más de la mitad de su capital es público'
        : 'Organismo público: forma parte de una administración pública o depende de ella',
    ])
  if (gran_empresa) items.push(['factura', 'Factura más de 1.000 millones de euros al año'])
  if (participacion_publica)
    items.push(['participada', 'Participación pública: ' + participacion_publica])
  if (!items.length) return ''
  return `<span class="etiquetas">${items
    .map(
      ([clase, detalle]) =>
        `<span class="icono">${iconoUse(clase, 17)}<span>${esc(detalle)}</span></span>`,
    )
    .join('')}</span>`
}

function riesgoHtml(nivel: Resumen['riesgo']) {
  const idx = riesgos.indexOf(nivel)
  const llenas = riesgos.length - idx
  return `<span class="risk level${idx}"><svg class="nivel" aria-hidden="true" width="14" height="14"><use href="#n-${llenas}"></use></svg>${nivel}</span>`
}

const iconoDown =
  '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16m-6-6 6 6 6-6"></path></svg>'

/** Respuesta HTML ligera para filtros y búsqueda en vivo (sin Layout, CSS inline ni JSON-LD). */
export async function renderParcial(vista: Vista, filtros: Filtros, url: URL, site: URL) {
  const porEmpresa = vista === 'empresas'
  const brechas = await datos.filtrar(filtros)
  const ids = new Set(brechas.map((b) => b.empresa))
  const empresas: Empresa[] = porEmpresa ? await datos.empresas(ids) : []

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
    brechas.length +
    (brechas.length === 1 ? ' brecha en ' : ' brechas en ') +
    ids.size +
    (ids.size === 1 ? ' empresa' : ' empresas')
  const descripcion = `${titulo}: ${total} en España, con ${porEmpresa ? 'el número de casos y la fecha del último aviso de cada una' : 'los datos afectados, la fecha del aviso y las fuentes de cada caso'}.`
  const noindex = !!filtros.q || !brechas.length
  const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'
  const canonical = site.origin + path

  let resultados: string
  if (!brechas.length) {
    resultados = `<div id="empty"><p>Sin resultados para esta búsqueda.</p><a href="${esc(ruta(vista))}">Ver todo el registro</a></div>`
  } else if (porEmpresa) {
    const filas = empresas
      .map(
        (e, i) =>
          `<a class="row grid" href="/empresa/${e.id}/"><strong>${logoHtml(e.id, i)}<span class="nombre">${esc(e.nombre)} ${etiquetasIconosHtml(e, false)}</span></strong><span>${e.brechas}</span><time datetime="${e.ultima}">${fecha(e.ultima, true)}</time>${iconoUse('arrow', 19)}</a>`,
      )
      .join('')
    resultados = `<div id="empresas">${leyendaHtml(empresas)}<div class="head grid"><span>Empresa</span><span>Brechas</span><span>Último aviso</span></div>${filas}</div>`
  } else {
    const ordenHref = esc(ruta(vista, { ...filtros, antiguas: !filtros.antiguas }))
    const ordenLabel = `Fecha, más ${filtros.antiguas ? 'antiguas' : 'recientes'} primero. Cambiar orden`
    const filas = brechas
      .map(
        (b, i) =>
          `<a class="row grid" href="/brecha/${slug(b)}/"><time datetime="${b.fecha}">${fecha(b.fecha, true)}</time><strong>${logoHtml(b.empresa, i)}<span class="nombre">${esc(b.nombre)} ${etiquetasIconosHtml(b, !!b.revisar)}</span></strong><span class="data">${esc(b.resumen)}</span>${riesgoHtml(b.riesgo)}${iconoUse('arrow', 19)}</a>`,
      )
      .join('')
    resultados = `<div id="brechas">${leyendaHtml(brechas)}<div class="head grid"><a id="orden"${filtros.antiguas ? ' class="asc"' : ''} href="${ordenHref}" aria-label="${ordenLabel}">Fecha ${iconoDown}</a><span>Empresa</span><span class="data">Datos afectados</span><a href="/criterios/#riesgo">Riesgo</a></div>${filas}</div>`
  }

  const head = noindex
    ? `<title>${esc(conMarca(titulo))}</title><meta name="description" content="${esc(descripcion)}"><meta name="robots" content="noindex">`
    : `<title>${esc(conMarca(titulo))}</title><meta name="description" content="${esc(descripcion)}"><link rel="canonical" href="${esc(canonical)}"><meta name="robots" content="max-image-preview:large">`

  const vistas =
    `<nav id="vistas" aria-label="Vista del registro">` +
    `<a href="${esc(ruta('brechas', filtros))}"${vista === 'brechas' ? ' aria-current="true"' : ''}>Brechas <span>${brechas.length}</span></a>` +
    `<a href="${esc(ruta('empresas', { ...filtros, antiguas: undefined }))}"${vista === 'empresas' ? ' aria-current="true"' : ''}>Empresas <span>${ids.size}</span></a>` +
    `</nav>`

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">${head}</head><body><h1 id="titulo">${esc(titulo)}</h1>${vistas}<div id="resultados">${resultados}</div><p class="sr" aria-live="polite" id="total">${esc(total)}</p></body></html>`

  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
