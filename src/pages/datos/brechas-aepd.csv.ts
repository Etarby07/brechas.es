import { csv } from '../../data/aepd'

export const GET = () => new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
