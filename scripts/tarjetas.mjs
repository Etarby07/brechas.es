import { availableParallelism } from 'node:os'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { leerRegistro } from './registro.mjs'
import { fecha, miniatura, original, riesgos, slug } from '../src/data/registro.ts'
import { ruta } from '../src/data/filtros.ts'

async function enParalelo(elementos, limite, tarea) {
  let indice = 0
  const trabajadores = Array.from({ length: Math.min(limite, elementos.length) }, async () => {
    while (indice < elementos.length) await tarea(elementos[indice++])
  })
  await Promise.all(trabajadores)
}

export async function tarjetas({ dir }) {
  const { brechas, empresas, historial } = leerRegistro()
  for (const family of ['RegistroSerif', 'RegistroSans']) {
    if (!GlobalFonts.register(await readFile('src/fonts/' + family + '.woff2'), family))
      throw new Error('No se pudo cargar ' + family)
  }
  const huella = await loadImage('public/huella.svg')
  const tinta = '#19191b'
  const gris = '#575759'
  const rojo = '#c32a21'
  const concurrencia = Math.max(2, availableParallelism())

  // Cada PNG se decodifica una sola vez y se reutiliza en iconos, fichas y tarjetas de empresa.
  const imagenes = new Map()
  const marcaDe = (id) => {
    let promesa = imagenes.get(id)
    if (!promesa) {
      promesa = loadImage('public' + original(id))
      imagenes.set(id, promesa)
    }
    return promesa
  }

  const directorios = new Map()
  function crearDirectorio(archivo) {
    const carpeta = new URL('.', archivo).href
    let promesa = directorios.get(carpeta)
    if (!promesa) {
      promesa = mkdir(new URL(carpeta), { recursive: true })
      directorios.set(carpeta, promesa)
    }
    return promesa
  }

  function crearPintor() {
    const canvas = createCanvas(1200, 630)
    const ctx = canvas.getContext('2d')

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

    return async function guardar({ path, categoria, titulo, pie, detalle, empresa }) {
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
        const marca = await marcaDe(empresa)
        const scale = 96 / Math.max(marca.width, marca.height)
        const w = marca.width * scale
        const h = marca.height * scale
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
      await crearDirectorio(file)
      await writeFile(file, await canvas.encode('png'))
    }
  }

  const contar = (casos) =>
    casos.length === 1 ? '1 brecha documentada' : casos.length + ' brechas documentadas'
  const entidades = (casos) => {
    const { size } = new Set(casos.map((b) => b.empresa))
    return size === 1 ? '1 empresa' : size + ' empresas'
  }
  const resumen = (path, titulo, total) => ({
    path,
    categoria: 'Registro público',
    titulo,
    pie: total,
    detalle: 'España',
  })

  const tareas = [
    ...brechas.map((b) => ({
      path: '/brecha/' + slug(b) + '/',
      categoria: 'Ficha de seguridad',
      titulo: b.titulo,
      pie: 'Aviso del ' + fecha(b.fecha),
      detalle: 'Riesgo estimado ' + b.riesgo.toLowerCase(),
      empresa: b.empresa,
    })),
    ...empresas.map((e) => {
      const casos = historial.get(e.id)
      return {
        path: '/empresa/' + e.id + '/',
        categoria: 'Historial de empresa',
        titulo: contar(casos),
        pie: 'Último aviso del ' + fecha(casos[0].fecha),
        detalle: e.sector,
        empresa: e.id,
      }
    }),
    resumen('/empresas/', 'Empresas con brechas de seguridad', empresas.length + ' empresas'),
    resumen('/brechas/', 'Todas las brechas de seguridad', contar(brechas)),
    ...[...Map.groupBy(brechas, (b) => b.fecha.slice(0, 4))].flatMap(([anio, casos]) => [
      resumen(ruta('brechas', { anio }), 'Brechas de seguridad de ' + anio, contar(casos)),
      resumen(ruta('empresas', { anio }), 'Empresas con brechas de ' + anio, entidades(casos)),
    ]),
    ...riesgos.flatMap((riesgo) => {
      const casos = brechas.filter((b) => b.riesgo === riesgo)
      const nivel = 'de riesgo ' + riesgo.toLowerCase()
      return [
        resumen(ruta('brechas', { riesgo }), 'Brechas ' + nivel, contar(casos)),
        resumen(ruta('empresas', { riesgo }), 'Empresas con brechas ' + nivel, entidades(casos)),
      ]
    }),
    resumen('/estadisticas/', 'Estadísticas de brechas de datos en España', 'Informes de la AEPD'),
    resumen('/avisar/', 'Avisar de una brecha de seguridad', 'Formulario cifrado'),
    resumen('/criterios/', 'Cómo verificamos las brechas de seguridad', 'Criterios y privacidad'),
    resumen(
      '/manifiesto/',
      'Manifiesto ciudadano por la protección de datos',
      'Ocho peticiones ciudadanas',
    ),
  ]

  // Genera las tarjetas OG con un pool acotado de lienzos en paralelo.
  let indiceTarjeta = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrencia, tareas.length) }, async () => {
      const guardar = crearPintor()
      while (indiceTarjeta < tareas.length) await guardar(tareas[indiceTarjeta++])
    }),
  )

  // Los logos se muestran a 26–40 px. El original solo se usa en las tarjetas y no se publica.
  await enParalelo(empresas, concurrencia, async ({ id }) => {
    const marca = await marcaDe(id)
    const mayor = Math.max(marca.width, marca.height)
    const lado = Math.min(80, mayor)
    const w = (marca.width * lado) / mayor
    const h = (marca.height * lado) / mayor
    const icono = createCanvas(lado, lado)
    const pincel = icono.getContext('2d')
    pincel.imageSmoothingQuality = 'high'
    pincel.drawImage(marca, (lado - w) / 2, (lado - h) / 2, w, h)
    const destino = (path) => new URL(path.slice(1), dir)
    await Promise.all([
      writeFile(
        destino(miniatura(id, 'avif')),
        await icono.encode('avif', { quality: 50, speed: 0, threads: 1 }),
      ),
      writeFile(destino(miniatura(id, 'webp')), await icono.encode('webp', 85)),
    ])
    await rm(destino(original(id)))
  })
}
