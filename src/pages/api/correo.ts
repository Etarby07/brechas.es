import { env } from 'cloudflare:workers'
export const prerender = false
export async function GET() {
  const activo = (await env.AVISOS.get('correo-activo')) === '1'
  return Response.json({ activo }, { headers: { 'Cache-Control': 'public, max-age=60' } })
}
