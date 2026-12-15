import { defineMiddleware } from 'astro:middleware'
import { waitUntil } from 'cloudflare:workers'

// Cloudflare aplica public/_headers solo a los archivos estáticos. `pnpm test` comprueba que coinciden.
const cabeceras = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

async function politica(html: string) {
  const hashes = new Set<string>()
  for (const [, css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(css))
    hashes.add(`'sha256-${btoa(String.fromCharCode(...new Uint8Array(hash)))}'`)
  }
  const estilos = ["'self'", ...[...hashes].sort()].join(' ')
  return `default-src 'self'; style-src ${estilos}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`
}

export const onRequest = defineMiddleware(async ({ isPrerendered, request, url }, next) => {
  if (isPrerendered || !import.meta.env.PROD || url.pathname.startsWith('/api/')) return next()
  if (/^\/(brecha|empresa)\/[a-z0-9-]+$/.test(url.pathname)) {
    return new Response(null, { status: 301, headers: { Location: url.pathname + '/' + url.search } })
  }
  const busqueda = url.searchParams.has('q')
  const cache = (caches as unknown as { default: Cache }).default
  const guardada = !busqueda && request.method === 'GET' ? await cache.match(url) : undefined
  if (guardada) return new Response(guardada.body, guardada)

  const original = await next()
  const html = original.headers.get('Content-Type')?.startsWith('text/html')
  const cuerpo = html ? await original.text() : original.body
  const respuesta = new Response(cuerpo, original)
  for (const [nombre, valor] of Object.entries(cabeceras)) respuesta.headers.set(nombre, valor)
  if (html) respuesta.headers.set('Content-Security-Policy', await politica(cuerpo as string))
  if (busqueda) respuesta.headers.set('Cache-Control', 'private, no-store')
  else if (request.method === 'GET' && respuesta.status === 200) {
    // Los cambios de la base de datos tardan cinco minutos como máximo en publicarse.
    respuesta.headers.set('Cache-Control', 'public, max-age=60, s-maxage=300')
    waitUntil(cache.put(url, respuesta.clone()))
  }
  return respuesta
})
