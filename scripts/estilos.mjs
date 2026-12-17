import { createHash } from 'node:crypto'
import { glob, readFile, writeFile } from 'node:fs/promises'

// Permite únicamente los estilos y scripts compilados por Astro sin habilitar unsafe-inline.
export async function estilos({ dir }) {
  const hashes = { script: new Set(), style: new Set() }
  for await (const path of glob('**/*.html', { cwd: dir })) {
    const html = await readFile(new URL(path, dir), 'utf8')
    for (const [, etiqueta, codigo] of html.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g))
      hashes[etiqueta].add(`'sha256-${createHash('sha256').update(codigo).digest('base64')}'`)
  }
  if (!hashes.style.size) throw new Error('No se encontró ningún style en el HTML generado')
  const path = new URL('_headers', dir)
  let headers = await readFile(path, 'utf8')
  for (const [etiqueta, lista] of Object.entries(hashes)) {
    if (!lista.size) continue
    const directiva = etiqueta + "-src 'self'"
    if (!headers.includes(directiva)) throw new Error(`Falta ${etiqueta}-src en _headers`)
    headers = headers.replace(directiva, [directiva, ...[...lista].sort()].join(' '))
  }
  await writeFile(path, headers)
}
