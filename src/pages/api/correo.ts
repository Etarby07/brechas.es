import { env } from 'cloudflare:workers'
export const prerender = false

let cache: { activo: boolean; expira: number } | undefined

export async function GET() {
  const ahora = Date.now()
  if (!cache || ahora >= cache.expira) {
    const activo = (await env.AVISOS.get('correo-activo', { cacheTtl: 3600 })) === '1'
    cache = { activo, expira: ahora + 60_000 }
  }
  return Response.json(
    { activo: cache.activo },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600' } },
  )
}
