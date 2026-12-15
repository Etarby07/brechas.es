import { createHash } from 'node:crypto'
import { glob, readFile, writeFile } from 'node:fs/promises'

// Permite únicamente los estilos compilados por Astro sin habilitar unsafe-inline.
export async function estilos({ dir }) {
  const hashes = new Set()
  for await (const path of glob('**/*.html', { cwd: dir })) {
    const html = await readFile(new URL(path, dir), 'utf8')
    for (const [, css] of html.matchAll(/<style>([\s\S]*?)<\/style>/g)) {
      hashes.add(`'sha256-${createHash('sha256').update(css).digest('base64')}'`)
    }
  }
  if (!hashes.size) throw new Error('No se encontraron estilos en el HTML generado')
  const path = new URL('_headers', dir)
  const headers = await readFile(path, 'utf8')
  if (!headers.includes("style-src 'self'")) throw new Error('Falta style-src en _headers')
  await writeFile(
    path,
    headers.replace("style-src 'self'", `style-src 'self' ${[...hashes].sort().join(' ')}`),
  )
}
