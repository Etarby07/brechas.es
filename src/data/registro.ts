export const riesgos = ['Muy alto', 'Alto', 'Medio', 'Bajo'] as const
export type Riesgo = (typeof riesgos)[number]

export interface Resumen {
  empresa: string
  nombre: string
  fecha: string
  riesgo: Riesgo
  resumen: string
  titulo: string
  datos: string
}
export interface Brecha extends Resumen {
  hechos: string
  respuesta: string
  consejo: string
  revision: string
  fuentes: [string, string][]
}
export interface Empresa {
  id: string
  nombre: string
  brechas: number
  ultima: string
}

export const slug = (b: Pick<Resumen, 'empresa' | 'fecha'>) => b.empresa + '-' + b.fecha
export const original = (id: string) => '/logos/' + id + '.png'
export const miniatura = (id: string) => '/logos/' + id + '.webp'
export const logo = import.meta.env?.PROD ? miniatura : original
export const fecha = (iso: string, corta = false) =>
  new Date(iso).toLocaleDateString('es-ES', {
    timeZone: 'UTC',
    day: 'numeric',
    month: corta ? 'short' : 'long',
    year: 'numeric',
  })
