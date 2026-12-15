import { readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

// La compilación y las pruebas leen la misma instantánea sin conectar a D1.
export function leerRegistro() {
  const db = new DatabaseSync(':memory:')
  try {
    for (const archivo of readdirSync('migrations')
      .filter((file) => file.endsWith('.sql'))
      .sort())
      db.exec(readFileSync('migrations/' + archivo, 'utf8'))
    const consulta = (sql) => db.prepare(sql).all()
    const brechas = consulta(
      'SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa ORDER BY fecha DESC, empresa',
    )
    const empresas = consulta(
      'SELECT id, nombre, sector, ibex35, gran_empresa, publica, participacion_publica FROM empresas',
    )
    const fuentes = consulta('SELECT empresa, fecha, url FROM fuentes')
    return { brechas, empresas, fuentes, historial: Map.groupBy(brechas, (b) => b.empresa) }
  } finally {
    db.close()
  }
}
