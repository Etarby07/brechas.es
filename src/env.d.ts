declare module 'cloudflare:workers' {
  export const env: {
    DB: import('@cloudflare/workers-types').D1Database
    AVISOS: import('@cloudflare/workers-types').KVNamespace
    LIMITE: import('@cloudflare/workers-types').RateLimit
    LIMITE_MCP: import('@cloudflare/workers-types').RateLimit
  }
  export const waitUntil: (tarea: Promise<unknown>) => void
}

declare module 'virtual:aepd-portada' {
  export interface PortadaAepd {
    mes: string
    mesSolo: string
    year: string
    previo: string
    url: string
    formulario: number
    recibidas: number
    anteriorMesSolo: string
    variacion: number
    totalPrevio: number
    totalActual: number
    veces: number
    malintencionado: number
    personasUltimo: number
    medios: [string, number][]
    severidad: [string, number][]
    notificaciones: import('./data/aepd-formato').SerieBase
  }
  export const portadaAepd: PortadaAepd
}

declare module 'virtual:registro-estatico' {
  export type BrechaEstatica = import('./data/registro').Brecha & {
    sector: string
    slug: string
    fechaMs: number
  }
  export type EmpresaEstatica = import('./data/registro').Distintivos & {
    id: string
    nombre: string
    sector: string
  }
  export interface RegistroCliente {
    e: [
      id: string,
      nombre: string,
      ibex35: string | null,
      gran_empresa: number,
      publica: 'empresa' | 'organismo' | null,
      participacion_publica: string | null,
    ][]
    b: [
      empresaIdx: number,
      fecha: string,
      riesgoIdx: number,
      resumen: string,
      extraNorm: string,
      revisar: 0 | 1,
    ][]
  }
  export const brechas: BrechaEstatica[]
  export const empresas: EmpresaEstatica[]
  export const registroCliente: RegistroCliente
}
