import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { leerRegistro } from './registro.mjs'
import { fecha, miniatura, original, riesgos, slug } from '../src/data/registro.ts'
import { ruta } from '../src/data/filtros.ts'

export async function tarjetas({ dir }) {
  const { brechas, empresas, historial } = leerRegistro()
  for (const family of ['RegistroSerif', 'RegistroSans']) {
    if (!GlobalFonts.register(await readFile('src/fonts/' + family + '.woff2'), family))
      throw new Error('No se pudo cargar ' + family)
  }
  const huella = await loadImage('public/huella.svg')
  const canvas = createCanvas(1200, 630)
  const ctx = canvas.getContext('2d')
  const tinta = '#19191b'
  const gris = '#575759'
  const rojo = '#c32a21'

  function texto(value, x, y, font, color = tinta, max = 1060) {
    ctx.fillStyle = color
    ctx.font = font
    ctx.fillText(value, x, y, max)
  }

  function titular(value, y, max, size) {
    // Equilibra las dos líneas y reduce el cuerpo antes de cortar nombres largos.
    for (; size >= 36; size -= 2) {
      ctx.font = size + 'px RegistroSerif'
      const width = (s) => ctx.measureText(s).width
      if (width(value) <= max) return texto(value, 70, y, ctx.font)
      const words = value.split(' ')
      let best = max
      let lines
      for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(' ')
        const b = words.slice(i).join(' ')
        const longitud = Math.max(width(a), width(b))
        if (longitud < best) {
          best = longitud
          lines = [a, b]
        }
      }
      if (lines) {
        texto(lines[0], 70, y - size * 0.53, ctx.font)
        texto(lines[1], 70, y + size * 0.53, ctx.font)
        return
      }
    }
    throw new Error('Titular demasiado largo para la tarjeta ' + value)
  }

  async function guardar(path, categoria, titulo, pie, detalle, empresa) {
    ctx.fillStyle = '#fcfbf8'
    ctx.fillRect(0, 0, 1200, 630)
    ctx.drawImage(huella, 68, 54, 51, 54)
    texto('brechas.es', 132, 98, '50px RegistroSerif')
    ctx.textAlign = 'right'
    texto(categoria.toUpperCase(), 1130, 92, '24px RegistroSans', rojo)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#d6d3cd'
    for (const y of [146, 492]) ctx.fillRect(70, y, 1060, 2)
    if (empresa) {
      const marca = await loadImage('public' + original(empresa))
      const scale = 96 / Math.max(marca.width, marca.height)
      const w = marca.width * scale,
        h = marca.height * scale
      ctx.drawImage(marca, 70, 211 + (96 - h) / 2, w, h)
      const nombre = historial.get(empresa)[0].nombre
      let size = 58
      while (size > 34) {
        ctx.font = size + 'px RegistroSerif'
        if (ctx.measureText(nombre).width <= 936) break
        size -= 2
      }
      texto(nombre, 194, 259 + size * 0.35, size + 'px RegistroSerif', tinta, 936)
      titular(titulo, 411, 1060, 57)
    } else titular(titulo, 348, 1060, 86)
    texto(pie, 70, 572, '29px RegistroSans', gris, 650)
    ctx.textAlign = 'right'
    texto(detalle, 1130, 572, '29px RegistroSans', tinta, 385)
    ctx.textAlign = 'left'
    const file = new URL('og' + path.slice(0, -1) + '.png', dir)
    await mkdir(new URL('.', file), { recursive: true })
    await writeFile(file, await canvas.encode('png'))
  }

  for (const b of brechas)
    await guardar(
      '/brecha/' + slug(b) + '/',
      'Ficha de seguridad',
      b.titulo,
      'Aviso del ' + fecha(b.fecha),
      'Riesgo estimado ' + b.riesgo.toLowerCase(),
      b.empresa,
    )
  // Los logos se muestran a 26–40 px. El original solo se usa en las tarjetas y no se publica.
  async function iconos({ id }) {
    const marca = await loadImage('public' + original(id))
    const mayor = Math.max(marca.width, marca.height)
    const lado = Math.min(80, mayor)
    const w = (marca.width * lado) / mayor
    const h = (marca.height * lado) / mayor
    const icono = createCanvas(lado, lado)
    const pincel = icono.getContext('2d')
    pincel.imageSmoothingQuality = 'high'
    pincel.drawImage(marca, (lado - w) / 2, (lado - h) / 2, w, h)
    const destino = (path) => new URL(path.slice(1), dir)
    await writeFile(
      destino(miniatura(id, 'avif')),
      await icono.encode('avif', { quality: 50, speed: 0, threads: 1 }),
    )
    await writeFile(destino(miniatura(id, 'webp')), await icono.encode('webp', 85))
    await rm(destino(original(id)))
  }
  await Promise.all(empresas.map(iconos))
  for (const e of empresas) {
    const casos = historial.get(e.id)
    const total = casos.length === 1 ? '1 brecha documentada' : casos.length + ' brechas documentadas'
    await guardar(
      '/empresa/' + e.id + '/',
      'Historial de empresa',
      total,
      'Último aviso del ' + fecha(casos[0].fecha),
      e.sector,
      e.id,
    )
  }
  const resumen = (path, titulo, total) => guardar(path, 'Registro público', titulo, total, 'España')
  const contar = (casos) =>
    casos.length === 1 ? '1 brecha documentada' : casos.length + ' brechas documentadas'
  await resumen('/empresas/', 'Empresas con brechas de seguridad', empresas.length + ' empresas')
  await resumen('/brechas/', 'Todas las brechas de seguridad', contar(brechas))
  const entidades = (casos) => {
    const { size } = new Set(casos.map((b) => b.empresa))
    return size === 1 ? '1 empresa' : size + ' empresas'
  }
  for (const [anio, casos] of Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))) {
    await resumen(ruta('brechas', { anio }), 'Brechas de seguridad de ' + anio, contar(casos))
    await resumen(ruta('empresas', { anio }), 'Empresas con brechas de ' + anio, entidades(casos))
  }
  for (const riesgo of riesgos) {
    const casos = brechas.filter((b) => b.riesgo === riesgo)
    const nivel = 'de riesgo ' + riesgo.toLowerCase()
    await resumen(ruta('brechas', { riesgo }), 'Brechas ' + nivel, contar(casos))
    await resumen(ruta('empresas', { riesgo }), 'Empresas con brechas ' + nivel, entidades(casos))
  }
  await resumen('/estadisticas/', 'Estadísticas de brechas de datos en España', 'Informes de la AEPD')
  await resumen('/avisar/', 'Avisar de una brecha de seguridad', 'Formulario cifrado')
  await resumen('/criterios/', 'Cómo verificamos las brechas de seguridad', 'Criterios y privacidad')
  await resumen(
    '/manifiesto/',
    'Manifiesto ciudadano por la protección de datos',
    'Ocho peticiones ciudadanas',
  )
}
