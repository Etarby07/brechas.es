import { strict as assert } from 'node:assert'
import { accessSync } from 'node:fs'
import { brechas, empresas, historial, logo, slug, revision } from '../src/data/registro.ts'

const paginas = ['/', '/manifiesto/', '/criterios/', '/avisar/']
const ids = new Set()
for (const id of Object.keys(empresas)) {
  accessSync('public' + logo(id))
  assert(historial(id).length > 0, id)
  paginas.push('/empresa/' + id + '/')
}
for (const caso of brechas) {
  const id = slug(caso)
  assert(!ids.has(id), 'Identificador duplicado ' + id)
  ids.add(id)
  assert.equal(new Date(caso.fecha).toISOString().slice(0, 10), caso.fecha)
  assert(caso.fecha <= revision)
  assert(caso.fuentes.length > 0, id)
  for (const [, url] of caso.fuentes) assert.equal(new URL(url).protocol, 'https:')
  paginas.push('/brecha/' + id + '/')
}
console.log(brechas.length + ' brechas de ' + Object.keys(empresas).length + ' empresas')
const host = process.argv[2]
if (host) {
  for (const ruta of paginas) {
    const res = await fetch(new URL(ruta, host))
    assert.equal(res.status, 200, ruta)
    const html = await res.text()
    assert(html.includes('lang="es"') && html.includes('<h1'), ruta)
    assert(html.includes('href="https://brechas.es' + ruta + '"'), ruta)
    if (ruta === '/') assert.equal(html.match(/data-company=/g)?.length, brechas.length)
    if (ruta === '/manifiesto/') assert.equal(html.match(/<li>/g)?.length, 8)
    if (ruta.startsWith('/brecha/')) assert(html.includes('Fuentes'))
    if (ruta.startsWith('/empresa/'))
      assert.equal(html.match(/class="case"/g)?.length, historial(ruta.split('/')[2]).length)
  }
  console.log(paginas.length + ' páginas verificadas en ' + host)
}
