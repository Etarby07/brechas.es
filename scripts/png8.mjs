import { deflateSync } from 'node:zlib'

const crcTable = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  crcTable[n] = c >>> 0
}

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const out = Buffer.allocUnsafe(12 + data.length)
  out.writeUInt32BE(data.length, 0)
  out.write(type, 4, 4, 'ascii')
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}

const firmaPng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const finPng = chunk('IEND', Buffer.alloc(0))

/**
 * Codifica un búfer RGBA opaco como PNG indexado de 8 bits (≤256 colores) mediante corte por mediana.
 * Reduce las tarjetas OG con fondo plano y texto de ~75 KB a ~24 KB sin dependencias nativas extra.
 */
export function encodePng8(rgba, width, height) {
  const hist = new Uint32Array(32768)
  const sumR = new Float64Array(32768)
  const sumG = new Float64Array(32768)
  const sumB = new Float64Array(32768)
  const pixels = width * height
  for (let i = 0, p = 0; i < pixels; i++, p += 4) {
    const r = rgba[p]
    const g = rgba[p + 1]
    const b = rgba[p + 2]
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)
    hist[key]++
    sumR[key] += r
    sumG[key] += g
    sumB[key] += b
  }

  const colors = []
  for (let k = 0; k < 32768; k++) {
    const count = hist[k]
    if (count) {
      colors.push({
        r: Math.round(sumR[k] / count),
        g: Math.round(sumG[k] / count),
        b: Math.round(sumB[k] / count),
        count,
        key: k,
      })
    }
  }

  const boxes = [colors]
  while (boxes.length < 256) {
    let bestIdx = -1
    let bestScore = 0
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i]
      if (box.length <= 1) continue
      let minR = 255
      let maxR = 0
      let minG = 255
      let maxG = 0
      let minB = 255
      let maxB = 0
      let tot = 0
      for (const c of box) {
        if (c.r < minR) minR = c.r
        if (c.r > maxR) maxR = c.r
        if (c.g < minG) minG = c.g
        if (c.g > maxG) maxG = c.g
        if (c.b < minB) minB = c.b
        if (c.b > maxB) maxB = c.b
        tot += c.count
      }
      const range = Math.max(maxR - minR, maxG - minG, maxB - minB)
      const score = range * Math.log2(tot + 1)
      if (score > bestScore) {
        bestScore = score
        bestIdx = i
      }
    }
    if (bestIdx < 0) break
    const box = boxes[bestIdx]
    let minR = 255
    let maxR = 0
    let minG = 255
    let maxG = 0
    let minB = 255
    let maxB = 0
    for (const c of box) {
      if (c.r < minR) minR = c.r
      if (c.r > maxR) maxR = c.r
      if (c.g < minG) minG = c.g
      if (c.g > maxG) maxG = c.g
      if (c.b < minB) minB = c.b
      if (c.b > maxB) maxB = c.b
    }
    const rR = maxR - minR
    const rG = maxG - minG
    const rB = maxB - minB
    const ch = rR >= rG && rR >= rB ? 'r' : rG >= rB ? 'g' : 'b'
    box.sort((a, b) => a[ch] - b[ch])
    const mid = box.length >> 1
    boxes.splice(bestIdx, 1, box.slice(0, mid), box.slice(mid))
  }

  const palBuf = Buffer.allocUnsafe(boxes.length * 3)
  const lut = new Uint8Array(32768)
  for (let i = 0; i < boxes.length; i++) {
    let sr = 0
    let sg = 0
    let sb = 0
    let tot = 0
    for (const c of boxes[i]) {
      sr += c.r * c.count
      sg += c.g * c.count
      sb += c.b * c.count
      tot += c.count
      lut[c.key] = i
    }
    palBuf[i * 3] = Math.round(sr / tot)
    palBuf[i * 3 + 1] = Math.round(sg / tot)
    palBuf[i * 3 + 2] = Math.round(sb / tot)
  }

  const stride = width + 1
  const raw = Buffer.allocUnsafe(stride * height)
  for (let y = 0; y < height; y++) {
    const rowOut = y * stride
    raw[rowOut] = 0
    for (let x = 0, p = y * width * 4; x < width; x++, p += 4) {
      const key = ((rgba[p] >> 3) << 10) | ((rgba[p + 1] >> 3) << 5) | (rgba[p + 2] >> 3)
      raw[rowOut + 1 + x] = lut[key]
    }
  }

  const ihdr = Buffer.allocUnsafe(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 3
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  return Buffer.concat([
    firmaPng,
    chunk('IHDR', ihdr),
    chunk('PLTE', palBuf),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    finPng,
  ])
}
