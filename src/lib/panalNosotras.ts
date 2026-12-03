// ─────────────────────────────────────────────────────────────
//  GEOMETRÍA DEL GRÁFICO DE NOSOTRAS (sin React)
//
//  Un panal real de hexágonos de vértice arriba, con paso constante: ancho
//  √3·R y filas separadas 1,5·R. El origen es el centro de la celda del
//  medio. Todo sale de la semilla: no cambia entre renders.
// ─────────────────────────────────────────────────────────────

import { GRAFICO, type Celda } from '../config/nosotras'

const RAIZ3 = Math.sqrt(3)

export type Relleno = 'civica' | 'migratoria' | 'artistica' | 'blanco' | 'negro' | 'gris'

export interface CeldaPanal {
  clave: string
  x: number
  y: number
  relleno: Relleno | null
  /** Valor de t desde el que se ve el relleno. */
  desde: number
}

export interface Arista {
  clave: string
  d: string
  /** Valor de t en el que empieza a dibujarse. */
  desde: number
  punteada: boolean
}

export interface Cruz {
  clave: string
  x: number
  y: number
  desde: number
}

export interface Panal {
  celdas: CeldaPanal[]
  aristas: Arista[]
  cruces: Cruz[]
}

/** Número estable entre 0 y 1 para un texto. */
function azar(texto: string, sal: number): number {
  let h = (GRAFICO.semilla * 2654435761 + sal * 40503) >>> 0
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619) >>> 0
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const distancia = ([q, r]: Celda) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2
const incluye = (lista: Celda[], [q, r]: Celda) => lista.some((c) => c[0] === q && c[1] === r)

/**
 * El radio R que hace entrar el grupo central (de radio radioCentro) en un
 * hueco de ancho × alto.
 */
export function radioPara(ancho: number, alto: number): number {
  const n = GRAFICO.radioCentro
  const aLoAncho = (ancho * 0.9) / ((2 * n + 1) * RAIZ3)
  const aLoAlto = (alto * 0.86) / (3 * n + 2)
  return Math.max(8, Math.min(aLoAncho, aLoAlto))
}

/** Cómo queda la pantalla final, en px del recuadro del gráfico. */
export interface Plano {
  /** Dónde termina el centro del panal. */
  x: number
  y: number
  /** El hexágono grande y vacío del botón (null: el botón va aparte, abajo). */
  hueco: { x: number; y: number; ancho: number } | null
}

/**
 * La composición final: el grupo central corrido a la izquierda y, en el lado
 * ralo, el lugar del botón. En el celular (alCostado = false) va todo centrado.
 */
export function planoFinal(W: number, H: number, R: number, alCostado: boolean): Plano {
  if (!alCostado) return { x: W / 2, y: H / 2, hueco: null }
  const medio = (GRAFICO.radioCentro + 0.5) * RAIZ3 * R
  const { ancho, y } = GRAFICO.boton
  // Si no hay lugar al costado, primero se corre el grupo y después se achica el hueco.
  const x = Math.max(medio + 8, Math.min(W * GRAFICO.forma.centroX, W - medio - ancho - 32))
  const libre = W - x - medio
  return { x, y: H / 2, hueco: { x: x + medio + libre / 2, y: H * y, ancho: Math.min(ancho, libre - 24) } }
}

/** ¿Existe esta celda de afuera? X e Y son su centro en la pantalla final. */
function existe(clave: string, columna: number, X: number, Y: number, W: number, H: number, w: number, plano: Plano): boolean {
  const { densidad, recorte } = GRAFICO.forma
  // Nada encima ni tocando el hexágono del botón.
  if (plano.hueco) {
    const dx = X - plano.hueco.x
    const dy = Y - plano.hueco.y
    const lejos = Math.max(Math.abs(dx), Math.abs(dx / 2 + (dy * RAIZ3) / 2), Math.abs(dx / 2 - (dy * RAIZ3) / 2))
    if (lejos < w / 2 + plano.hueco.ancho / 2 + 4) return false
  }
  const u = Math.max(0, Math.min(1, X / W))
  // El contorno se mete desde arriba y desde abajo, más cuanto más a la derecha.
  if (Y < H * recorte * u * u * azar(`c${columna}`, 9) * 1.6) return false
  if (Y > H - H * recorte * u * u * azar(`c${columna}`, 10) * 1.6) return false
  const paso = u * u * (3 - 2 * u)
  return azar(clave, 11) < densidad.izquierda + (densidad.derecha - densidad.izquierda) * paso
}

/**
 * El panal de una pantalla de W × H con celdas de radio R (centrado en el
 * origen). Las de afuera dejan huecos y se cortan contra los bordes.
 */
export function armarPanal(W: number, H: number, R: number, plano: Plano): Panal {
  const w = RAIZ3 * R
  const celdas: (CeldaPanal & { c: Celda })[] = []
  const filas = Math.ceil((Math.max(plano.y, H - plano.y) + R) / (1.5 * R))
  const columnas = Math.ceil(W / w) + filas
  for (let r = -filas; r <= filas; r++) {
    for (let q = -columnas; q <= columnas; q++) {
      const x = w * (q + r / 2)
      const y = 1.5 * R * r
      const c: Celda = [q, r]
      const clave = `${q},${r}`
      if (distancia(c) > GRAFICO.radioCentro) {
        const X = plano.x + x
        const Y = plano.y + y
        // Solo las que se ven, aunque sea en parte.
        if (X < -w / 2 || X > W + w / 2 || Y < -R || Y > H + R) continue
        if (!existe(clave, 2 * q + r, X, Y, W, H, w, plano)) continue
      }
      let relleno: Relleno | null = null
      let desde = 0
      const fijo = (Object.entries(GRAFICO.rellenos) as [Relleno, Celda[]][]).find(([, l]) => incluye(l, c))
      if (fijo) {
        relleno = fijo[0]
        desde = 2.35 + azar(clave, 1) * 0.4
      } else if (distancia(c) > GRAFICO.radioCentro) {
        const u = azar(clave, 2)
        if (u < GRAFICO.afueraNegras) relleno = 'negro'
        else if (u < GRAFICO.afueraNegras + GRAFICO.afueraGrises) relleno = 'gris'
        desde = GRAFICO.expansion.hasta - 0.15 + azar(clave, 3) * 0.15
      }
      celdas.push({ clave, x, y, relleno, desde, c })
    }
  }

  // Aristas sin repetir, con las celdas que las comparten.
  const mapa = new Map<string, { a: [number, number]; b: [number, number]; duenas: Celda[] }>()
  const punto = (x: number, y: number) => `${Math.round(x * 10)},${Math.round(y * 10)}`
  for (const h of celdas) {
    const v = Array.from({ length: 6 }, (_, k) => {
      const ang = ((60 * k - 90) * Math.PI) / 180
      return [h.x + R * Math.cos(ang), h.y + R * Math.sin(ang)] as [number, number]
    })
    for (let i = 0; i < 6; i++) {
      const a = v[i]
      const b = v[(i + 1) % 6]
      const clave = [punto(...a), punto(...b)].sort().join('|')
      const ya = mapa.get(clave)
      if (ya) ya.duenas.push(h.c)
      else mapa.set(clave, { a, b, duenas: [h.c] })
    }
  }

  const vertices = new Map<string, Cruz>()
  const aristas: Arista[] = [...mapa.entries()].map(([, e]) => {
    // Clave en la grilla (no en px): así el dibujo es el mismo en cualquier tamaño.
    const clave = e.duenas.map((c) => c.join(',')).sort().join('/') + `#${Math.round(Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]) * 10)}`
    const cerca = Math.min(...e.duenas.map(distancia))
    const u = azar(clave, 4)
    const v = azar(clave, 5)
    let desde: number
    if (cerca <= GRAFICO.radioCentro) {
      if (u < GRAFICO.sueltas) desde = 0.05 + v * 0.45
      else if (e.duenas.some((c) => incluye(GRAFICO.seCierran, c))) desde = 1.1 + v * 0.5
      else if (u < GRAFICO.sueltas + GRAFICO.segundas) desde = 1.1 + v * 0.55
      else desde = 2.05 + v * 0.4
    } else {
      // Hacia afuera: primero lo más cercano al centro.
      const { desde: d, hasta } = GRAFICO.expansion
      const lejos = Math.min(1, (cerca - GRAFICO.radioCentro) / 5)
      desde = d + lejos * (hasta - d - GRAFICO.trazo) + v * 0.08
    }
    // Los bordes (de afuera y de los huecos) siempre son de línea llena.
    const punteada = e.duenas.length > 1 && azar(clave, 6) < GRAFICO.punteadas
    for (const [x, y] of [e.a, e.b]) {
      const k = punto(x, y)
      if (azar(`${clave}${x > e.a[0] ? 'b' : 'a'}`, 7) > 0.55) continue
      const ya = vertices.get(k)
      if (!ya) vertices.set(k, { clave: k, x, y, desde })
      else ya.desde = Math.min(ya.desde, desde)
    }
    const n = (x: number) => x.toFixed(1)
    return { clave, d: `M${n(e.a[0])} ${n(e.a[1])}L${n(e.b[0])} ${n(e.b[1])}`, desde, punteada }
  })

  return { celdas, aristas, cruces: [...vertices.values()] }
}

/** Contorno de un hexágono de vértice arriba. */
export function hexagono(x: number, y: number, R: number): string {
  return Array.from({ length: 6 }, (_, k) => {
    const a = ((60 * k - 90) * Math.PI) / 180
    return `${(x + R * Math.cos(a)).toFixed(1)},${(y + R * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}
