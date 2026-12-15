// Extrae las tablas de los informes mensuales de la AEPD y las guarda en src/data/informes.json.
// Uso: pnpm informes [AAAA-MM | archivo.pdf]… Sin argumentos importa los informes nuevos.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { setTimeout as esperar } from 'node:timers/promises'

const origen = 'https://www.aepd.es'
const listado =
  origen +
  '/derechos-y-deberes/cumple-tus-deberes/medidas-de-cumplimiento/brechas-de-datos-personales-notificacion/notificaciones-de-brechas-de-datos-personales'
const destino = 'src/data/informes.json'
const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const mesNumero = (nombre) =>
  String(meses.indexOf(nombre.slice(0, 3).toLowerCase()) + 1).padStart(2, '0')

// [texto del PDF, nombre publicado]. Sin nombre se conserva el texto del PDF.
const tablas = {
  entrada: [
    ['Notificaciones recibidas', 'Recibidas'],
    ['Formulario sede electrónica', 'Formulario en la sede electrónica'],
    ['Otros medios'],
  ],
  tipo: [['Nueva'], ['Inicial'], ['Completa'], ['Modificación']],
  organizacion: [
    ['Organizaciones privadas', 'Privadas'],
    ['Organizaciones públicas', 'Públicas'],
  ],
  tipologia: [['Confidencialidad'], ['Integridad'], ['Disponibilidad']],
  resolucion: [['Resueltas'], ['No resueltas o no indicado']],
  medios: [
    ['Revelación verbal no autorizada'],
    ['Documentación perdida, robada', 'Documentación perdida o robada'],
    ['Correo postal perdido, abierto', 'Correo postal perdido o abierto'],
    ['Eliminación incorrecta de datos en formato papel', 'Eliminación incorrecta de datos en papel'],
    ['Datos enviados por error (postal o electrónicamente)', 'Datos enviados por error'],
    ['Datos personales eliminados / destruidos', 'Datos eliminados o destruidos'],
    ['Abuso de privilegios de acceso'],
    ['Datos residuales en dispositivos obsoletos'],
    ['Publicación no intencionada / autorizada', 'Publicación no intencionada o no autorizada'],
    [
      'Envío de correo electrónico a múltiples destinatarios sin cco',
      'Correo a varios destinatarios sin CCO',
    ],
    ['Dispositivo perdido o robado'],
    [
      'Ciberincidente: Dispositivo cifrado / secuestro de información',
      'Ciberincidente: Secuestro de información (ransomware)',
    ],
    ['Ciberincidente: Suplantación de identidad (phishing)'],
    [
      'Ciberincidente: Acceso no autorizado a datos en',
      'Ciberincidente: Acceso no autorizado a un sistema',
    ],
    ['Incidencia técnica'],
    ['Modificación no autorizada de datos'],
    ['Datos personales mostrados al individuo incorrecto', 'Datos mostrados a la persona equivocada'],
  ],
  origen: [
    ['Externo'],
    ['Interno responsable', 'Interno, en la organización'],
    ['Interno encargado', 'Interno, en un proveedor'],
  ],
  intencion: [['Malintencionado'], ['Accidental'], ['Intencionalidad desconocida', 'Desconocida']],
  categorias: [
    ['Categorías Especiales', 'Categorías especiales'],
    ['Condenas e inf. penales', 'Condenas e infracciones penales'],
  ],
  especiales: [
    ['De salud', 'Salud'],
    ['Sobre la afiliación sindical', 'Afiliación sindical'],
    ['Sobre el origen racial', 'Origen racial'],
    ['Sobre la vida sexual', 'Vida sexual'],
    ['Biométricos', 'Datos biométricos'],
    ['Genéticos', 'Datos genéticos'],
    ['Sobre la opinión política', 'Opinión política'],
    ['Sobre la religión o creencia', 'Religión o creencias'],
  ],
  perfiles: [
    ['Clientes / Ciudadanos', 'Clientes o ciudadanos'],
    ['Empleados'],
    ['Usuarios'],
    ['Suscriptores / Clientes potenciales', 'Suscriptores o clientes potenciales'],
    ['Estudiantes / Alumnos', 'Estudiantes'],
    ['Pacientes'],
    ['Afiliados / Asociados', 'Afiliados o asociados'],
    ['Militares / Policía', 'Militares o policías'],
    ['Otros'],
  ],
  severidad: [['Muy alta'], ['Alta'], ['Media'], ['Baja'], ['Desconocida']],
  // El PDF rotula el penúltimo tramo hasta 99.999.999, pero el siguiente empieza en 10.000.000.
  afectados: [
    ['[ 0-99]', 'Menos de 100'],
    ['[100-999]', 'De 100 a 999'],
    ['[1000-9999]', 'De 1000 a 9999'],
    ['[10000-99999]', 'De 10.000 a 99.999'],
    ['[100000-999999]', 'De 100.000 a 999.999'],
    ['[1000000-99999999]', 'De 1 a 10 millones'],
    ['[10000000-99999999]', 'Más de 10 millones'],
    ['Otro'],
  ],
  comunidades: [
    ['Andalucía'],
    ['Aragón'],
    ['Principado de Asturias', 'Asturias'],
    ['Baleares', 'Illes Balears'],
    ['Cantabria'],
    ['Castilla y León'],
    ['Castilla-La Mancha'],
    ['Cataluña'],
    ['Comunidad Valenciana'],
    ['Extremadura'],
    ['Galicia'],
    ['Comunidad de Madrid'],
    ['Región de Murcia'],
    ['Comunidad Foral de Navarra', 'Navarra'],
    ['País Vasco'],
    ['La Rioja'],
    ['Canarias'],
    ['Ceuta'],
    ['Melilla'],
  ],
  paises: [
    ['ALEMANIA', 'Alemania'],
    ['AUSTRIA', 'Austria'],
    ['BELGICA', 'Bélgica'],
    ['BULGARIA', 'Bulgaria'],
    ['REPÚBLICA CHECA', 'República Checa'],
    ['CHIPRE', 'Chipre'],
    ['CROACIA', 'Croacia'],
    ['DINAMARCA', 'Dinamarca'],
    ['FRANCIA', 'Francia'],
    ['ESLOVAQUIA', 'Eslovaquia'],
    ['ESLOVENIA', 'Eslovenia'],
    ['ESTONIA', 'Estonia'],
    ['FINLANDIA', 'Finlandia'],
    ['GRECIA', 'Grecia'],
    ['HUNGRIA', 'Hungría'],
    ['IRLANDA', 'Irlanda'],
    ['ITALIA', 'Italia'],
    ['LETONIA', 'Letonia'],
    ['LITUANIA', 'Lituania'],
    ['LUXEMBURGO', 'Luxemburgo'],
    ['MALTA', 'Malta'],
    ['PAISES BAJOS', 'Países Bajos'],
    ['PORTUGAL', 'Portugal'],
    ['RUMANIA', 'Rumanía'],
    ['SUECIA', 'Suecia'],
    ['POLONIA', 'Polonia'],
  ],
}
const titulos = {
  entrada: 'Entrada de notificaciones',
  evolucion: 'Evolución notificaciones',
  tipo: 'Tipo de notificación',
  organizacion: 'Tipo de organización',
  tipologia: 'Tipología de la brecha',
  resolucion: 'Tratamiento de las brechas',
  medios: 'Medios de materialización',
  origen: 'Contexto de la brecha',
  categorias: 'Categorías de datos',
  especiales: 'Detalle categorías especiales',
  perfiles: 'Perfiles de los afectados',
  severidad: '(?:Severidad )?de las consecuencias',
  afectados: 'Número de afectados',
  personas: 'Evolución comunicaciones a los interesados',
  comunidades: 'Notificaciones por Comunidades Autónomas',
  paises: 'Implicaciones transfronterizas',
}
// Estos tramos no figuran en todos los informes.
const opcionales = ['[10000000-99999999]', 'Otro']
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll(' ', '\\s*')
const numero = (texto) => Number(texto.replaceAll('.', ''))
const avisar = (mes, nombre, obtenido, esperado) =>
  console.warn(`  Aviso ${mes}: ${nombre} suma ${obtenido} y se esperaba ${esperado}`)
const suma = (tabla) => Object.values(tabla).reduce((total, valor) => total + valor, 0)

function leer(pdf, mes, url) {
  const texto = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' })
  const cuerpo = texto.slice(texto.indexOf('Entrada de notificaciones'))
  const seccion = (clave) => {
    const inicio = cuerpo.search(new RegExp('^\\s*' + titulos[clave], 'm'))
    if (inicio < 0) throw new Error(`${mes}: falta la tabla «${titulos[clave]}»`)
    const siguientes = Object.values(titulos)
      .map((titulo) => cuerpo.slice(inicio + 40).search(new RegExp('^\\s*' + titulo + '.*:\\s*$', 'm')))
      .filter((posicion) => posicion >= 0)
    return cuerpo.slice(inicio, siguientes.length ? inicio + 40 + Math.min(...siguientes) : undefined)
  }
  const tabla = (clave, fuente = clave) => {
    const contenido = seccion(fuente)
    const filas = []
    for (const [rotulo, nombre = rotulo] of tablas[clave]) {
      const valor = contenido.match(
        new RegExp(
          `(?:^|\\s{2,})\\s*${escapar(rotulo)}(?:\\s+(?:sistema de información|SI))?\\s+([\\d.]+)(?=\\s|$)`,
          'mi',
        ),
      )?.[1]
      if (valor) filas.push([nombre, numero(valor)])
      else if (!opcionales.includes(rotulo)) throw new Error(`${mes}: falta «${rotulo}» en ${fuente}`)
    }
    return Object.fromEntries(filas)
  }
  const evolucion = (clave) => {
    const contenido = seccion(clave)
    const mensual = [...contenido.matchAll(/^\s*([a-z]{3})[a-z]*-(?:20)?(\d{2})\s+(\d[\d. ]*)$/gim)]
    const anual = [...contenido.matchAll(/^\s*Total (\d{4})\s+(\d[\d. ]*)$/gm)]
    // Hasta enero de 2023 las personas figuran en dos columnas (informadas y por informar) y en miles.
    // El rótulo «en miles» no basta: el informe de mayo de 2023 lo conserva con cifras absolutas.
    const total = (texto) => {
      const valores = texto.trim().split(/\s+/).map(numero)
      return valores.length > 1 ? suma(valores) * 1000 : valores[0]
    }
    if (mensual.length !== 13)
      throw new Error(`${mes}: ${mensual.length} meses en ${clave}, se esperaban 13`)
    const porMes = mensual.map(([, nombre, year, valores]) => [
      `20${year}-${mesNumero(nombre)}`,
      total(valores),
    ])
    const acumulado = total(contenido.match(/Acumulado últimos 12 meses\s+(\d[\d. ]*)$/m)[1])
    const sumado = suma(porMes.slice(1).map(([, valor]) => valor))
    if (sumado !== acumulado) avisar(mes, `los últimos 12 meses de ${clave}`, sumado, acumulado)
    return {
      mensual: Object.fromEntries(porMes),
      anual: Object.fromEntries(anual.map(([, year, valores]) => [year, total(valores)])),
    }
  }
  const informe = { mes, url }
  for (const clave of Object.keys(tablas))
    informe[clave] = tabla(clave, clave === 'intencion' ? 'origen' : clave)
  const transfronterizas = seccion('paises').match(/otros Estados Miembro:\s*(\d+)/)?.[1]
  if (!transfronterizas) throw new Error(`${mes}: faltan las notificaciones transfronterizas`)
  informe.transfronterizas = Number(transfronterizas)
  informe.evolucion = { notificaciones: evolucion('evolucion'), personas: evolucion('personas') }

  // Las tablas sin respuesta múltiple deben sumar el total de notificaciones del formulario.
  const { Recibidas: recibidas, 'Formulario en la sede electrónica': formulario } = informe.entrada
  const { Nueva: _, ...tipo } = informe.tipo
  const comprobaciones = {
    entrada: [suma(informe.entrada) - recibidas, recibidas],
    evolución: [informe.evolucion.notificaciones.mensual[mes], recibidas],
    tipo: [suma(tipo), formulario],
    ...Object.fromEntries(
      ['organizacion', 'resolucion', 'origen', 'intencion', 'severidad', 'afectados'].map((clave) => [
        clave,
        [suma(informe[clave]), formulario],
      ]),
    ),
  }
  for (const [nombre, [obtenido, esperado]] of Object.entries(comprobaciones))
    if (obtenido !== esperado) avisar(mes, nombre, obtenido, esperado)
  return informe
}

const mesDe = (archivo) => {
  const [, year, mes, nombre, despues] =
    archivo.match(/brechas-(?:(\d{4})-(\d{2})|([a-z]{3})[a-z]*-(\d{4}))\.+pdf$/) ?? []
  return year ? `${year}-${mes}` : nombre && `${despues}-${mesNumero(nombre)}`
}

async function publicados() {
  const respuesta = await fetch(listado)
  if (!respuesta.ok) throw new Error(`La AEPD ha respondido ${respuesta.status} al pedir el listado`)
  const enlaces = (await respuesta.text()).matchAll(/href="([^"]*\/documento\/[^"]+\.pdf)"/g)
  return new Map([...enlaces].map(([, ruta]) => [mesDe(ruta), new URL(ruta, origen).href]))
}

const informes = existsSync(destino) ? JSON.parse(readFileSync(destino, 'utf8')) : []
const guardar = (informe) => {
  // Las revisiones entre informes son pequeñas. Una diferencia grande indica un error de lectura.
  for (const serie of ['notificaciones', 'personas'])
    for (const [mes, valor] of Object.entries(informe.evolucion[serie].mensual))
      for (const otro of informes) {
        const previo = otro.evolucion[serie].mensual[mes]
        if (previo && Math.abs(valor / previo - 1) > 0.1)
          console.warn(
            `  Aviso ${informe.mes}: ${serie} de ${mes} es ${valor} y en ${otro.mes} era ${previo}`,
          )
      }
  const anterior = informes.findIndex(({ mes }) => mes === informe.mes)
  if (anterior >= 0) informes.splice(anterior, 1)
  informes.push(informe)
  informes.sort((a, b) => b.mes.localeCompare(a.mes))
  writeFileSync(destino, JSON.stringify(informes, null, 2) + '\n')
  console.log(`${informe.mes}: ${informe.entrada.Recibidas} notificaciones`)
}

const argumentos = process.argv.slice(2)
const archivos = argumentos.filter((argumento) => argumento.endsWith('.pdf'))
for (const archivo of archivos) {
  const mes = mesDe(basename(archivo))
  if (!mes) throw new Error('No se reconoce el mes en el nombre de ' + archivo)
  guardar(leer(archivo, mes, `${origen}/documento/${basename(archivo)}`))
}
if (!archivos.length) {
  const disponibles = await publicados()
  const ultimo = informes[0]?.mes ?? '2026-01'
  const pendientes = argumentos.length
    ? argumentos
    : [...disponibles.keys()].filter((mes) => mes > ultimo).sort()
  if (!pendientes.length) console.log(`Sin novedades. El último informe es ${ultimo}`)
  const carpeta = mkdtempSync(join(tmpdir(), 'informes-'))
  try {
    for (const [i, mes] of pendientes.entries()) {
      const url = disponibles.get(mes)
      if (!url) throw new Error('La AEPD no ha publicado el informe de ' + mes)
      // El servidor rechaza las descargas seguidas.
      if (i) await esperar(30_000)
      const respuesta = await fetch(url)
      if (!respuesta.ok || !respuesta.headers.get('content-type')?.includes('pdf'))
        throw new Error(`La AEPD ha respondido ${respuesta.status} a ${url}. Prueba más tarde`)
      const pdf = join(carpeta, mes + '.pdf')
      writeFileSync(pdf, Buffer.from(await respuesta.arrayBuffer()))
      guardar(leer(pdf, mes, url))
    }
  } finally {
    rmSync(carpeta, { recursive: true })
  }
}
