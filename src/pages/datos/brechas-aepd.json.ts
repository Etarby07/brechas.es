import { json } from '../../data/aepd-descargas'

export const GET = () =>
  new Response(json, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
