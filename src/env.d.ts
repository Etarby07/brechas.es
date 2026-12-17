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
