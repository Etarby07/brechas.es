// Contornos simplificados de las comunidades autónomas (es-atlas, licencia MIT / IGN).
export interface Region {
  nombre: string
  d: string
  x: number
  y: number
}

export const regiones: Region[] = [
  {
    nombre: 'Andalucía',
    x: 187,
    y: 306,
    d: 'M105 272l5 1v3l6 1l2 4h4v-2h1l4 4l4 1l3 -2h5l2 -6l2 -2l6 -1l-2 3v2l6 -3l1 -3l-1 -5v-5l3 -1l4 -6h2l4 -3v-3l5 -1l2 2h4v3l6 3l9 7l5 3l2 -3l11 2l4 -3l7 2l1 -3l4 2l5 -3l7 2l2 -2l2 3l2 -3l2 1l5 -4l3 2l2 -1l1 1v4h3v5l2 1v4l-4 5l7 2l6 7l7 1l-1 8l1 3l5 7l3 1l4 3l-6 7l-3 12l-3 3l-1 2l-4 5l-3 1l-3 -5l-2 -1l-3 2l-1 -2l-3 1l-2 4l-3 2h-6l-3 -3h-10l-6 3l-7 -2h-4l-4 -1l-4 2l-4 -1l-4 1h-7l-9 9l-3 1l-6 -1l-10 5l-5 12h-1l-2 -1v4l-7 3l-1 -2l-5 -1l-4 -5h-4l-10 -16l3 4l2 -3l-2 1l-1 -4l-5 -2l-2 -5l3 -2l-5 -8l-14 -10l1 1l-6 -3l-12 2l-2 -14l-2 -4l3 -8l5 -6l1 -4l5 -2v-1l4 1z',
  },
  {
    nombre: 'Aragón',
    x: 324,
    y: 121,
    d: 'M275 138l-3 -1l-1 -8l3 -4l2 1v1l3 -1l-2 -8h3l5 -5v-1l-3 -3l1 -2l-1 -6v-2l11 4h4l2 -1l2 -4l-3 -4l-1 -5l1 -3l3 -3l-2 -1l4 -4v-4l2 1l2 -5h4v-2l6 -3l1 -6l3 -1l6 6l2 -2l4 1l3 -2l5 2l4 5h2l6 -2l3 1l1 2l2 -2l3 1h8l1 3l3 1l-2 5h-1l3 8l-4 14l-4 4h2v2l-5 5l-2 1l-3 3l1 4h3v2l-1 3h-2l-1 4l2 2v6h-2l-1 3l-1 1h-2v2l3 3l-2 6l2 3l-4 4l-5 2l-1 -2h-2l-3 -2h-2l-1 4l-5 1v2l3 1v6l-2 1l2 4l-4 3v2l-3 1l-2 -1l-1 4l-2 3v1l-5 2l-2 2l1 5l-3 1l-1 -5h-8l-1 -2l3 -2l-2 -3h-3l-2 -4l-2 4l-4 -1l1 -2h-4l-5 -6l-1 2l1 -2l-4 -4l4 -4v-4l3 1l2 -2v-10l-3 -3l1 -2l-12 -11z',
  },
  {
    nombre: 'Asturias',
    x: 138,
    y: 41,
    d: 'M102 29l3 -1l20 1l4 -2l5 2l5 -1l4 -4l5 5h10l4 1l3 2h3l22 4l-1 6l-3 -1l-1 1h-3v3l-4 1l-2 -3l-3 3h-3l-1 3l-10 1v2h-3l-1 1l-6 -2l-4 5l-6 -3v-2h-4l-1 2l-4 -1v2l-5 -3l-1 3h-3l2 3l-2 1h-7l-3 1l-2 -1l-4 -5l-1 1l-1 -1l6 -5l-2 -2l-3 2v-3l-3 -2v-3l-3 -1v-2h-1v-3h2l2 -2z',
  },
  {
    nombre: 'Illes Balears',
    x: 450,
    y: 208,
    d: 'M396 241v3l-2 -2l-4 1l-1 -5l3 -1v-2l2 -2l6 -2l2 1l1 2l-1 3zM395 252v-3l2 -2l2 3l3 1v1h-2l-3 -2zM437 211l-3 4l-2 -3h-2l-1 -3l15 -12l8 -4l7 -1l-5 4l1 1l4 -1l-1 2h-2l1 3l3 2l4 -3l4 3l-1 3l-2 2v2l-3 3l-2 5l-6 6l-4 -4h-6l-2 -3v-5l-3 -2zM492 197l-7 -4l-5 1v-3l-1 -1l4 -2l6 -1l1 2l1 -1v1v-1h1l1 2l2 1l2 5l-1 3z',
  },
  {
    nombre: 'Cantabria',
    x: 206,
    y: 45,
    d: 'M178 46l4 -1v-3h3l1 -1l3 1l1 -6h10l15 -4l-1 3l2 -1l-1 -1l7 -2l5 2l-1 3l1 -2l4 1l6 3v2l-7 1l-3 2l1 5l-7 -1l-1 -1l-4 4h-3v2l-4 2l-1 3l2 1l2 -2l1 1l-2 1l-1 2l2 1v-2l2 1v3h-3v2h-3l-1 -3l-2 3l-4 -3l2 -1l-3 -1l-1 -4l-4 -1l-4 -4l-3 2h-6v-1l-4 -4zM233 42h1l-2 3v-3z',
  },
  {
    nombre: 'Castilla y León',
    x: 180,
    y: 111,
    d: 'M103 101l1 -3l-2 -2l5 -6h3v-1l2 -3v-3l-4 -2l2 -3l-1 -1l-3 -1l-2 1h-4l2 -7l-1 -2l6 -4l1 -2l-1 -2h2v-2l2 1l3 -1h7l2 -1l-2 -3h3l1 -3l5 3v-2l4 1l1 -2h4v2l6 3l4 -5l6 2l1 -1h3v-2l10 -1l1 -3h3l3 -3l2 3v2l4 4v1h6l3 -2l4 4l4 1l1 4l3 1l-2 1l4 3l2 -3l1 3h3v-2h3v-3l-2 -1v2l-2 -1l1 -2l2 -1l-1 -1l-2 2l-2 -1l1 -3l4 -2v-2h3l4 -4l1 1l7 1l5 -3l4 2l-1 2l2 1l-1 3h-1l4 1l3 3l-4 2l-5 -3l-2 4l2 1l5 -1l-2 3l1 1l-1 1h4l2 3h3l1 2h-8l1 3l-2 2l2 1l-1 1l2 2l-1 4l-1 -2l1 2l-2 1l1 4l-1 2l3 6l4 -1l1 4l3 -2l1 -3h2v2l-1 3l6 1l2 -6l7 -1l2 3l5 -1l-1 2l2 5h2l2 1l4 -2l1 6l-1 2l3 3v1l-5 5h-3l2 8l-3 1v-1l-2 -1l-3 4l1 8l3 1v4l-2 -2l-2 1h-2l-3 1l-1 -1l-2 1l-5 -4h-2l1 -1l-1 -1l1 -1h-2l-3 -2h-3l-3 -3l-6 3l-5 -2l-2 2h-5v2l-5 3l-3 1l-5 6l-4 2l-3 8l-3 -1l-4 6l1 2l-4 1l-1 -1l-1 10h-3l-1 4l-4 -1l1 2l-2 4l-2 1l-1 -1l-1 -3h-4v2l-4 3v1l-3 2v-3l-6 4l-1 -1l-4 -1l-1 -2l1 -4l-7 3l-3 -1l-3 -4l-3 1v-3l-5 3l-6 -4l1 -2l-4 -3l-12 6l-2 3l-3 2l-1 -2l-3 2l-2 -2l3 -4l-3 -4l2 -3v-1l-2 -1l2 -5l-1 -3l1 -5l-5 -8l5 -1l1 -3v-1l4 -5l5 -1l5 -4l-1 -1l3 -1v-2l4 -6l-4 -4l-5 -1l-1 1l-2 -1l-1 -3l2 -6h-2l1 -3l-2 -1l-4 2l-4 -3v2h-4zM247 66l1 -3l10 2l-2 3l1 1l2 -1v2l-9 -1z',
  },
  {
    nombre: 'Castilla-La Mancha',
    x: 242,
    y: 209,
    d: 'M171 248l3 -1l2 -6h2v-2l-3 -1l-1 -5l4 1l-1 -2l2 -5l6 2l-2 -3l-2 -5h2l1 -4l-1 -1l-2 2l-5 1l-10 -10l2 -5l-1 -4l-3 2l-2 -1v-5h-4l2 -10l1 -1l4 1l1 1l6 -4v3l3 -2v-1l4 -3v-2h4l1 3l1 1l2 -1h2l3 -1l2 -4l3 5l4 -4l1 2l2 1l1 -2l4 4l5 1l2 2l3 -1l2 2v2l-3 2l-1 2l-5 2l2 2l11 -8l4 1v-2h2l3 1l3 -2l1 2l2 -2l-1 -2l1 -1l-1 -5h-1l-2 2l-1 -1l3 -7l-3 -2v-3l-3 -1v-1l-3 -5l-3 -1l1 -3l-2 -1l4 -10l-2 -2v-2l-4 -3l5 -3v-2h5l2 -2l5 2l6 -3l3 3h3l3 2h2l-1 1l1 1l-1 1h2l5 4l2 -1l1 1l3 -1h2l2 -1l2 2v-4l4 -1l12 11l-1 2l3 3v10l-2 2l-3 -1v4l-4 4l4 4l-1 2l1 -2l5 6h4l-1 2l3 6h7l1 2l-2 1l-2 11l-2 2l-2 -1l-2 1l-1 4h-2v5l2 5l1 -1l3 2l6 1l-3 12l4 5h6l2 2l-1 5h-1l2 4l-2 2h-2l-5 -5l-6 4l-1 -2l-1 1l-3 7v7l-4 3h-2l-1 -2l-2 -1l-5 4l-3 1l-3 -1l-2 3l-3 1l-5 8l-7 -2l4 -5v-4l-2 -1v-5h-3v-4l-1 -1l-2 1l-3 -2l-5 4l-2 -1l-2 3l-2 -3l-2 2l-7 -2l-5 3l-4 -2l-1 3l-7 -2l-4 3l-11 -2l-2 3l-5 -3l-9 -7l-6 -3v-3h-4z',
  },
  {
    nombre: 'Cataluña',
    x: 400,
    y: 109,
    d: 'M365 167l-3 -1l-2 -3l-3 -1v-3l-4 -2l4 -4l-2 -3l2 -6l-3 -3v-2h2l1 -1l1 -3h2v-6l-2 -2l1 -4h2l1 -3v-2h-3l-1 -4l3 -3l2 -1l5 -5v-2h-2l4 -4l4 -14l-3 -8h1l2 -5l-3 -1l-1 -3v-7l2 -1l7 4l1 -1l6 1l1 3h7l3 5l-1 3h2v1l-2 2l2 2h3l6 -3l7 2l3 5l3 -1l1 -2l5 -1l6 2l1 2h2l1 -1l4 1v-3h3l7 -3h3l1 2h3l1 4h1l3 1l-1 3l-2 1l-2 -1l-2 2l1 4l3 2l1 6l-2 4l-3 1l-2 3l-27 14l-4 7l-30 8l-4 4l-2 -1l-5 1l-10 11l6 3v2l-7 6h-1l-2 -1h4l2 -2h-5z',
  },
  {
    nombre: 'Comunidad Valenciana',
    x: 328,
    y: 218,
    d: 'M320 289l-3 -2l-6 -9v-3l2 -7l-4 -3v-4l3 -2l-1 -7h2l2 -2l-2 -4h1l1 -5l-2 -2h-6l-4 -5l3 -12l-6 -1l-3 -2l-1 1l-2 -5v-5h2l1 -4l2 -1l2 1l2 -2l2 -11l2 -1h8l1 5l3 -1l-1 -5l2 -2l5 -2v-1l2 -3l1 -4l2 1l3 -1v-2l4 -3l-2 -4l2 -1v-6l-3 -1v-2l5 -1l1 -4h2l3 2h2l1 2l5 -2l4 2v3l3 1l2 3l3 1l-6 10l-6 6l-1 4l-3 2l-2 5l-4 5l-7 14l-1 4l6 18l5 7l8 3l1 3l-6 4l-3 2l-2 4l-2 -1l-8 4l-1 5l-2 -1l-2 2v5l-3 2l-2 8l-1 1zM296 184l4 1l2 -4l2 4h3l2 3l-3 2h-7z',
  },
  {
    nombre: 'Extremadura',
    x: 133,
    y: 228,
    d: 'M105 272l-5 2l-8 -14l2 -7h-1l1 -4l8 -7l-1 -2l3 -6l-2 -3h-4v-2l-4 -2l1 -4l-3 -4l1 -4l-8 -6l-1 -3l7 1l11 -1l1 -7l3 -3l1 -5v-3l-2 -3h-2l-1 -3l3 -3l3 -1l2 2l3 -2l1 2l3 -2l2 -3l12 -6l4 3l-1 2l6 4l5 -3v3l3 -1l3 4l3 1l7 -3l-1 4l1 2l-1 1l-2 10h4v5l2 1l3 -2l1 4l-2 5l10 10l5 -1l2 -2l1 1l-1 4h-2l2 5l2 3l-6 -2l-2 5l1 2l-4 -1l1 5l3 1v2h-2l-2 6l-3 1l-5 1v3l-4 3h-2l-4 6l-3 1v5l1 5l-1 3l-6 3v-2l2 -3l-6 1l-2 2l-2 6h-5l-3 2l-4 -1l-4 -4h-1v2h-4l-2 -4l-6 -1v-3z',
  },
  {
    nombre: 'Galicia',
    x: 71,
    y: 65,
    d: 'M102 29l-1 3l-2 2h-2v3h1v2l3 1v3l3 2v3l3 -2l2 2l-6 5l1 1l1 -1l4 5v2h-2l1 2l-1 2l-6 4l1 2l-2 7h4l2 -1l3 1l1 1l-2 3l4 2v3l-2 3v1h-3l-5 6l2 2l-1 3l-3 1l-2 -2h-1l-1 5l-6 1l-2 2l-1 -2l-6 1l1 -2l-4 -1l-5 1l-1 2v-4l-4 4l-5 1l-3 -5l5 -6l-1 -1l-2 1l-1 -4l-5 3l-10 1l-8 8l-1 -11h2l-1 -1l2 -2l7 -5l-1 -2l-2 3l-3 1l-3 -1v-1l1 1v-3h3l3 -4h-1l-5 2l-2 -3l-2 -1l3 -1v2h1v-6l4 -4l-3 2l-1 -3l-1 4l-1 -2l-1 3l-4 3v-2h-2v-2l2 -5l4 -5l-1 2h-4l-1 2l-2 -3l1 -1l-1 -2l1 -2l-2 -1v1l-2 -1l-1 3l-1 -2l1 -8h2l2 -2l-1 -1l-1 1v-1l1 -2l4 1l2 -2h2l-2 -2l3 -1v-2l3 -1l4 3l6 -1l1 -2l4 -2l1 3l1 -1v-2h1l4 3l-1 -2l2 -2l-5 -1l4 -1l2 -2l-2 1h-2l-3 1l2 -3l-1 -1h2l2 -3l5 -1v-3l3 -1l2 -2h2v2h-1v3l7 -6l1 1l-1 1h2l1 3l3 -3l5 4l4 4v1z',
  },
  {
    nombre: 'Comunidad de Madrid',
    x: 217,
    y: 168,
    d: 'M223 138l4 3v2l2 2l-4 10l2 1l-1 3l3 1l3 5v1l3 1v3l3 2l-3 7l1 1l2 -2h1l1 5l-1 1l1 2l-2 2l-1 -2l-3 2l-3 -1h-2v2l-4 -1l-11 8l-2 -2l5 -2l1 -2l3 -2v-2l-2 -2l-3 1l-2 -2l-5 -1l-4 -4l-1 2l-2 -1l-1 -2l-4 4l-3 -5l-2 4l-3 1h-2l2 -4l-1 -2l4 1l1 -4h3l1 -10l1 1l4 -1l-1 -2l4 -6l3 1l3 -8l4 -2l5 -6z',
  },
  {
    nombre: 'Región de Murcia',
    x: 295,
    y: 282,
    d: 'M290 310l-4 -3l-3 -1l-5 -7l-1 -3l1 -8l-7 -1l-6 -7l5 -8l3 -1l2 -3l3 1l3 -1l5 -4l2 1l1 2h2l4 -3v-7l3 -7l1 -1l1 2l6 -4l5 5l1 7l-3 2v4l4 3l-2 7v3l6 9l3 2l1 2l-2 -1l-2 4l2 3l3 1l-1 -6l2 6l-2 2l-6 2h-2v-2h-4l-1 2v1l-3 -2h-4l-5 4l-1 3z',
  },
  {
    nombre: 'Navarra',
    x: 290,
    y: 69,
    d: 'M263 77v-5l-2 2l-1 -2l3 -3l1 2l3 -1l-1 -3l2 -2l1 -7l1 -2l3 1l3 -2l1 -4l4 -3v-4l6 -3l3 -1l1 2l1 1l1 -2l6 1l-1 6l-2 2l1 2l3 1v-3l3 -1l-2 2l2 1l11 4h7v2l-3 1l-1 6l-6 3v2h-4l-2 5l-2 -1v4l-4 4l2 1l-3 3l-1 3l1 5l3 4l-2 4l-2 1h-4l-11 -4l-1 -1v-2l2 -3h4h1v-2l-6 -3v-2l-5 -3l-3 1v-3h-4l-3 -3l-2 1z',
  },
  {
    nombre: 'País Vasco',
    x: 256,
    y: 52,
    d: 'M228 48l-1 -5l3 -2l7 -1v-2h2l3 1l-1 -2l3 -3h5l2 -1l2 3l6 1l6 3l8 1l11 -5l3 5l-6 3v4l-4 3l-1 4l-3 2l-3 -1l-1 2l-1 7l-2 2l1 3l-3 1l-1 -2l-3 3l1 2l2 -2v5h-4v-1v2h-3v-1l-1 1l-1 -2h-1v-3l-2 -2l-3 3l1 -2l-2 -2l-1 -2h-3l-2 -3h-4l1 -1l-1 -1l2 -3l-5 1l-2 -1l2 -4l5 3l4 -2l-3 -3l-4 -1h1l1 -3l-2 -1l1 -2l-4 -2zM247 66l3 3l9 1v-2l-2 1l-1 -1l2 -3l-10 -2zM233 42h-1v3l2 -3z',
  },
  {
    nombre: 'La Rioja',
    x: 259,
    y: 87,
    d: 'M247 70l2 2l-1 2l3 -3l2 2v3h1l1 2l1 -1v1h3v-2v1h4l2 2l2 -1l3 3h4v3l3 -1l5 3v2l6 3v2h-1h-4l-2 3v2l1 1v2l-4 2l-2 -1h-2l-2 -5l1 -2l-5 1l-2 -3l-7 1l-2 6l-6 -1l1 -3v-2h-2l-1 3l-3 2l-1 -4l-4 1l-3 -6l1 -2l-1 -4l2 -1l-1 -2l1 2l1 -4l-2 -2l1 -1l-2 -1l2 -2l-1 -3z',
  },
  {
    nombre: 'Canarias',
    x: 53,
    y: 383,
    d: 'M20 399l-1 1l-1 -1l-3 -1v-1h3l1 -2h2l1 1zM21 376l-2 -6l2 -3l3 1l1 2l-1 2v3l-1 3zM38 390h-2l-2 -2l1 -3h1l4 1v2zM49 389l-5 -8l3 -1h5l3 -1l3 -4h5v1l-5 4l-2 6l-3 4l-3 1zM81 390v2v2l-4 4l-3 -1l-4 -4l1 -3l2 -2v-2l6 1l1 -1v1zM105 389h-3v-1l3 -1l4 -2v-3l4 -7v-4l4 -1l1 2v4l-1 2v2l-1 4l-7 2l-3 3zM123 365l-3 1l-1 2l-2 -1l1 -4l4 -3h3l1 -3l2 1l-1 5z',
  },
]

// Ceuta y Melilla se muestran como marcadores para que sean visibles y seleccionables.
export const ciudades: { nombre: string; x: number; y: number; lx: number; ly: number }[] = [
  { nombre: 'Ceuta', x: 164, y: 374, lx: 164, ly: 394 },
  { nombre: 'Melilla', x: 244, y: 392, lx: 244, ly: 412 },
]
