// ─────────────────────────────────────────────────────────────
//  CONSTRUCCIÓN — hexágonos que crecen hacia el cursor
//
//  Lógica pura (sin React ni DOM): recibe el tamaño, el puntero y los
//  colores, y dibuja en un contexto 2D que le pasan.
//
//  Cómo funciona (es la animación original, con tres cambios: más reactiva,
//  trazos variados y color de marca)
//   1. Al empezar hay un hexágono grande y nacen unos pocos más, colgados de
//      vértices de otros. Después casi no crece nada por su cuenta.
//   2. Cuando el cursor (o el dedo) se mueve, nacen hexágonos hacia él, colgados
//      del vértice más cercano; si el cursor está en una zona vacía, nace una
//      construcción nueva ahí. Aparecen con un destello, y a los 16 s se deshacen.
//   3. Cada hexágono tiene su estilo (fijo, sale de su número de orden): trazo
//      sólido o punteado, negro o naranja de la marca, y con o sin crucecitas
//      en los vértices. El estilo NO se anima.
//   4. Los hexágonos cercanos al cursor se marcan un poco más.
//
//  CÓMO CAMBIARLO: todo lo que se ajusta está en CONFIG, acá abajo.
//  El naranja es el token --marca (src/styles/tokens.css).
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  // ── Geometría ──
  /** Tamaños de hexágono, como múltiplos de la unidad U, y su frecuencia relativa. */
  tamanos: [0.5, 0.8, 1.2, 1.8, 2.8],
  pesos: [3, 4, 3, 2, 1],
  /** La unidad U (px): una fracción del lado menor del área, con un mínimo. */
  unidadMinima: 34,
  unidadDivisor: 17,
  /** Tope de hexágonos: área / (U² × este número), entre mínimo y máximo. */
  topeDensidad: 26,
  topeMinimo: 22,
  topeMaximo: 44,

  // ── Lo que crece solo (poco) ──
  auto: {
    /** Cuántos nacen al empezar (además del primero), y cada cuántos segundos. */
    inicial: 6,
    intervaloInicial: 0.5,
    /** Después: fracción del tope que puede haber crecido solo, y cada cuántos segundos nace uno. */
    proporcion: 0.3,
    intervalo: 3,
    /** Velocidad a la que se dibuja cada arista (px por segundo). */
    velocidadTrazo: 260,
  },

  // ── Lo que nace por el cursor (lo importante) ──
  usuario: {
    /** Cuánto se tiene que mover el cursor (px) para que nazca otro, y cada cuántos segundos como mucho. */
    minMovimiento: 8,
    intervalo: 0.05,
    /** Cuántos pueden estar dibujándose a la vez. */
    simultaneos: 8,
    /** Hasta qué distancia (en U) se cuelga de un vértice; más lejos nace una construcción nueva. */
    alcance: 7,
    /** Velocidad del trazo (px por segundo): más rápido que lo automático, para que siga al cursor. */
    velocidadTrazo: 520,
    /** Segundos que dura antes de deshacerse. */
    vida: 16,
    /** Segundos que dura el destello de cuando nace. */
    destello: 1.6,
    /** Probabilidad de que al terminar de dibujarse le salga un hilo punteado con cruz. */
    probHilo: 0.4,
  },

  // ── Dibujo ──
  /** Grosor del trazo (px). Fino: arriba va texto. */
  grosor: 1,
  grosorDpr1: 1,
  /** Estilos de trazo y su frecuencia (suman 100). Los guiones son [raya, hueco] en px. Ninguno se anima. */
  estilos: [
    { nombre: 'solido', porcentaje: 50, guion: [] as number[], redondo: false },
    { nombre: 'punteadoLargo', porcentaje: 25, guion: [8, 5], redondo: false },
    { nombre: 'punteadoFino', porcentaje: 25, guion: [0.1, 5], redondo: true },
  ],
  /** De cada 100 hexágonos, cuántos van en el naranja de la marca (el resto, en negro). */
  porcentajeMarca: 35,
  /** De cada 100 hexágonos, cuántos llevan crucecitas en los vértices. */
  porcentajeCruz: 35,
  /** Largo de los brazos de las crucecitas (px). */
  brazoCruz: 4,
  /** Opacidad de reposo (negro y naranja) y cuánto suma el cursor cerca y el destello de nacimiento. */
  opacidad: { negro: 0.5, marca: 0.8, cursor: 0.4, destello: 0.45 },

  // ── Cursor cerca ──
  /** Radio de influencia (px) y cuánto se acerca el punto al cursor por cuadro a 60 fps (0 a 1). */
  radioInfluencia: 200,
  seguimiento: 0.2,
  /** Qué tan rápido sube la marca (más alto = más rápido) y cuánto tarda en apagarse (segundos). */
  subida: 14,
  decaimiento: 0.7,
  /** Línea punteada fina que une el cursor con el vértice más cercano. */
  guia: { opacidad: 0.35 },

  // ── Zona del texto: acá la opacidad no pasa de un tope, para que el texto se lea ──
  textZone: {
    /** Alto de la franja, como fracción del alto del área (0,30 = 30 %). */
    TEXT_ZONE_HEIGHT: 0.3,
    /** De qué borde cuenta la franja: 'arriba' o 'abajo'. */
    desde: 'arriba' as 'arriba' | 'abajo',
    /** Opacidad máxima dentro de la franja. */
    opacidadMaxima: 0.35,
  },
}

/** Una constante suelta, para quien la busque por nombre. */
export const TEXT_ZONE_HEIGHT = CONFIG.textZone.TEXT_ZONE_HEIGHT

/** Semilla de la geometría: la misma semilla da siempre la misma construcción inicial. */
const SEMILLA = 20261202

const D2R = Math.PI / 180
/** Direcciones de las aristas de un hexágono "pointy" (para los hilos). */
const TDIRS = [30, 90, 150, 210, 270, 330]

type Pt = [number, number]
interface Arista { a: Pt; b: Pt; ia: number; ib: number }
interface Hex {
  cx: number; cy: number; r: number; pts: Pt[]; edges: Arista[]
  /** Cuántas aristas lleva dibujadas (con decimales). */
  p: number
  /** Cuántas aristas tiene en total. */
  n: number
  built: boolean
  /** 1 = vivo, -1 = deshaciéndose. */
  state: 1 | -1
  born: number
  /** Si nació por el cursor (a esos les toca deshacerse). */
  user: boolean
  /** Si nació colgado de un vértice de otro hexágono. */
  colgado: boolean
  /** Índice de la arista por la que empieza. */
  j: number
  wantTend: boolean
  // ── Lo fijo de cada hexágono (sale de su número de orden) ──
  estilo: number
  marca: boolean
  cruz: boolean
  // ── Lo que cambia ──
  energia: number
}
interface Vert { x: number; y: number; hex: Hex; uses: number; ang: number }
interface Hilo { x: number; y: number; dx: number; dy: number; len: number; p: number; hex: Hex }

export interface Colores {
  /** Color de las líneas negras. */
  ink: string
  /** El naranja de la marca (--marca). */
  marca: string
}

export interface OpcionesConstruccion {
  /** Fuente de números al azar para la geometría. Sin ella se usa una semilla fija. */
  random?: () => number
  /** Dibuja el estado final sin animación (prefers-reduced-motion). */
  reducido?: boolean
}

// Hexágonos "pointy": las normales de sus lados están a 0°, 60° y 120°;
// el apotema vale r·cos30°. Sirve para los tests de superposición.
const AX: Pt[] = [0, 60, 120].map((a) => [Math.cos(a * D2R), Math.sin(a * D2R)] as Pt)
const AP = Math.cos(30 * D2R)

/** ¿Se superponen los interiores de dos hexágonos (SAT con 3 normales)? Tocarse por vértice o por lado se permite. */
function hexOverlap(cx: number, cy: number, r: number, h: { cx: number; cy: number; r: number }) {
  for (const [nx, ny] of AX) if (Math.abs((h.cx - cx) * nx + (h.cy - cy) * ny) >= AP * (r + h.r) - 0.6) return false
  return true
}

/** ¿El punto cae dentro del hexágono (con margen m hacia adentro)? */
function inHex(px: number, py: number, h: { cx: number; cy: number; r: number }, m: number) {
  for (const [nx, ny] of AX) if (Math.abs((px - h.cx) * nx + (py - h.cy) * ny) >= AP * h.r - m) return false
  return true
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const suave = (t: number) => {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/** Un azar con semilla: el mismo número da siempre la misma serie. */
function mulberry32(semilla: number) {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Construccion {
  W = 0
  H = 0
  U = 40
  MAX = 36
  colores: Colores = { ink: '#000000', marca: '#EB4B11' }
  /** El puntero en coordenadas del área de dibujo (mouse o dedo). */
  mouse = { x: -999, y: -999, inside: false, lx: -999, ly: -999 }
  /** Si se dibuja el hilo punteado entre el cursor y el vértice más cercano. */
  guiaActiva = true

  private hexes: Hex[] = []
  private verts: Vert[] = []
  private hilos: Hilo[] = []
  private now = 0
  private autoAcc = 0
  private userAcc = 0
  private contador = 0
  private foco = { x: 0, y: 0 }
  private rnd: () => number
  /** Si el azar es el de la semilla fija (se vuelve a sembrar al reiniciar) o uno que pasaron de afuera. */
  private sembrado: boolean
  private reducido: boolean

  constructor(opciones: OpcionesConstruccion = {}) {
    this.sembrado = !opciones.random
    this.rnd = opciones.random ?? mulberry32(SEMILLA)
    this.reducido = Boolean(opciones.reducido)
  }

  private azar(a: number, b: number) {
    return a + this.rnd() * (b - a)
  }

  /** Cantidad de hexágonos (para tests y para mostrar). */
  get cantidad() {
    return this.hexes.length
  }

  private pickSize() {
    const { tamanos, pesos } = CONFIG
    let t = this.rnd() * pesos.reduce((a, b) => a + b)
    let i = 0
    while (t > pesos[i]) {
      t -= pesos[i]
      i++
    }
    return tamanos[i] * this.U
  }

  private nearestSize(r: number) {
    return CONFIG.tamanos.map((s) => s * this.U).reduce((a, b) => (Math.abs(b - r) < Math.abs(a - r) ? b : a))
  }

  /** Tamaño del área: reinicia la construcción desde cero. */
  resize(W: number, H: number) {
    this.W = W
    this.H = H
    this.U = Math.max(CONFIG.unidadMinima, Math.min(W, H) / CONFIG.unidadDivisor)
    this.MAX = clamp(Math.round((W * H) / (this.U * this.U * CONFIG.topeDensidad)), CONFIG.topeMinimo, CONFIG.topeMaximo)
    this.reiniciar()
  }

  reiniciar() {
    this.hexes = []
    this.verts = []
    this.hilos = []
    this.now = 0
    this.autoAcc = 0
    this.userAcc = 0
    this.contador = 0
    if (this.sembrado) this.rnd = mulberry32(SEMILLA)
    this.foco = { x: this.W / 2, y: this.H / 2 }
    this.makeHex(this.W * 0.68, this.H * 0.42, 2.2 * this.U, Math.floor(this.rnd() * 6), null, false)
  }

  setColores(c: Colores) {
    this.colores = c
  }

  setMouse(x: number, y: number, dentro: boolean) {
    if (dentro && !this.mouse.inside) {
      // Cuando el puntero vuelve a entrar, el punto de influencia arranca ahí (no cruza todo el área).
      this.foco.x = x
      this.foco.y = y
      this.mouse.lx = x
      this.mouse.ly = y
    }
    this.mouse.x = x
    this.mouse.y = y
    this.mouse.inside = dentro
    if (dentro && this.mouse.lx < -900) {
      this.mouse.lx = x
      this.mouse.ly = y
    }
  }

  private coincident(e: Arista) {
    const mx = (e.a[0] + e.b[0]) / 2
    const my = (e.a[1] + e.b[1]) / 2
    for (const h of this.hexes) {
      if (Math.hypot(h.cx - mx, h.cy - my) > h.r + 2) continue
      for (const f of h.edges) {
        const d1 = Math.hypot(f.a[0] - e.a[0], f.a[1] - e.a[1]) + Math.hypot(f.b[0] - e.b[0], f.b[1] - e.b[1])
        const d2 = Math.hypot(f.a[0] - e.b[0], f.a[1] - e.b[1]) + Math.hypot(f.b[0] - e.a[0], f.b[1] - e.a[1])
        if (d1 < 3 || d2 < 3) return true
      }
    }
    return false
  }

  /** Los atributos fijos de un hexágono, a partir de su número de orden. */
  private atributos(indice: number) {
    const r = mulberry32(indice * 7919 + 104729)
    const a = r() * 100
    let acumulado = 0
    let estilo = 0
    for (let i = 0; i < CONFIG.estilos.length; i++) {
      acumulado += CONFIG.estilos[i].porcentaje
      if (a < acumulado) {
        estilo = i
        break
      }
    }
    const marca = r() * 100 < CONFIG.porcentajeMarca
    const cruz = r() * 100 < CONFIG.porcentajeCruz
    return { estilo, marca, cruz }
  }

  private makeHex(cx: number, cy: number, r: number, j: number, parentVert: Vert | null, user: boolean) {
    const pts: Pt[] = []
    for (let k = 0; k < 6; k++) {
      const a = (60 * k - 90) * D2R
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
    }
    let edges: Arista[] = []
    for (let i = 0; i < 6; i++) {
      const a = (j + i) % 6
      const b = (j + i + 1) % 6
      edges.push({ a: pts[a], b: pts[b], ia: a, ib: b })
    }
    // algunos hexágonos quedan abiertos, como en los paneles
    const omit = this.rnd() < (parentVert ? 0.3 : 0.4) ? (this.rnd() < 0.5 ? 1 : 2) : 0
    edges = edges.slice(0, 6 - omit).filter((e) => !this.coincident(e))
    if (!edges.length) return null
    const h: Hex = {
      cx, cy, r, pts, edges, p: 0, n: edges.length, built: false, state: 1, born: this.now, user,
      colgado: parentVert !== null, j, wantTend: false,
      ...this.atributos(this.contador++),
      energia: 0,
    }
    this.hexes.push(h)
    if (parentVert) parentVert.uses++
    return h
  }

  private addVerts(h: Hex) {
    const seen = new Set<number>()
    for (const e of h.edges) {
      for (const [pt, idx] of [[e.a, e.ia], [e.b, e.ib]] as [Pt, number][]) {
        if (seen.has(idx)) continue
        seen.add(idx)
        this.verts.push({ x: pt[0], y: pt[1], hex: h, uses: idx === h.j && h.colgado ? 1 : 0, ang: Math.atan2(pt[1] - h.cy, pt[0] - h.cx) })
      }
    }
  }

  /** ¿Algún hilo ya existente atraviesa el interior de un hexágono nuevo? */
  private hilosCruzan(cx: number, cy: number, r: number) {
    const caja = { cx, cy, r }
    for (const t of this.hilos) for (let s = 4; s <= t.len; s += 6) if (inHex(t.x + t.dx * s, t.y + t.dy * s, caja, 2)) return true
    return false
  }

  /** Intenta colgar un hexágono nuevo de un vértice, creciendo hacia "target" (radianes). */
  private attach(v: Vert, target: number, r: number, user: boolean) {
    const { W, H } = this
    const order: { j: number; cx: number; cy: number; da: number }[] = []
    for (let j = 0; j < 6; j++) {
      const aj = (60 * j - 90) * D2R
      const cx = v.x - r * Math.cos(aj)
      const cy = v.y - r * Math.sin(aj)
      let da = Math.atan2(cy - v.y, cx - v.x) - target
      da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)))
      order.push({ j, cx, cy, da })
    }
    order.sort((a, b) => a.da - b.da)
    for (const o of order) {
      if (o.cx < -r * 0.5 || o.cx > W + r * 0.5 || o.cy < -r * 0.5 || o.cy > H + r * 0.5) continue
      if (o.da > 100 * D2R) continue
      if (this.hexes.some((h) => hexOverlap(o.cx, o.cy, r, h))) continue
      if (this.hilosCruzan(o.cx, o.cy, r)) continue
      const h = this.makeHex(o.cx, o.cy, r, o.j, v, user)
      if (h) return h
    }
    return null
  }

  /** Un hilo punteado que sale de un vértice, hacia afuera, y termina en una crucecita. */
  private addHilo(h: Hex) {
    const idx = h.pts.map((_, k) => k).filter((k) => h.edges.some((e) => e.ia === k || e.ib === k))
    if (!idx.length) return
    for (let intento = 0; intento < 6; intento++) {
      const k = idx[Math.floor(this.rnd() * idx.length)]
      const vx = h.pts[k][0]
      const vy = h.pts[k][1]
      const out = Math.atan2(vy - h.cy, vx - h.cx) / D2R
      // solo direcciones que salen del hexágono (nunca hacia su interior)
      const cand = TDIRS.filter((d) => Math.abs(((d - out + 540) % 360) - 180) <= 60)
      if (!cand.length) continue
      const d = cand[Math.floor(this.rnd() * cand.length)]
      const dx = Math.cos(d * D2R)
      const dy = Math.sin(d * D2R)
      let len = this.azar(1.0, 3.4) * this.U
      // se corta antes de entrar en cualquier otro hexágono
      for (let s = 4; s <= len; s += 4) {
        const px = vx + dx * s
        const py = vy + dy * s
        if (this.hexes.some((o) => inHex(px, py, o, 2))) {
          len = s - 4
          break
        }
      }
      if (len < 0.8 * this.U) continue
      this.hilos.push({ x: vx, y: vy, dx, dy, len, p: 0, hex: h })
      return
    }
  }

  private retract(h: Hex) {
    h.state = -1
    this.verts = this.verts.filter((v) => v.hex !== h)
  }

  private spawnAuto() {
    const { W, H, U } = this
    const pool = this.verts.filter((v) => v.uses < 2 && v.hex.state === 1 && v.x > -U && v.x < W + U && v.y > -U && v.y < H + U)
    if (!pool.length) return false
    const v = pool[Math.floor(this.rnd() * pool.length)]
    const out = v.ang + this.azar(-0.7, 0.7)
    return Boolean(this.attach(v, out, this.pickSize(), false))
  }

  /** Nace un hexágono hacia el cursor. */
  private spawnUser() {
    const { mouse, U } = this
    const U_ = CONFIG.usuario
    if (Math.hypot(mouse.x - mouse.lx, mouse.y - mouse.ly) < U_.minMovimiento) return
    mouse.lx = mouse.x
    mouse.ly = mouse.y
    if (this.hexes.filter((h) => h.state === 1 && !h.built).length > U_.simultaneos) return
    let best: Vert | null = null
    let bd = 1e9
    for (const v of this.verts) {
      if (v.uses >= 3 || v.hex.state !== 1) continue
      const d = Math.hypot(v.x - mouse.x, v.y - mouse.y)
      if (d < bd) {
        bd = d
        best = v
      }
    }
    if (best && bd < U * U_.alcance) {
      const target = Math.atan2(mouse.y - best.y, mouse.x - best.x)
      let r = this.nearestSize(clamp(bd * 0.55, 0.5 * U, 2.2 * U))
      for (let t = 0; t < 3; t++) {
        const h = this.attach(best, target, r, true)
        if (h) {
          h.wantTend = this.rnd() < U_.probHilo
          return
        }
        r = this.nearestSize(r * 0.6)
      }
    } else {
      // zona vacía: nace una construcción nueva donde está el cursor
      const r = this.nearestSize(this.azar(0.5, 1.4) * U)
      if (this.hexes.some((h) => hexOverlap(mouse.x, mouse.y, r, h)) || this.hilosCruzan(mouse.x, mouse.y, r)) return
      const h = this.makeHex(mouse.x, mouse.y, r, Math.floor(this.rnd() * 6), null, true)
      if (h) h.wantTend = this.rnd() < 0.5
    }
  }

  /** Avanza la simulación "dt" segundos. */
  update(dt: number) {
    this.now += dt
    const { auto, usuario } = CONFIG
    const rapido = this.reducido

    // ── Se dibujan las aristas, se deshacen los viejos ──
    for (const h of this.hexes) {
      const velocidad = rapido ? 9999 : h.user ? usuario.velocidadTrazo : auto.velocidadTrazo
      if (h.state === 1 && !h.built) {
        h.p = Math.min(h.n, h.p + (dt * velocidad) / h.r)
        if (h.p >= h.n) {
          h.built = true
          this.addVerts(h)
          if (h.wantTend || (!h.user && this.rnd() < 0.35)) this.addHilo(h)
        }
      } else if (h.state === -1) {
        h.p -= (dt * (rapido ? 9999 : usuario.velocidadTrazo) * 1.5) / h.r
      }
      if (h.state === 1 && h.user && this.now - h.born > usuario.vida) this.retract(h)
    }
    for (const t of this.hilos) {
      if (t.hex.state === 1 && t.hex.built) t.p = Math.min(1, t.p + (dt * 220) / t.len)
      else if (t.hex.state === -1) t.p = Math.max(0, t.p - (dt * 440) / t.len)
    }
    this.hexes = this.hexes.filter((h) => h.state !== -1 || h.p > 0)
    this.hilos = this.hilos.filter((t) => this.hexes.includes(t.hex))

    // ── Tope: si hay demasiados, se deshace el más viejo (primero entre los del cursor) ──
    const vivos = this.hexes.filter((h) => h.state === 1)
    if (vivos.length > this.MAX) {
      const delCursor = vivos.filter((h) => h.user)
      const pool = delCursor.length ? delCursor : vivos
      const viejo = pool.sort((a, b) => a.born - b.born)[0]
      if (viejo) this.retract(viejo)
    }

    // ── Lo que crece solo: unos pocos al empezar y después casi nada ──
    this.autoAcc += dt
    const solos = vivos.filter((h) => !h.user)
    const limite = this.reducido ? Math.floor(this.MAX * 0.6) : Math.max(auto.inicial + 1, Math.floor(this.MAX * auto.proporcion))
    const cada = solos.length <= auto.inicial ? auto.intervaloInicial : auto.intervalo
    if (!this.reducido && this.autoAcc > cada && solos.length < limite && vivos.filter((h) => !h.built && !h.user).length < 2) {
      this.autoAcc = 0
      for (let i = 0; i < 4 && !this.spawnAuto(); i++);
    }
    if (this.reducido) {
      while (this.hexes.filter((h) => h.state === 1).length < limite) {
        const n = this.hexes.length
        this.spawnAuto()
        if (this.hexes.length === n) break
      }
      return
    }

    // ── Lo que nace por el cursor ──
    this.userAcc += dt
    if (this.mouse.inside && this.userAcc > usuario.intervalo) {
      this.userAcc = 0
      this.spawnUser()
    }

    // ── Cursor cerca: el punto de influencia lo sigue con lerp; la marca sube rápido y baja despacio ──
    const k = 1 - Math.pow(1 - CONFIG.seguimiento, dt * 60)
    if (this.mouse.inside) {
      this.foco.x += (this.mouse.x - this.foco.x) * k
      this.foco.y += (this.mouse.y - this.foco.y) * k
    }
    const baja = Math.exp(-dt / CONFIG.decaimiento)
    const sube = Math.min(1, dt * CONFIG.subida)
    for (const h of this.hexes) {
      let influencia = 0
      if (this.mouse.inside) {
        // La distancia se mide al borde aproximado: un hexágono grande reacciona aunque el cursor esté lejos de su centro.
        const d = Math.max(0, Math.hypot(h.cx - this.foco.x, h.cy - this.foco.y) - h.r * 0.6)
        influencia = 1 - suave(d / CONFIG.radioInfluencia)
      }
      h.energia = influencia > h.energia ? h.energia + (influencia - h.energia) * sube : h.energia * baja
      if (h.energia < 0.002) h.energia = 0
    }
  }

  /** Para prefers-reduced-motion: deja la construcción terminada, sin animar. */
  construirEstatico() {
    this.reducido = true
    for (let i = 0; i < 4; i++) this.update(0.05)
    for (const h of this.hexes) {
      h.p = h.n
      if (!h.built) {
        h.built = true
        this.addVerts(h)
      }
      h.energia = 0
    }
    for (const t of this.hilos) t.p = 1
  }

  private colorOf(h: Hex) {
    return h.marca ? this.colores.marca : this.colores.ink
  }

  /** Opacidad de un hexágono ahora: reposo + cursor cerca + destello de nacimiento, con tope en la zona del texto. */
  private alfaDe(h: Hex) {
    const o = CONFIG.opacidad
    const destello = h.user && !this.reducido ? clamp(1 - (this.now - h.born) / CONFIG.usuario.destello, 0, 1) : 0
    let alfa = (h.marca ? o.marca : o.negro) + o.cursor * h.energia + o.destello * destello
    const { TEXT_ZONE_HEIGHT: altoZona, desde, opacidadMaxima: topeZona } = CONFIG.textZone
    const enZona = desde === 'arriba' ? h.cy < this.H * altoZona : h.cy > this.H * (1 - altoZona)
    if (enZona) alfa = Math.min(alfa, topeZona)
    return clamp(alfa, 0, 1)
  }

  private cruz(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const s = CONFIG.brazoCruz
    ctx.moveTo(x - s, y)
    ctx.lineTo(x + s, y)
    ctx.moveTo(x, y - s)
    ctx.lineTo(x, y + s)
  }

  /** Dibuja el estado actual. El contexto ya tiene que estar escalado por el DPR. */
  draw(ctx: CanvasRenderingContext2D) {
    const { W, H } = this
    const dpr = ctx.getTransform().a || 1
    ctx.clearRect(0, 0, W, H)
    ctx.lineWidth = dpr <= 1.01 ? CONFIG.grosorDpr1 : CONFIG.grosor
    ctx.lineJoin = 'round'

    for (const h of this.hexes) {
      // Solo lo que se ve (con un hexágono de margen).
      if (h.cx + 2 * h.r < 0 || h.cx - 2 * h.r > W || h.cy + 2 * h.r < 0 || h.cy - 2 * h.r > H) continue
      const alfa = this.alfaDe(h)
      if (alfa <= 0.003) continue
      const estilo = CONFIG.estilos[h.estilo]
      ctx.strokeStyle = this.colorOf(h)
      ctx.globalAlpha = alfa

      // El contorno: las aristas que lleva dibujadas (a medias mientras se construye).
      ctx.lineCap = estilo.redondo ? 'round' : 'butt'
      ctx.setLineDash(estilo.guion)
      ctx.beginPath()
      for (let i = 0; i < h.edges.length; i++) {
        const f = clamp(h.p - i, 0, 1)
        if (f <= 0) break
        const e = h.edges[i]
        ctx.moveTo(e.a[0], e.a[1])
        ctx.lineTo(e.a[0] + (e.b[0] - e.a[0]) * f, e.a[1] + (e.b[1] - e.a[1]) * f)
      }
      ctx.stroke()

      // Crucecitas en los vértices (solo en algunos hexágonos), en trazo sólido.
      if (h.cruz) {
        ctx.setLineDash([])
        ctx.lineCap = 'butt'
        ctx.beginPath()
        for (let i = 0; i < h.edges.length; i++) {
          const f = clamp(h.p - i, 0, 1)
          if (f <= 0) break
          this.cruz(ctx, h.edges[i].a[0], h.edges[i].a[1])
          if (f >= 1) this.cruz(ctx, h.edges[i].b[0], h.edges[i].b[1])
        }
        ctx.stroke()
      }
    }

    // Los hilos punteados que salen de algunos hexágonos, con una cruz en la punta.
    for (const t of this.hilos) {
      const alfa = this.alfaDe(t.hex)
      if (alfa <= 0.003) continue
      ctx.strokeStyle = this.colorOf(t.hex)
      ctx.globalAlpha = alfa
      const L = t.len * t.p
      ctx.lineCap = 'round'
      ctx.setLineDash([0.1, 5])
      ctx.beginPath()
      ctx.moveTo(t.x, t.y)
      ctx.lineTo(t.x + t.dx * L, t.y + t.dy * L)
      ctx.stroke()
      if (t.p >= 1) {
        ctx.setLineDash([])
        ctx.lineCap = 'butt'
        ctx.beginPath()
        this.cruz(ctx, t.x + t.dx * t.len, t.y + t.dy * t.len)
        ctx.stroke()
      }
    }

    // La guía del cursor: un hilo punteado fino hasta el vértice más cercano.
    if (this.guiaActiva && this.mouse.inside && !this.reducido) {
      let best: Vert | null = null
      let bd = 1e9
      for (const v of this.verts) {
        if (v.hex.state !== 1) continue
        const d = Math.hypot(v.x - this.mouse.x, v.y - this.mouse.y)
        if (d < bd) {
          bd = d
          best = v
        }
      }
      if (best && bd < this.U * CONFIG.usuario.alcance && this.mouse.y > this.H * (CONFIG.textZone.desde === 'arriba' ? CONFIG.textZone.TEXT_ZONE_HEIGHT : 0)) {
        ctx.strokeStyle = this.colores.ink
        ctx.globalAlpha = CONFIG.guia.opacidad
        ctx.lineCap = 'round'
        ctx.setLineDash([0.1, 5])
        ctx.beginPath()
        ctx.moveTo(best.x, best.y)
        ctx.lineTo(this.mouse.x, this.mouse.y)
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
    ctx.setLineDash([])
    ctx.lineCap = 'butt'
  }
}
