import * as THREE from 'three'
import { ACRILICO, ACRILICO_VECINA, CHAPA, IMPRESION, TELAS, VISOR_PIEZAS } from '../config/piezas3d'

/**
 * MATERIALES DE LAS PIEZAS — aproximaciones en three.js.
 *
 * Cada grupo de cada pieza tiene SU material (no se comparten entre la
 * central y las vecinas). Los cambios del panel se aplican sobre ese
 * material, en vivo, sin volver a cargar el .glb.
 *
 * Los relieves (normal maps) se dibujan en un canvas chico, sin imágenes:
 *   fino     → granulado (chapa texturada, acrílico esmerilado)
 *   capas    → líneas horizontales finas (impresión 3D texturada)
 *   relieve  → manchas suaves (acrílico texturado)
 *   estrias  → líneas paralelas a lo largo (acrílico acanalado)
 */

const LADO = 256
let texturas = null

/** Ruido que se repite sin cortes (para que la textura empalme). */
function ruido(celdas, semilla) {
  let s = semilla
  const azar = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  const grilla = Array.from({ length: celdas * celdas }, azar)
  const en = (x, y) => grilla[((y + celdas) % celdas) * celdas + ((x + celdas) % celdas)]
  return (u, v) => {
    const x = u * celdas
    const y = v * celdas
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = x - x0
    const fy = y - y0
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const a = en(x0, y0) + (en(x0 + 1, y0) - en(x0, y0)) * sx
    const b = en(x0, y0 + 1) + (en(x0 + 1, y0 + 1) - en(x0, y0 + 1)) * sx
    return a + (b - a) * sy
  }
}

/** Una altura (0–1) por píxel → normal map. "veces": cuántas veces más se repite que la base. */
function normalDesde(altura, fuerza, veces = 1) {
  const lienzo = document.createElement('canvas')
  lienzo.width = lienzo.height = LADO
  const ctx = lienzo.getContext('2d')
  const img = ctx.createImageData(LADO, LADO)
  const h = new Float32Array(LADO * LADO)
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) h[y * LADO + x] = altura(x / LADO, y / LADO)
  const en = (x, y) => h[((y + LADO) % LADO) * LADO + ((x + LADO) % LADO)]
  for (let y = 0; y < LADO; y++)
    for (let x = 0; x < LADO; x++) {
      const dx = (en(x + 1, y) - en(x - 1, y)) * fuerza
      const dy = (en(x, y + 1) - en(x, y - 1)) * fuerza
      const l = Math.hypot(dx, dy, 1)
      const i = (y * LADO + x) * 4
      img.data[i] = ((-dx / l) * 0.5 + 0.5) * 255
      img.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255
      img.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255
      img.data[i + 3] = 255
    }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(lienzo)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.NoColorSpace
  t.anisotropy = 4
  const r = VISOR_PIEZAS.repeticionTextura * veces
  t.repeat.set(r, r)
  return t
}

function crearTexturas() {
  const grano = ruido(64, 7)
  const grano2 = ruido(128, 11)
  const manchas = ruido(8, 3)
  const temblor = ruido(16, 5)
  return {
    fino: normalDesde((u, v) => grano(u, v) * 0.6 + grano2(u, v) * 0.4, 3, 4),
    capas: normalDesde((u, v) => {
      const fase = v * 48 + temblor(u, v) * 0.6
      return Math.abs(Math.sin(fase * Math.PI)) * 0.8 + grano2(u, v) * 0.2
    }, 2.5, 5),
    relieve: normalDesde((u, v) => manchas(u, v) * 0.7 + grano(u, v) * 0.3, 6, 2),
    estrias: normalDesde((u, v) => {
      // Perfil redondeado de cada estría, paralelas al eje u (el largo).
      const f = (v * 40) % 1
      return Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2))
    }, 4, 2.5),
  }
}

export function texturasPiezas() {
  if (!texturas) texturas = crearTexturas()
  return texturas
}

export function liberarTexturas() {
  if (!texturas) return
  Object.values(texturas).forEach((t) => t.dispose())
  texturas = null
}

/**
 * Un material nuevo para un grupo de una pieza. La central usa el físico
 * (transmisión del acrílico, brillo de tela, barniz); las vecinas, el
 * estándar, que es más barato de dibujar.
 */
export function crearMaterial(central) {
  return central
    ? new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ side: THREE.DoubleSide })
}

/** Deja el material como si recién se creara (sin restos de otro aspecto). */
function limpiar(m) {
  m.metalness = 0
  m.roughness = 0.6
  m.transmission = 0
  m.thickness = 0
  m.opacity = 1
  m.transparent = false
  m.depthWrite = true
  m.sheen = 0
  m.clearcoat = 0
  m.clearcoatRoughness = 0.2
  m.normalMap = null
  m.normalScale.set(1, 1)
  m.emissive.setRGB(0, 0, 0)
  m.emissiveIntensity = 1
  m.ior = 1.5
}

const conRelieve = (m, textura, fuerza) => {
  m.normalMap = fuerza ? textura : null
  m.normalScale.set(fuerza ?? 1, fuerza ?? 1)
}

function chapa(m, { color, terminacion }, tx) {
  const t = CHAPA[terminacion] ?? CHAPA.semimate
  m.color.set(color)
  m.metalness = t.metalness
  m.roughness = t.roughness
  conRelieve(m, tx.fino, t.relieve)
}

/**
 * Aplica la personalización a un material.
 *   grupo  → 'barras' | 'nexos' | 'paneles' | 'telas' | 'unica' | 'luces' | 'acrilico' | 'fijo'
 *   estado → la personalización de toda la sección
 *   original → el color con el que vino (para los grupos que no se tocan)
 */
export function aplicarMaterial(m, grupo, estado, original, central = true) {
  const tx = texturasPiezas()
  limpiar(m)

  if (grupo === 'barras' || grupo === 'unica') {
    chapa(m, estado[grupo], tx)
  } else if (grupo === 'nexos') {
    const { color, terminacion } = estado.nexos
    const t = IMPRESION[terminacion] ?? IMPRESION.semimate
    m.color.set(color)
    m.roughness = t.roughness
    m.clearcoat = t.clearcoat ?? 0
    m.clearcoatRoughness = 0.35
    conRelieve(m, tx.capas, t.relieve)
  } else if (grupo === 'paneles') {
    const p = estado.paneles
    if (p.material === 'chapa') {
      chapa(m, p, tx)
    } else {
      const a = ACRILICO[p.material] ?? ACRILICO.acrilicoTransparente
      // En el acrílico el color es un tinte: se aclara para que siga pasando luz.
      m.color.set(p.color)
      m.transmission = a.transmission
      m.roughness = a.roughness
      m.thickness = a.thickness
      m.ior = 1.49
      const textura = p.material === 'acrilicoAcanalado' ? tx.estrias : p.material === 'acrilicoTexturado' ? tx.relieve : tx.fino
      conRelieve(m, textura, a.relieve ?? (p.material === 'acrilicoEsmerilado' ? 0.25 : undefined))
    }
  } else if (grupo === 'telas') {
    const { tipo, color } = estado.telas
    const t = TELAS[tipo] ?? TELAS.lona
    m.color.set(color)
    m.roughness = t.roughness
    if (t.opacity !== undefined && t.opacity < 1) {
      m.opacity = t.opacity
      m.transparent = true
      m.depthWrite = false
    }
    if (t.sheen) {
      m.sheen = t.sheen
      m.sheenRoughness = t.sheenRoughness ?? 0.5
      m.sheenColor?.set(color).lerp(new THREE.Color('#ffffff'), t.brilloClaro ?? 0.25)
    }
  } else if (grupo === 'luces') {
    // Las luces no se personalizan: blanco cálido que brilla un poco.
    m.color.set('#ffffff')
    m.emissive.set('#fff6e8')
    m.emissiveIntensity = 0.9
    m.roughness = 0.4
  } else if (grupo === 'acrilico') {
    // La vitrina de cf02: acrílico transparente fijo.
    m.color.set('#ffffff')
    m.transmission = 0.92
    m.roughness = 0.05
    m.thickness = 0.05
    m.ior = 1.49
  } else {
    // Bases, cables, papeles: como vienen, pasados a gris si traen color.
    const c = original ?? new THREE.Color('#888888')
    const saturado = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 0.06
    m.color.copy(saturado ? new THREE.Color(0.55, 0.55, 0.55) : c)
    m.roughness = 0.55
    m.metalness = 0.4
  }

  if (!central) vecina(m)

  // Solo se recompila el material si cambió algo que lo pide (no al cambiar
  // un color o una aspereza): así arrastrar el selector de color no traba.
  const clave = [!!m.normalMap, m.transmission > 0, m.transparent, m.sheen > 0, m.clearcoat > 0, m.emissiveIntensity > 0 && m.emissive.getHex() > 0].join()
  if (m.userData.clave !== clave) {
    m.userData.clave = clave
    m.needsUpdate = true
  }
}

/**
 * Las vecinas: sin relieve y el acrílico con transparencia simple en vez de
 * transmisión. Su material es el estándar, que no tiene transmisión, barniz
 * ni brillo de tela: esos valores tienen que quedar en 0 o el shader falla.
 */
function vecina(m) {
  m.normalMap = null
  m.clearcoat = 0
  m.sheen = 0
  if (m.transmission > 0) {
    m.opacity = ACRILICO_VECINA.opacidad
    m.transparent = true
    m.depthWrite = false
    m.metalness = 0
    m.transmission = 0
  }
}
