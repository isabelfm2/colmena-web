import { DATA } from './aperturaLogo.data'

// ─────────────────────────────────────────────────────────────
//  LA APERTURA DEL LOGO — port fiel de prototipos/apertura-logo.html
//
//  Los tiempos, las curvas, los offsets y las fórmulas son los del prototipo:
//  no se cambian acá. Lo único distinto: las cajas de los paths se calculan a
//  mano (el prototipo las medía con getBBox; los paths solo tienen M, L, H, V
//  y Z, así que sale lo mismo) y `pintar` recibe los elementos del SVG.
//
//  Todo el dibujo vive en un escenario de 1600 × 900 (CX, CY es el centro del
//  logo). El componente AperturaLogo lo escala a la pantalla con un viewBox.
// ─────────────────────────────────────────────────────────────

/** Cómo termina: el logo compacto (la secuencia de la referencia) o el logo con la barra. */
export type FinalApertura = 'compacto' | 'barra'
export const FINAL: FinalApertura = 'compacto'

// ── Utilidades del prototipo ──
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const eo = (x: number) => {
  x = clamp(x)
  return Math.sin((x * Math.PI) / 2)
}
export const eio = (x: number) => {
  x = clamp(x)
  return x * x * x * (x * (x * 6 - 15) + 10)
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const bk = (x: number) => {
  x = clamp(x)
  const c2 = 0.9 * 1.525
  return x < 0.5 ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2 : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2
}

// ── Cajas de los paths ──
interface Caja {
  x: number
  y: number
  width: number
  height: number
}
function cajaDe(d: string): Caja {
  let x = 0
  let y = 0
  let x0 = 1e9
  let y0 = 1e9
  let x1 = -1e9
  let y1 = -1e9
  for (const m of d.matchAll(/([MLHVZ])([^MLHVZ]*)/g)) {
    const v = (m[2].match(/-?\d+\.?\d*/g) || []).map(Number)
    if (m[1] === 'M' || m[1] === 'L') {
      x = v[0]
      y = v[1]
    } else if (m[1] === 'H') x = v[0]
    else if (m[1] === 'V') y = v[0]
    else continue
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }
}
const ctr = (b: Caja) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })
const union = (bs: Caja[]): Caja => {
  let x0 = 1e9
  let y0 = 1e9
  let x1 = -1e9
  let y1 = -1e9
  bs.forEach((b) => {
    x0 = Math.min(x0, b.x)
    y0 = Math.min(y0, b.y)
    x1 = Math.max(x1, b.x + b.width)
    y1 = Math.max(y1, b.y + b.height)
  })
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }
}

// ── Constantes del prototipo ──
export const SA = 0.36
export const CX = 800
export const CY = 385
export const ESCENARIO = { ancho: 1600, alto: 900 }

const bA = DATA.fa.map(cajaDe)
const bB = DATA.fb.map(cajaDe)
const gaB = DATA.sa.map(cajaDe)
const gbB = DATA.sb.map(cajaDe)
export const uA = union(bA)
export const uB = union(bB)
const ucB = ctr(uB)

// Escala B para que las letras (sin la "o") midan igual que en A.
let r = 0
let n = 0
for (let i = 0; i < 7; i++) {
  if (i === 1) continue
  r += bA[i].height / bB[i].height
  n++
}
export const SB = (SA * r) / n

// Cada guía se asigna a la letra más cercana (en su capa).
const asignar = (gb: Caja[], bl: Caja[]) =>
  gb.map((b) => {
    const c = ctr(b)
    const ds = bl.map((l, i) => [(ctr(l).x - c.x) ** 2 + (ctr(l).y - c.y) ** 2, i] as const).sort((p, q) => p[0] - q[0])
    return Math.max(ds[0][1], ds[1][1])
  })
const asA = asignar(gaB, bA)
const asB = asignar(gbB, bB)

// Tiempos (s).
const TS = [0.6, 1.8, 2.7, 3.1, 3.5, 3.9, 4.3]
const T_LOGO = TS[6] + 1.5
const T_M1 = T_LOGO + 0.7
const T_M2 = T_M1 + 1.3
const T_HOLD = 1.0
const T_RET = 1.0
const T_END_LOGO = FINAL === 'barra' ? T_M2 : T_M2 + T_HOLD + T_RET

/** Cuándo empieza a dibujarse la grilla (un poco antes de terminar el logo). */
export const TG = T_END_LOGO - 0.2
/** Cuándo empiezan a aparecer los botones y cuánto tardan. */
export const T_BOTONES = TG + 1.4
export const D_BOTONES = 0.5
/** Duración de toda la secuencia (s). */
export const DURACION = TG + 1.4 + 0.9

/** Avance (0 a 1) de la arista número j de n de la grilla, que se dibuja desde el logo hacia afuera. */
export const avanceArista = (t: number, j: number, n: number) => eo(clamp((t - TG - (j / n) * 1.1) / 0.7))
/** Avance (0 a 1) de los botones. */
export const avanceBotones = (t: number) => eo(clamp((t - T_BOTONES) / D_BOTONES))

// ── Cámara y morph ──
const setC = (i: number) => ctr(union(bA.slice(0, i + 1)))
function camC(t: number) {
  let c = setC(0)
  for (let i = 1; i < 7; i++) {
    const k = eio((t - (TS[i] - 0.5)) / 1.9)
    const a = setC(i - 1)
    const b = setC(i)
    c = { x: c.x + (b.x - a.x) * k, y: c.y + (b.y - a.y) * k }
  }
  return c
}
/** 0 = logo compacto, 1 = logo con barra. */
function mval(t: number) {
  const up = bk((t - T_M1) / (T_M2 - T_M1))
  if (FINAL === 'barra') return up
  const T_R1 = T_M2 + T_HOLD
  const T_R2 = T_R1 + T_RET
  return up * (1 - bk((t - T_R1) / (T_R2 - T_R1)))
}

// Los 12 vértices de la "o" (6 de afuera y 6 del hueco) en el logo compacto y en el de la barra.
function polys(d: string) {
  const out: number[][][] = []
  let cur: number[][] | null = null
  let x = 0
  let y = 0
  for (const m of d.matchAll(/([MLHVZ])([^MLHVZ]*)/g)) {
    const c = m[1]
    const v = (m[2].match(/-?\d+\.?\d*/g) || []).map(Number)
    if (c === 'M') {
      cur = []
      out.push(cur)
      x = v[0]
      y = v[1]
      cur.push([x, y])
    } else if (c === 'L') {
      x = v[0]
      y = v[1]
      cur!.push([x, y])
    } else if (c === 'H') {
      x = v[0]
      cur!.push([x, y])
    } else if (c === 'V') {
      y = v[0]
      cur!.push([x, y])
    }
  }
  return out.map((p) => {
    const q = p.filter((pt, i) => i === 0 || Math.hypot(pt[0] - p[i - 1][0], pt[1] - p[i - 1][1]) > 0.5)
    const a = q[0]
    const b = q[q.length - 1]
    if (Math.abs(a[0] - b[0]) < 0.5 && Math.abs(a[1] - b[1]) < 0.5) q.pop()
    return q
  })
}
const OA = polys(DATA.fa[1])
const OB = polys(DATA.fb[1])
function oPath(camS: number, camTx: number, camTy: number, m: number) {
  let d = ''
  for (let s = 0; s < OA.length; s++) {
    const A = OA[s]
    const B = OB[s]
    for (let k = 0; k < A.length; k++) {
      const ax = camS * A[k][0] + camTx
      const ay = camS * A[k][1] + camTy
      const bx = SB * B[k][0] + (CX - SB * ucB.x)
      const by = SB * B[k][1] + (CY - SB * ucB.y)
      const x = lerp(ax, bx, m)
      const y = lerp(ay, by, m)
      d += (k ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)
    }
    d += 'Z'
  }
  return d
}

// ── Geometría del logo terminado (para ubicarlo en la pantalla y alinear la grilla) ──
// El hexágono punteado de la "c": centro y radio en las coordenadas de cada logo
// (sale de las cruces de sus vértices, en sa / sb).
const HEX_C = {
  compacto: { cx: 232.5, cy: 264, radio: 241.5 },
  barra: { cx: 238, cy: 616, radio: 242 },
}
/**
 * Cómo queda el logo terminado, en unidades de su SVG: tamaño de la caja y dónde
 * está el hexágono de la "c" respecto de la esquina de arriba a la izquierda de la
 * caja. `escala` es cuántos px del escenario mide una unidad del logo, relativa a SA.
 */
export function formaFinal(forma: FinalApertura) {
  const u = forma === 'barra' ? uB : uA
  const h = HEX_C[forma]
  return { ancho: u.width, alto: u.height, hex: { cx: h.cx - u.x, cy: h.cy - u.y, radio: h.radio }, escala: (forma === 'barra' ? SB : SA) / SA }
}

// ── Pintar un instante ──
export interface ElementosApertura {
  letras: SVGGElement[]
  contornos: SVGPathElement[]
  rellenos: SVGPathElement[]
  guiasA: SVGGElement
  guiasB: SVGGElement
  trazosA: SVGPathElement[]
  trazosB: SVGPathElement[]
}

/** Deja el logo como estaba en el instante t (s). Solo setAttribute: sin reflows. */
export function pintar(t: number, el: ElementosApertura) {
  const c = camC(t)
  const m = mval(t)
  const cm = ctr(uA)
  for (let i = 0; i < 7; i++) {
    const ts = TS[i] - 0
    const kO = clamp((t - ts - 0.15) / 0.85)
    const kF = clamp((t - ts - 0.9) / 0.8)
    const g = el.letras[i]
    const o = el.contornos[i]
    const f = el.rellenos[i]
    // Cámara y destino con la barra.
    const aC = SA
    const cI = ctr(bA[i])
    const cJ = ctr(bB[i])
    const cf = (SB * bB[i].height) / bA[i].height
    const fx = CX + SB * (cJ.x - ucB.x)
    const fy = CY + SB * (cJ.y - ucB.y)
    const txE = fx - cf * cI.x
    const tyE = fy - cf * cI.y
    const txC2 = CX - SA * (m > 0 ? cm.x : c.x)
    const tyC2 = CY - SA * (m > 0 ? cm.y : c.y)
    const a = lerp(aC, cf, m)
    const tx = lerp(txC2, txE, m)
    const ty = lerp(tyC2, tyE, m)
    if (i === 1) {
      g.setAttribute('transform', 'matrix(1 0 0 1 0 0)')
      const dd = oPath(SA, CX - SA * (m > 0 ? cm.x : c.x), CY - SA * (m > 0 ? cm.y : c.y), m)
      o.setAttribute('d', dd)
      f.setAttribute('d', dd)
      o.setAttribute('stroke-width', '7')
      o.setAttribute('stroke-dashoffset', String(1 - eio(kO)))
      o.setAttribute('opacity', String(kF > 0 ? 1 - kF : 1))
      f.setAttribute('opacity', String(t < ts ? 0 : eo(kF)))
      if (t < ts + 0.02) o.setAttribute('opacity', '0')
      continue
    }
    g.setAttribute('transform', `matrix(${a} 0 0 ${a} ${tx} ${ty})`)
    g.setAttribute('stroke-width', String(7 / a))
    o.setAttribute('stroke-width', String(7 / a))
    o.setAttribute('stroke-dashoffset', String(1 - eio(kO)))
    o.setAttribute('opacity', String(kF > 0 ? 1 - kF : 1))
    f.setAttribute('opacity', String(t < ts ? 0 : eo(kF)))
    if (t < ts + 0.02) o.setAttribute('opacity', '0')
  }
  // Guías (hexágonos punteados y cruces).
  const txA = CX - SA * (m > 0 ? cm.x : c.x)
  const tyA = CY - SA * (m > 0 ? cm.y : c.y)
  el.guiasA.setAttribute('transform', `matrix(${SA} 0 0 ${SA} ${txA} ${tyA})`)
  el.trazosA.forEach((p, j) => {
    const k = clamp((t - TS[asA[j]] + 0.05) / 0.7)
    p.setAttribute('opacity', String(eo(k) * (1 - clamp(m * 2.2))))
  })
  el.guiasB.setAttribute('transform', `matrix(${SB} 0 0 ${SB} ${CX - SB * ucB.x} ${CY - SB * ucB.y})`)
  el.trazosB.forEach((p, j) => {
    const k = clamp((t - TS[asB[j]] + 0.05) / 0.7)
    p.setAttribute('opacity', String(eo(k) * clamp(m * 2.2 - 0.6)))
  })
}

