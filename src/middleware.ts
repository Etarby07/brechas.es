import { defineMiddleware } from 'astro:middleware'
import { waitUntil } from 'cloudflare:workers'
import { version } from './data/almacen'

// Cloudflare aplica public/_headers solo a los archivos estáticos.
const cabeceras = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

// Lo que ven el navegador y las cachés ajenas, que no saben cuándo cambian los datos.
const publica = 'public, max-age=60, stale-while-revalidate=300, s-maxage=300'
const variacionHtml = 'Sec-CH-UA-Mobile, X-Parcial'
const codificador = new TextEncoder()
const firmas = new Map<string, string>()

const aBase64 = (bytes: Uint8Array) => bytes.toBase64()

async function firmaDe(codigo: string) {
  let firma = firmas.get(codigo)
  if (!firma) {
    const hash = await crypto.subtle.digest('SHA-256', codificador.encode(codigo))
    firma = `'sha256-${aBase64(new Uint8Array(hash))}'`
    firmas.set(codigo, firma)
  }
  return firma
}

async function politica(html: string) {
  // Todos los <style> y <script> inline de Astro se emiten en <head>: evita recorrer cientos de KB de <body>.
  const finCabecera = html.indexOf('</head>')
  const cabecera = finCabecera > 0 ? html.slice(0, finCabecera) : html
  const fuentes = { script: new Set(["'self'"]), style: new Set(["'self'"]) }
  for (const [, etiqueta, codigo] of cabecera.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g))
    fuentes[etiqueta as keyof typeof fuentes].add(await firmaDe(codigo))
  const [scripts, estilos] = [fuentes.script, fuentes.style].map((lista) => [...lista].join(' '))
  return `default-src 'self'; script-src ${scripts}; style-src ${estilos}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`
}

// Lo que cambia con cada visita se añade después de la caché.
function entregar(respuesta: Response, request: Request, { pathname }: URL, parcial: boolean) {
  const { headers } = respuesta
  if (parcial) {
    headers.set('Vary', 'X-Parcial')
    return respuesta
  }
  const csp = headers.get('Content-Security-Policy')
  if (!csp) return respuesta
  headers.set('Vary', variacionHtml)
  // Bot Fight Mode añade a cada página un script de 25 KB que solo se ejecuta si la política lleva
  // un nonce. Se permite donde se reciben mensajes; en el resto, el navegador no llega a pedirlo.
  // Dos visitantes nunca reciben la misma autorización.
  if (pathname === '/avisar/') {
    const nonce = aBase64(crypto.getRandomValues(new Uint8Array(16)))
    headers.set('Content-Security-Policy', csp.replace("script-src 'self'", `$& 'nonce-${nonce}'`))
    headers.set('Cache-Control', 'private, max-age=60')
    headers.delete('ETag')
  }
  // Chrome prepara la página siguiente al pulsar un enlace. En el móvil no: cada toque para
  // desplazarse por la lista pediría una ficha.
  if (request.headers.get('Sec-CH-UA-Mobile') === '?0')
    headers.set('Speculation-Rules', '"/precarga.json"')
  return respuesta
}

export const onRequest = defineMiddleware(async ({ isPrerendered, request, url }, next) => {
  if (
    isPrerendered ||
    !import.meta.env.PROD ||
    url.pathname.startsWith('/api/') ||
    url.pathname === '/mcp' ||
    url.pathname === '/mcp/'
  )
    return next()
  if (/^\/(avisar|(brecha|empresa)\/[a-z0-9-]+)$/.test(url.pathname))
    return new Response(null, { status: 301, headers: { Location: url.pathname + '/' + url.search } })

  const esGet = request.method === 'GET'
  const busqueda = url.searchParams.has('q')
  const parcial = request.headers.get('X-Parcial') === '1'
  const esAviso = url.pathname === '/avisar/'
  const esPortada = url.pathname === '/'
  const redirigeFiltro =
    url.searchParams.has('anio') || url.searchParams.has('riesgo') || url.searchParams.has('reiteradas')
  const cacheable = esGet && !busqueda && !redirigeFiltro

  const cache = (caches as unknown as { default: Cache }).default
  // /avisar/ no depende de D1; solo se pide la versión de datos cuando la ruta la necesita.
  const datos = cacheable && !esAviso ? await version().catch(() => undefined) : undefined
  const versionClave = esAviso
    ? import.meta.env.BRECHAS_BUILD
    : datos
      ? esPortada
        ? `${import.meta.env.BRECHAS_BUILD}-${datos}-${new Date().toISOString().slice(0, 10)}`
        : `${import.meta.env.BRECHAS_BUILD}-${datos}`
      : undefined
  const etag = versionClave ? `W/"${versionClave.replaceAll(' ', '-')}"` : undefined

  if (!parcial && !esAviso && etag && request.headers.get('If-None-Match')?.includes(etag)) {
    return new Response(null, {
      status: 304,
      headers: { ETag: etag, 'Cache-Control': publica, Vary: variacionHtml },
    })
  }

  let clave: URL | undefined
  if (etag) {
    // Solo cuentan los parámetros que cambian la página (los filtros redirigen y orden la invierte).
    clave = new URL(url)
    clave.search = ''
    if (url.searchParams.get('orden') === 'antiguas') clave.searchParams.set('orden', 'antiguas')
    if (parcial) clave.searchParams.set('_parcial', '1')
    clave.searchParams.set('_version', etag)
    const guardada = await cache.match(clave)
    if (guardada) {
      const respuesta = new Response(guardada.body, guardada)
      respuesta.headers.delete('Age')
      respuesta.headers.set('Cache-Control', publica)
      return entregar(respuesta, request, url, parcial)
    }
  }

  const original = await next()
  const html = original.headers.get('Content-Type')?.startsWith('text/html')
  const cuerpo = html && !parcial ? await original.text() : original.body
  const respuesta = new Response(cuerpo, original)
  for (const [nombre, valor] of Object.entries(cabeceras)) respuesta.headers.set(nombre, valor)
  if (html && !parcial)
    respuesta.headers.set('Content-Security-Policy', await politica(cuerpo as string))
  // Las búsquedas solo se guardan en el navegador: borrar letras o volver atrás no las repite.
  if (busqueda) respuesta.headers.set('Cache-Control', 'private, max-age=60')
  else if (esGet && respuesta.status === 200) {
    if (clave && etag) {
      if (!parcial && !esAviso) respuesta.headers.set('ETag', etag)
      // Solo la portada depende del día; las demás páginas siguen válidas hasta el próximo despliegue o migración.
      respuesta.headers.set(
        'Cache-Control',
        esPortada ? 'public, s-maxage=86400' : 'public, s-maxage=604800',
      )
      waitUntil(cache.put(clave, respuesta.clone()))
    }
    respuesta.headers.set('Cache-Control', publica)
  }
  return entregar(respuesta, request, url, parcial)
})
