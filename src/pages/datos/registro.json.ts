import { registroCliente } from 'virtual:registro-estatico'

export const prerender = true

const cuerpo = JSON.stringify(registroCliente)

export const GET = () =>
  new Response(cuerpo, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
