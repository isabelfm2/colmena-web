import { MAPA_ESPACIOS, MUNDO, POSICIONES, SUELO, type Posicion } from '../config/mapaEspacios'

// ─────────────────────────────────────────────────────────────
//  EL MAPA DE ESPACIOS: de la composición (src/config/mapaEspacios.ts) a px
//
//  1. Se elige el tamaño de celda: el más grande con el que entra todo el mapa.
//  2. Cada celda del suelo y cada espacio tienen su lugar en una grilla de panal
//     aplastada en vertical (perspectiva 2:1). La composición es una lista fija.
//  3. El suelo se desvanece hacia los bordes del dibujo; los vértices llevan cruz.
//  4. Cada espacio se rotula al costado de su columna, del lado donde no pise a
//     otra columna ni a otro rótulo.
//  Todo se calcula en px del propio mapa: los textos miden lo que dicen.
// ─────────────────────────────────────────────────────────────

const RAIZ3 = Math.sqrt(3)
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export interface EntradaEspacio {
  id: string
  nombre: string
  lat: number
  lng: number
}

export interface CeldaSuelo {
  cx: number
  cy: number
  opacidad: number
  punteada: boolean
}

export interface Rotulo {
  lineas: string[]
  x: number
  y: number
  ancho: number
  alto: number
  /** 'start' si el texto crece hacia la derecha, 'end' si crece hacia la izquierda. */
  ancla: 'start' | 'end'
}

export interface Ubicado {
  id: string
  cx: number
  cy: number
  rotulo: Rotulo
}

export interface PlanoMapa {
  radio: number
  aplastado: number
  /** Cuánto se escalan las medidas fijas (alto de las losas…) respecto de una celda de referencia. */
  escala: number
  /** Tamaño del dibujo (puede pasar el del espacio disponible: entonces se desplaza). */
  ancho: number
  alto: number
  celdas: CeldaSuelo[]
  cruces: { x: number; y: number; opacidad: number }[]
  espacios: Ubicado[]
}

/** Los seis vértices de un hexágono con la punta arriba, aplastado, como "x,y x,y …". */
export function puntosHex(cx: number, cy: number, r: number, aplastado: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90)
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a) * aplastado).toFixed(1)}`
  }).join(' ')
}

/** Parte un nombre en hasta dos renglones de unos `max` caracteres. */
function partir(nombre: string, max: number): string[] {
  const palabras = nombre.split(' ')
  const lineas: string[] = ['']
  for (const p of palabras) {
    const actual = lineas[lineas.length - 1]
    if (actual && (actual + ' ' + p).length > max && lineas.length < 2) lineas.push(p)
    else lineas[lineas.length - 1] = actual ? `${actual} ${p}` : p
  }
  return lineas
}

export const TEXTO_ROTULO = 14 // px
const CARACTER = 8.4 // ancho de un caracter de IBM Plex Mono a 14 px
const RENGLON = 18
const MARGEN = 28 // aire a los costados y abajo
const AIRE_ARRIBA = 14

/** Para un espacio que no está en POSICIONES: la celda libre de la composición más cercana a sus coordenadas. */
function ubicarNuevos(espacios: EntradaEspacio[], ocupadas: Map<string, Posicion>, libres: Posicion[]) {
  const lat = espacios.map((e) => e.lat)
  const lng = espacios.map((e) => e.lng)
  const [la0, la1, ln0, ln1] = [Math.min(...lat), Math.max(...lat), Math.min(...lng), Math.max(...lng)]
  for (const e of espacios) {
    if (ocupadas.has(e.id)) continue
    const fila = ((la1 - e.lat) / Math.max(1e-6, la1 - la0)) * (MUNDO.filas - 1)
    const col = ((e.lng - ln0) / Math.max(1e-6, ln1 - ln0)) * (MUNDO.columnas - 1)
    const usadas = new Set([...ocupadas.values()].map((p) => `${p.fila},${p.col}`))
    const lista = libres.filter((p) => !usadas.has(`${p.fila},${p.col}`))
    lista.sort((a, b) => Math.hypot(a.fila - fila, a.col - col) - Math.hypot(b.fila - fila, b.col - col))
    if (lista[0]) ocupadas.set(e.id, lista[0])
  }
}

export function planoMapa(areaAncho: number, areaAlto: number, espacios: EntradaEspacio[]): PlanoMapa {
  const { celda, aplastado: k, losa, prisma, suelo } = MAPA_ESPACIOS
  const alturaMaxRef = losa.base + 2 * losa.activacion

  // ── 1. El tamaño de celda: el mayor con el que entra todo ──
  const unidadesAncho = RAIZ3 * (MUNDO.columnas + 0.5)
  const unidadesAlto = 2 * k + 1.5 * k * (MUNDO.filas - 1) + alturaMaxRef / losa.referencia
  const R = clamp(Math.min((areaAncho - 2 * MARGEN) / unidadesAncho, (areaAlto - MARGEN - AIRE_ARRIBA) / unidadesAlto), celda.min, celda.max)
  const escala = R / losa.referencia
  const w = RAIZ3 * R
  const paso = 1.5 * R * k
  const alturaMax = alturaMaxRef * escala

  const ancho = 2 * MARGEN + w * (MUNDO.columnas + 0.5)
  const alto = AIRE_ARRIBA + alturaMax + 2 * R * k + paso * (MUNDO.filas - 1) + MARGEN
  // Si sobra lugar, el dibujo queda centrado.
  const ox = Math.max(0, (areaAncho - ancho) / 2) + MARGEN + w / 2
  const oy = Math.max(0, (areaAlto - alto) / 2) + AIRE_ARRIBA + alturaMax + R * k
  const centro = (p: Posicion) => ({ cx: ox + w * (p.col + (p.fila % 2) * 0.5), cy: oy + paso * p.fila })

  // ── 2. Dónde apoya cada espacio ──
  const posiciones = new Map<string, Posicion>()
  for (const e of espacios) if (POSICIONES[e.id]) posiciones.set(e.id, POSICIONES[e.id])

  // ── 3. El suelo: los tramos y las celdas de los espacios ──
  const celdasLista = new Map<string, { p: Posicion; punteada: boolean }>()
  for (const t of SUELO) for (let c = t.de; c <= t.a; c++) celdasLista.set(`${t.fila},${c}`, { p: { fila: t.fila, col: c }, punteada: !!t.punteado })
  ubicarNuevos(espacios, posiciones, [...celdasLista.values()].map((c) => c.p))
  for (const p of posiciones.values()) celdasLista.set(`${p.fila},${p.col}`, { p, punteada: false })

  const centros = [...celdasLista.values()].map((c) => ({ ...c, ...centro(c.p) }))
  const [x0, x1] = [Math.min(...centros.map((c) => c.cx)), Math.max(...centros.map((c) => c.cx))]
  const [y0, y1] = [Math.min(...centros.map((c) => c.cy)), Math.max(...centros.map((c) => c.cy))]
  const opacidadEn = (cx: number, cy: number) => {
    // Cuánto falta para el borde del dibujo, en celdas: 0 en el borde, 1 desde `desvanece` celdas hacia adentro.
    const e = clamp(Math.min(cx - x0, x1 - cx, cy - y0, y1 - cy) / (suelo.desvanece * w), 0, 1)
    return suelo.borde + (suelo.centro - suelo.borde) * e
  }
  const celdas: CeldaSuelo[] = centros.map((c) => ({ cx: c.cx, cy: c.cy, punteada: c.punteada, opacidad: opacidadEn(c.cx, c.cy) }))

  // Las cruces, una por vértice (los vecinos comparten vértices).
  const vertices = new Map<string, { x: number; y: number; opacidad: number }>()
  for (const c of celdas) {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 90)
      const x = c.cx + R * Math.cos(a)
      const y = c.cy + R * Math.sin(a) * k
      const clave = `${Math.round(x)},${Math.round(y)}`
      const antes = vertices.get(clave)
      if (!antes || antes.opacidad < c.opacidad) vertices.set(clave, { x, y, opacidad: c.opacidad })
    }
  }

  // ── 4. Rótulos: al costado de la columna, sin pisar a nadie ──
  const asignadas = espacios.filter((e) => posiciones.has(e.id)).map((e) => ({ e, c: centro(posiciones.get(e.id)!) }))
  const mitad = R * prisma * 0.866
  const columnas = asignadas.map(({ c }) => ({ x0: c.cx - mitad, x1: c.cx + mitad, y0: c.cy - alturaMax - R * k, y1: c.cy + R * k }))
  const choca = (a: { x: number; y: number; ancho: number; alto: number }, b: { x0: number; x1: number; y0: number; y1: number }) =>
    a.x < b.x1 && a.x + a.ancho > b.x0 && a.y < b.y1 && a.y + a.alto > b.y0
  const puestos: { x: number; y: number; ancho: number; alto: number }[] = []
  const Wtotal = Math.max(areaAncho, ancho)
  const ubicados: Ubicado[] = asignadas.map(({ e, c }, i) => {
    const lineas = partir(e.nombre, 15)
    const anchoTexto = Math.max(...lineas.map((l) => l.length)) * CARACTER
    const altoTexto = lineas.length * RENGLON
    const y = c.cy - alturaMax / 2 - altoTexto / 2
    const candidatos: { x: number; ancla: 'start' | 'end' }[] = [
      { x: c.cx + mitad + 10, ancla: 'start' },
      { x: c.cx - mitad - 10 - anchoTexto, ancla: 'end' },
    ]
    const dentro = (x: number) => x >= 4 && x + anchoTexto <= Wtotal - 4
    const libre = (x: number) => {
      const caja = { x, y, ancho: anchoTexto, alto: altoTexto }
      return dentro(x) && !columnas.some((col, j) => j !== i && choca(caja, col)) && !puestos.some((p) => choca(caja, { x0: p.x, x1: p.x + p.ancho, y0: p.y, y1: p.y + p.alto }))
    }
    const elegido = candidatos.find((cand) => libre(cand.x)) ?? candidatos.find((cand) => dentro(cand.x)) ?? candidatos[0]
    puestos.push({ x: elegido.x, y, ancho: anchoTexto, alto: altoTexto })
    return {
      id: e.id,
      cx: c.cx,
      cy: c.cy,
      rotulo: { lineas, x: elegido.ancla === 'start' ? elegido.x : elegido.x + anchoTexto, y, ancho: anchoTexto, alto: altoTexto, ancla: elegido.ancla },
    }
  })

  return { radio: R, aplastado: k, escala, ancho, alto, celdas, cruces: [...vertices.values()], espacios: ubicados }
}

export { RENGLON }
