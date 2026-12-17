import { createHash } from 'node:crypto'
import { glob, readFile, writeFile } from 'node:fs/promises'

// Añade hashes CSP si hubiera estilos/scripts inline y cabeceras Link (103 Early Hints) en _headers.
export async function estilos({ dir }) {
  const hashes = { script: new Set(), style: new Set() }
  const linksPorRuta = new Map()
  for await (const path of glob('**/*.html', { cwd: dir })) {
    const html = await readFile(new URL(path, dir), 'utf8')
    for (const [, etiqueta, codigo] of html.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g))
      hashes[etiqueta].add(`'sha256-${createHash('sha256').update(codigo).digest('base64')}'`)
    if (path.endsWith('/index.html')) {
      const ruta = '/' + path.slice(0, -'index.html'.length)
      const clave = ruta.startsWith('/brecha/')
        ? '/brecha/*'
        : ruta.startsWith('/empresa/')
          ? '/empresa/*'
          : ruta
      if (!linksPorRuta.has(clave)) {
        const hints = []
        for (const [, href] of html.matchAll(/<link rel="preload" href="([^"]+)" as="font"/g))
          hints.push(`<${href}>; rel=preload; as=font; type="font/woff2"; crossorigin`)
        for (const [, href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g))
          hints.push(`<${href}>; rel=preload; as=style`)
        for (const [, src] of html.matchAll(/<script type="module" src="([^"]+)"/g)) {
          try {
            const js = await readFile(new URL(src.slice(1), dir), 'utf8')
            for (const [, dep] of js.matchAll(/import\s*(?:[^"']*\sfrom\s*)?"\.\/([^"]+\.js)"/g))
              hints.push(`</_astro/${dep}>; rel=modulepreload`)
          } catch {
            // Script externo o no generado en disco.
          }
        }
        if (hints.length) linksPorRuta.set(clave, hints.join(', '))
      }
    }
  }
  const path = new URL('_headers', dir)
  let headers = await readFile(path, 'utf8')
  for (const [etiqueta, lista] of Object.entries(hashes)) {
    if (!lista.size) continue
    const directiva = etiqueta + "-src 'self'"
    if (!headers.includes(directiva)) throw new Error(`Falta ${etiqueta}-src en _headers`)
    headers = headers.replace(directiva, [directiva, ...[...lista].sort()].join(' '))
  }
  for (const [ruta, link] of linksPorRuta) {
    const bloque = `${ruta}\n`
    if (headers.includes(bloque)) headers = headers.replace(bloque, `${bloque}  Link: ${link}\n`)
  }
  await writeFile(path, headers)
}
