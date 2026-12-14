// ─────────────────────────────────────────────────────────────
//  LA GRILLA DE "CÓMO TRABAJAMOS"
//
//  Una red de hexágonos regulares (vértice arriba: ancho = √3·R, alto = 2·R).
//  Se arma para el tamaño real del bloque: el ancho fija R (COLUMNAS) y el alto,
//  cuántas filas entran; nunca se estira. De esa red se eligen aristas al azar,
//  con semilla fija, con una probabilidad que cambia según el lugar: pocas y
//  tenues arriba a la izquierda, más marcadas en diagonal hacia abajo a la
//  derecha, y desvaneciéndose antes de la sección siguiente.
// ─────────────────────────────────────────────────────────────

// ── Perillas ──
const SEMILLA = 20261130
/** Columnas de la red a lo ancho del bloque (más columnas = celdas más chicas). */
const COLUMNAS = 12
/** Hasta dónde llega la red a la derecha (1 = el borde; más = sobrepasa). */
const ANCHO_RED = 1.12
/** Dónde empieza y dónde termina de desvanecerse la grilla (fracción del alto del bloque). */
const DESVANECE = { desde: 0.78, hasta: 0.965 }
/** Probabilidad de elegir una arista: arriba a la izquierda y en lo más denso. */
const PROBABILIDAD = { min: 0.2, max: 0.55 }
/** Opacidad de cada línea: arriba a la izquierda y en lo más denso. */
const OPACIDAD = { min: 0.15, max: 0.35 }
/** Espesores posibles (px) y su sorteo. */
const ESPESORES = [1, 1, 1, 1.5, 1.5, 2]
/** Parte de las líneas que van punteadas. */
const PUNTEADAS = 0.4
/** Parte de las aristas elegidas que se dibujan incompletas (arrancan y no cierran). */
const INCOMPLETAS = 0.3
/** Parte de los vértices elegidos que llevan una cruz "+". */
const CRUCES = 0.07
/** La columna de texto (fracción del ancho): ahí las líneas son más tenues y raras. */
const COLUMNA_TEXTO = 0.38
/** Cada paso: dónde arranca su texto (fracción del alto) y cuánto mide la caja que se deja libre. */
const PASOS = { cantidad: 4, alto: 0.235, caja: { arriba: 0.018, abajo: 0.1 } }

function azar(semilla: number) {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export interface Segmento {
  /** x1, y1, x2, y2 en px del bloque. */
  s: [number, number, number, number]
  punteada: boolean
  espesor: number
  opacidad: number
  /** Lugar en la diagonal (0 a 1): en ese orden se dibuja. */
  orden: number
}
export interface Cruz {
  x: number
  y: number
  opacidad: number
  orden: number
}

/** Las líneas y las cruces para un bloque de W × H px. */
export function armarGrilla(W: number, H: number): { segmentos: Segmento[]; cruces: Cruz[] } {
  if (!W || !H) return { segmentos: [], cruces: [] }
  const rnd = azar(SEMILLA)
  // Todo se calcula en "anchos de bloque" (la misma unidad en x y en y).
  const proporcion = H / W
  const ancho = ANCHO_RED / COLUMNAS // ancho de una celda
  const R = ancho / Math.sqrt(3)
  const filas = Math.ceil(proporcion / (1.5 * R)) + 1
  const llave = (x: number, y: number) => `${Math.round(x * 1e4)},${Math.round(y * 1e4)}`

  const aristas = new Map<string, { a: number[]; b: number[] }>()
  for (let f = 0; f < filas; f++) {
    for (let c = -1; c <= COLUMNAS; c++) {
      const cx = ancho * (c + 0.5 * (f % 2))
      const cy = R + 1.5 * R * f
      const v = Array.from({ length: 6 }, (_, k) => {
        const ang = (Math.PI / 180) * (60 * k - 90)
        return [cx + R * Math.cos(ang), cy + R * Math.sin(ang)]
      })
      for (let k = 0; k < 6; k++) {
        const a = v[k]
        const b = v[(k + 1) % 6]
        const id = [llave(a[0], a[1]), llave(b[0], b[1])].sort().join('|')
        if (!aristas.has(id)) aristas.set(id, { a, b })
      }
    }
  }

  // ── Elegir ──
  const ny = (y: number) => y / proporcion
  const usados = new Set<string>() // vértices que ya tocan una arista elegida
  const lista = [...aristas.values()].sort((p, q) => p.a[1] + p.b[1] - (q.a[1] + q.b[1]) || p.a[0] + p.b[0] - (q.a[0] + q.b[0]))
  const segmentos: Segmento[] = []
  const cruces: Cruz[] = []

  for (const { a, b } of lista) {
    const mx = (a[0] + b[0]) / 2
    const my = ny((a[1] + b[1]) / 2)
    if (mx < -0.02 || mx > ANCHO_RED) continue
    // Qué tan avanzado va en la diagonal (0 arriba a la izquierda, 1 abajo a la derecha).
    const diag = 0.4 * mx + 0.6 * my
    const sube = suave(0, 0.75, diag)
    const baja = 1 - suave(DESVANECE.desde, DESVANECE.hasta, my)
    let p = (PROBABILIDAD.min + (PROBABILIDAD.max - PROBABILIDAD.min) * sube) * baja
    // Las aristas que siguen a otra elegida se juntan en tramos.
    const sigue = usados.has(llave(a[0], a[1])) || usados.has(llave(b[0], b[1]))
    if (sigue) p *= 1.7
    // La columna del texto: más rara. Y nada en la caja de cada texto, donde arranca.
    if (mx < COLUMNA_TEXTO) p *= 0.3
    let libre = false
    for (let i = 0; i < PASOS.cantidad; i++) {
      const y0 = i * PASOS.alto - PASOS.caja.arriba
      const y1 = i * PASOS.alto + PASOS.caja.abajo
      if (mx < COLUMNA_TEXTO + 0.04 && my > y0 && my < y1) libre = true
    }
    if (libre) continue
    if (rnd() > p) continue

    usados.add(llave(a[0], a[1]))
    usados.add(llave(b[0], b[1]))
    // A veces la arista queda incompleta: arranca en un vértice y se corta antes.
    let [x1, y1] = a
    let [x2, y2] = b
    if (rnd() < INCOMPLETAS) {
      const largo = 0.4 + rnd() * 0.45
      if (rnd() < 0.5) {
        x2 = x1 + (x2 - x1) * largo
        y2 = y1 + (y2 - y1) * largo
      } else {
        x1 = x2 + (x1 - x2) * largo
        y1 = y2 + (y1 - y2) * largo
      }
    }
    const tope = mx < COLUMNA_TEXTO ? 0.17 : OPACIDAD.max
    const opacidad = (OPACIDAD.min + (tope - OPACIDAD.min) * sube) * (0.55 + 0.45 * baja)
    segmentos.push({
      s: [x1 * W, y1 * W, x2 * W, y2 * W],
      punteada: rnd() < PUNTEADAS,
      espesor: ESPESORES[Math.floor(rnd() * ESPESORES.length)],
      opacidad,
      // Orden de dibujo: arriba a la izquierda primero, abajo a la derecha después.
      orden: 0.92 * my + 0.08 * mx,
    })
    if (rnd() < CRUCES && my < DESVANECE.hasta - 0.03) cruces.push({ x: x2 * W, y: y2 * W, opacidad, orden: 0.92 * ny(y2) + 0.08 * x2 })
  }

  return { segmentos, cruces }
}
