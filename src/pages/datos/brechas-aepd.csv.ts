import { csv } from '../../data/aepd-descargas'

export const GET = () => new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
