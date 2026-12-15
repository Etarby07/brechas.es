// Comprueba las migraciones en una base de datos en memoria y, si se indica una URL, el sitio publicado.
import { strict as assert } from 'node:assert'
import { accessSync, readdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { ruta } from '../src/data/filtros.ts'
import { logo, riesgos, slug } from '../src/data/registro.ts'

const db = new DatabaseSync(':memory:')
for (const archivo of readdirSync('migrations').sort())
  db.exec(readFileSync('migrations/' + archivo, 'utf8'))
const consulta = (sql) => db.prepare(sql).all()
const brechas = consulta('SELECT b.*, e.nombre FROM brechas b JOIN empresas e ON e.id = b.empresa')
const empresas = consulta('SELECT id, nombre FROM empresas')
const historial = Map.groupBy(brechas, (b) => b.empresa)
const anios = [...new Set(brechas.map((b) => b.fecha.slice(0, 4)))]

for (const { id } of empresas) {
  accessSync('public' + logo(id))
  assert(historial.has(id), 'Empresa sin brechas: ' + id)
}
const sinFuente = consulta(
  'SELECT empresa, fecha FROM brechas b WHERE NOT EXISTS (SELECT 1 FROM fuentes f WHERE f.empresa = b.empresa AND f.fecha = b.fecha)',
)
assert.deepEqual(sinFuente, [], 'Brechas sin fuente')
for (const { url } of consulta('SELECT url FROM fuentes')) new URL(url)
console.log(brechas.length + ' brechas de ' + empresas.length + ' empresas')

const host = process.argv[2]
if (host) {
  const site = 'https://brechas.es'
  const pedir = (path) => fetch(new URL(path, host), { redirect: 'manual' })
  const contar = (html, patron) => html.match(patron)?.length ?? 0
  const listas = new Map([
    ['/', 10],
    [ruta('brechas'), brechas.length],
    [ruta('empresas'), empresas.length],
    ...riesgos.map((riesgo) => [
      ruta('brechas', { riesgo }),
      brechas.filter((b) => b.riesgo === riesgo).length,
    ]),
    ...anios.map((anio) => [
      ruta('brechas', { anio }),
      brechas.filter((b) => b.fecha.startsWith(anio)).length,
    ]),
    ...empresas.map(({ id }) => [`/empresa/${id}/`, historial.get(id).length]),
  ])
  const paginas = [
    ...listas.keys(),
    ...brechas.map((b) => `/brecha/${slug(b)}/`),
    '/manifiesto/',
    '/criterios/',
    '/estadisticas/',
    '/avisar/',
  ]
  const seguridad = [
    'Content-Security-Policy',
    'Referrer-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Permissions-Policy',
  ]
  // Las páginas del Worker deben llevar las mismas cabeceras que _headers da a los archivos estáticos.
  const proteccion = (res) =>
    seguridad.map((nombre) => res.headers.get(nombre)?.replace(/ 'sha256-[^']+'/g, ''))
  const referencia = proteccion(await pedir('/criterios/'))
  assert(referencia.every(Boolean), 'Faltan cabeceras de seguridad')

  const titles = new Set()
  const descriptions = new Set()
  const robots = await pedir('/robots.txt')
  assert((await robots.text()).includes('Sitemap: ' + site + '/sitemap.xml'))
  const sitemap = await pedir('/sitemap.xml')
  assert.equal(sitemap.status, 200)
  const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)
  assert.deepEqual(urls.sort(), paginas.map((path) => site + path).sort())
  const image = await pedir('/registro.png')
  assert.equal(image.headers.get('content-type'), 'image/png')
  await image.body.cancel()

  for (const path of paginas) {
    const res = await pedir(path)
    assert.equal(res.status, 200, path)
    const html = await res.text()
    assert.deepEqual(proteccion(res), referencia, 'Cabeceras de seguridad en ' + path)
    for (const [, css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
      const hash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(css)))
      assert(
        res.headers.get(seguridad[0]).includes(hash.toString('base64')),
        'Estilo bloqueado en ' + path,
      )
    }
    assert(html.includes('lang="es"'), path)
    assert.equal(contar(html, /<h1\b/g), 1, path)
    assert(html.includes(`rel="canonical" href="${site + path}"`), path)
    assert(html.includes(`property="og:url" content="${site + path}"`), path)
    assert(html.includes(`property="og:image" content="${site}/registro.png"`), path)
    assert(!html.includes('noindex'), path)
    const title = html.match(/<title>(.+?)<\/title>/)?.[1]
    const description = html.match(/name="description" content="([^"]+)"/)?.[1]
    assert(title && !titles.has(title), 'Título ausente o duplicado en ' + path)
    assert(description && !descriptions.has(description), 'Descripción ausente o duplicada en ' + path)
    titles.add(title)
    descriptions.add(description)
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
    assert(json, path)
    const graph = JSON.parse(json)['@graph']
    const page = graph.find((item) => item.url === site + path && item['@type'] !== 'WebSite')
    assert(page, path)
    if (path.startsWith('/brecha/')) {
      assert.equal(page['@type'], 'Article')
      assert(page.citation.length > 0, path)
      assert(html.includes('Fuentes'), path)
    }
    if (listas.has(path)) {
      const enlaces = path === '/empresas/' ? /href="\/empresa\//g : /href="\/brecha\//g
      assert.equal(contar(html, enlaces), listas.get(path), path)
      assert.equal(page.mainEntity.itemListElement.length, listas.get(path), path)
    }
    if (path === '/manifiesto/') assert.equal(contar(html, /<li\b/g), 8)
  }

  // Cada combinación de filtros tiene una sola URL.
  const combinada = ruta('brechas', { anio: '2026', riesgo: 'Alto', q: 'dni' })
  for (const [origen, destino] of [
    ['/brechas/?anio=2026&riesgo=alto&q=dni', combinada],
    ['/brechas/riesgo-alto/2026/?q=dni', combinada],
    ['/empresas/?anio=&riesgo=&reiteradas=1&q=', ruta('empresas', { reiteradas: true })],
  ]) {
    const res = await pedir(origen)
    assert.equal(res.status, 301, origen)
    assert.equal(new URL(res.headers.get('location'), host).href, new URL(destino, host).href)
  }
  const busqueda = await (await pedir(combinada)).text()
  assert(busqueda.includes('noindex') && contar(busqueda, /href="\/brecha\//g) > 0)
  for (const path of ['/brechas/nada/', '/brecha/nada-2026-01-01/', '/empresa/nada/'])
    assert.equal((await pedir(path)).status, 404, path)
  console.log(paginas.length + ' páginas verificadas en ' + host)
}
