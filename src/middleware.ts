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
const publica = 'public, max-age=60, s-maxage=300'

async function politica(html: string) {
  const fuentes = { script: new Set(["'self'"]), style: new Set(["'self'"]) }
  for (const [, etiqueta, codigo] of html.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g)) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo))
    const firma = `'sha256-${btoa(String.fromCharCode(...new Uint8Array(hash)))}'`
    fuentes[etiqueta as keyof typeof fuentes].add(firma)
  }
  const [scripts, estilos] = [fuentes.script, fuentes.style].map((lista) => [...lista].join(' '))
  return `default-src 'self'; script-src ${scripts}; style-src ${estilos}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`
}

// Lo que cambia con cada visita se añade después de la caché.
function entregar(respuesta: Response, request: Request, { pathname }: URL) {
  const { headers } = respuesta
  const csp = headers.get('Content-Security-Policy')
  if (!csp) return respuesta
  // Bot Fight Mode añade a cada página un script de 25 KB que solo se ejecuta si la política lleva
  // un nonce. Se permite donde se reciben mensajes; en el resto, el navegador no llega a pedirlo.
  // Dos visitantes nunca reciben la misma autorización.
  if (pathname === '/avisar/') {
    const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))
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
  if (isPrerendered || !import.meta.env.PROD || url.pathname.startsWith('/api/')) return next()
  if (/^\/(avisar|(brecha|empresa)\/[a-z0-9-]+)$/.test(url.pathname))
    return new Response(null, { status: 301, headers: { Location: url.pathname + '/' + url.search } })

  const busqueda = url.searchParams.has('q')
  const cache = (caches as unknown as { default: Cache }).default
  // Si no se puede saber la versión de los datos, la página se genera sin usar la caché.
  const datos =
    !busqueda && request.method === 'GET' ? await version().catch(() => undefined) : undefined
  // Cada despliegue y cada versión de los datos tienen sus páginas, así que se guardan un día entero:
  // la portada depende de él. El HTML anterior puede apuntar a recursos que ya no existen.
  const dia = new Date().toISOString().slice(0, 10)
  const etag = `W/"${[import.meta.env.BRECHAS_BUILD, datos, dia].join('-').replaceAll(' ', '-')}"`
  if (datos && request.headers.get('If-None-Match')?.includes(etag))
    return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': publica } })

  // Solo cuentan los parámetros que cambian la página (los filtros redirigen y orden la invierte).
  const clave = new URL(url)
  clave.search = ''
  for (const filtro of ['anio', 'riesgo', 'reiteradas'])
    if (url.searchParams.has(filtro)) clave.searchParams.set(filtro, '')
  if (url.searchParams.get('orden') === 'antiguas') clave.searchParams.set('orden', 'antiguas')
  clave.searchParams.set('_version', etag)
  const guardada = datos ? await cache.match(clave) : undefined
  if (guardada) {
    const respuesta = new Response(guardada.body, guardada)
    respuesta.headers.delete('Age')
    respuesta.headers.set('Cache-Control', publica)
    return entregar(respuesta, request, url)
  }

  const original = await next()
  const html = original.headers.get('Content-Type')?.startsWith('text/html')
  const cuerpo = html ? await original.text() : original.body
  const respuesta = new Response(cuerpo, original)
  for (const [nombre, valor] of Object.entries(cabeceras)) respuesta.headers.set(nombre, valor)
  if (html) respuesta.headers.set('Content-Security-Policy', await politica(cuerpo as string))
  // Las búsquedas solo se guardan en el navegador: borrar letras o volver atrás no las repite.
  if (busqueda) respuesta.headers.set('Cache-Control', 'private, max-age=60')
  else if (request.method === 'GET' && respuesta.status === 200) {
    if (datos) {
      respuesta.headers.set('ETag', etag)
      respuesta.headers.set('Cache-Control', 'public, s-maxage=86400')
      waitUntil(cache.put(clave, respuesta.clone()))
    }
    respuesta.headers.set('Cache-Control', publica)
  }
  return entregar(respuesta, request, url)
})
