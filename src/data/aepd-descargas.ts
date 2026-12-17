import { informes, notificaciones, personas, tablas, ultimo, type Dato, type Serie } from './aepd'

// Separado de aepd.ts para que el Worker de la portada no genere ni retenga 280 KB de CSV/JSON en cada arranque.
const columnas = ['periodo', 'indicador', 'categoria', 'valor', 'informe', 'fuente'] as const
const filas = [
  ...Object.entries({ notificaciones, personas }).flatMap(([nombre, serie]) =>
    (['mensual', 'anual'] as const).flatMap((frecuencia) =>
      serie[frecuencia].map(({ periodo, valor, informe }) => ({
        periodo,
        indicador: `${nombre}_${frecuencia}`,
        categoria: 'Total',
        valor,
        informe: informe.mes,
        fuente: informe.url,
      })),
    ),
  ),
  ...informes.flatMap((informe) =>
    [
      ...tablas.map((tabla) => [tabla, informe[tabla]] as const),
      ['transfronterizas', { Total: informe.transfronterizas }] as const,
    ].flatMap(([indicador, tabla]) =>
      Object.entries(tabla).map(([categoria, valor]) => ({
        periodo: informe.mes,
        indicador,
        categoria,
        valor,
        informe: informe.mes,
        fuente: informe.url,
      })),
    ),
  ),
]
const celda = (valor: string | number) =>
  /[",\n]/.test(String(valor)) ? `"${String(valor).replaceAll('"', '""')}"` : valor

// La marca inicial permite que Excel reconozca los acentos.
export const csv =
  '\uFEFF' +
  [columnas, ...filas.map((fila) => columnas.map((columna) => celda(fila[columna])))]
    .map((fila) => fila.join(',') + '\r\n')
    .join('')

const exportar = ({ mensual, anual }: Serie) => {
  const limpiar = ({ periodo, valor, informe }: Dato) => ({ periodo, valor, informe: informe.mes })
  return { mensual: mensual.map(limpiar), anual: anual.map(limpiar) }
}
export const json = JSON.stringify(
  {
    fuente: 'Agencia Española de Protección de Datos (AEPD)',
    ultimoInforme: ultimo.mes,
    evolucion: { notificaciones: exportar(notificaciones), personas: exportar(personas) },
    informes: informes.map(({ evolucion: _, ...informe }) => informe),
  },
  null,
  2,
)
