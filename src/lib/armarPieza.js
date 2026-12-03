import * as THREE from 'three'
import { tildes } from '../content/piezas3d'

/**
 * ARMAR UNA PIEZA a partir del .glb ya cargado.
 *
 * Los .glb traen una malla por parte (cf17 tiene más de 600). Para dibujarlas
 * rápido se juntan en UNA malla por grupo, así cada pieza son 3 a 6 dibujos
 * en vez de cientos, y cada grupo tiene un solo material para personalizar.
 *
 * El grupo de cada malla es el nombre de su nodo padre: "Nexos", "Barras",
 * "Paneles", "Telas", "Luces"… Si la pieza es una sola malla (cf21–cf23),
 * es el grupo "unica" (toda chapa).
 *
 * Como los .glb no traen coordenadas de textura, se calculan acá (proyección
 * por caras): en paneles, acrílico y telas el eje "u" va a lo largo de cada
 * malla (así las estrías del acanalado siguen la dirección larga); en el
 * resto, "v" sigue la vertical (así las capas de la impresión 3D quedan
 * horizontales).
 */

const PERSONALIZABLES = ['nexos', 'barras', 'paneles', 'telas', 'luces', 'acrilico']
const ORDEN = ['unica', 'nexos', 'barras', 'paneles', 'acrilico', 'telas', 'luces']
const A_LO_LARGO = new Set(['paneles', 'acrilico', 'telas'])

const normalizar = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/** "N03 Esquina 3 vias.001" → "N03 Esquina 3 vías" */
const nombreParte = (s) =>
  (s || 'Parte')
    .replace(/\.\d{3}$/, '')
    .split(' ')
    .map((p) => tildes[p] ?? p)
    .join(' ')

const nombreOriginal = (gltf, objeto) => {
  const i = gltf.parser?.associations?.get(objeto)?.nodes
  return (i !== undefined && gltf.parser.json.nodes[i]?.name) || objeto.name
}

/** Cache por archivo: se arma una vez y lo comparten las piezas de la ruleta. */
const armadas = new Map()

export function armarPieza(archivo, gltf, prefijos) {
  const ya = armadas.get(archivo)
  if (ya && ya.gltf === gltf) return ya

  const escena = gltf.scene
  escena.updateMatrixWorld(true)
  const mallas = []
  escena.traverse((o) => {
    if (o.isMesh) mallas.push(o)
  })
  const unica = mallas.length === 1

  // Agrupar: por nodo padre (y, en los grupos fijos, también por material).
  const porGrupo = new Map()
  const conteo = new Map()
  const raros = new Set()
  for (const m of mallas) {
    const padre = normalizar(m.parent ? nombreOriginal(gltf, m.parent) : '')
    let grupo = unica ? 'unica' : PERSONALIZABLES.includes(padre) ? padre : 'fijo'
    if (grupo === 'fijo') raros.add(m.parent?.name || '(sin grupo)')
    const material = Array.isArray(m.material) ? m.material[0] : m.material
    const clave = grupo === 'fijo' ? `fijo:${padre}:${material?.uuid}` : grupo
    if (!porGrupo.has(clave)) porGrupo.set(clave, { grupo, mallas: [], colorOriginal: material?.color?.clone() })
    porGrupo.get(clave).mallas.push(m)

    // El listado de partes: "Nexo N03 Esquina 3 vías × 4". Se usa el nombre
    // original del .glb (three cambia espacios por "_" y agrega sufijos).
    const prefijo = prefijos[grupo] ?? ''
    const nombre = prefijo + nombreParte(nombreOriginal(gltf, m))
    const k = `${ORDEN.indexOf(grupo) < 0 ? 9 : ORDEN.indexOf(grupo)}|${nombre}`
    conteo.set(k, (conteo.get(k) ?? 0) + 1)
  }

  const grupos = [...porGrupo.entries()].map(([clave, g]) => ({
    clave,
    grupo: g.grupo,
    colorOriginal: g.colorOriginal,
    geometria: juntar(g.mallas, A_LO_LARGO.has(g.grupo)),
  }))

  const caja = new THREE.Box3()
  grupos.forEach((g) => {
    g.geometria.computeBoundingBox()
    caja.union(g.geometria.boundingBox)
  })
  const esfera = caja.getBoundingSphere(new THREE.Sphere())

  const composicion = [...conteo.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true }))
    .map(([k, n]) => ({ nombre: k.split('|')[1], cantidad: n }))

  const armada = {
    gltf,
    grupos,
    esfera,
    composicion,
    tiene: new Set(grupos.map((g) => g.grupo)),
    raros: [...raros],
    usos: 0,
  }
  armadas.set(archivo, armada)
  return armada
}

/** Una pieza que se deja de mostrar libera la memoria de la placa de video. */
export function soltarPieza(archivo) {
  const a = armadas.get(archivo)
  if (!a) return
  a.usos = Math.max(0, a.usos - 1)
  if (a.usos === 0) a.grupos.forEach((g) => g.geometria.dispose())
}

export function tomarPieza(armada) {
  armada.usos += 1
}

/** Al desmontar el visor: se borra todo lo armado. */
export function vaciarPiezas() {
  armadas.forEach((a) => a.grupos.forEach((g) => g.geometria.dispose()))
  armadas.clear()
}

/** Junta varias mallas en una geometría (posición, normal, uv e índices). */
function juntar(mallas, aLoLargo) {
  let vertices = 0
  let indices = 0
  for (const m of mallas) {
    const g = m.geometry
    vertices += g.attributes.position.count
    indices += g.index ? g.index.count : g.attributes.position.count
  }
  const pos = new Float32Array(vertices * 3)
  const nor = new Float32Array(vertices * 3)
  const uv = new Float32Array(vertices * 2)
  const idx = new Uint32Array(indices)

  const matrizNormal = new THREE.Matrix3()
  const cajaMalla = new THREE.Box3()
  const medida = new THREE.Vector3()
  const c = new Float64Array(3) // la posición del vértice, para elegir ejes sin crear arrays
  const largo = new Float64Array(3)
  let base = 0
  let i0 = 0

  // El bucle va sin crear objetos por vértice: cf08 y cf09 tienen cientos de miles.
  for (const m of mallas) {
    const g = m.geometry
    const P = g.attributes.position
    const N = g.attributes.normal
    const e = m.matrixWorld.elements
    const q = matrizNormal.getNormalMatrix(m.matrixWorld).elements
    cajaMalla.setFromObject(m).getSize(medida)
    largo[0] = medida.x
    largo[1] = medida.y
    largo[2] = medida.z

    for (let v = 0; v < P.count; v++) {
      const x = P.getX(v)
      const y = P.getY(v)
      const z = P.getZ(v)
      const px = e[0] * x + e[4] * y + e[8] * z + e[12]
      const py = e[1] * x + e[5] * y + e[9] * z + e[13]
      const pz = e[2] * x + e[6] * y + e[10] * z + e[14]
      let nx = 0
      let ny = 1
      let nz = 0
      if (N) {
        const a = N.getX(v)
        const b = N.getY(v)
        const d = N.getZ(v)
        nx = q[0] * a + q[3] * b + q[6] * d
        ny = q[1] * a + q[4] * b + q[7] * d
        nz = q[2] * a + q[5] * b + q[8] * d
        const l = Math.hypot(nx, ny, nz) || 1
        nx /= l
        ny /= l
        nz /= l
      }
      const i = (base + v) * 3
      pos[i] = px
      pos[i + 1] = py
      pos[i + 2] = pz
      nor[i] = nx
      nor[i + 1] = ny
      nor[i + 2] = nz

      // Proyección por caras: el eje dominante de la normal decide el plano.
      const ax = Math.abs(nx)
      const ay = Math.abs(ny)
      const az = Math.abs(nz)
      let a = 0
      let b = 1
      if (ax >= ay && ax >= az) {
        a = 2
        b = 1
      } else if (ay >= az) {
        a = 0
        b = 2
      }
      if (aLoLargo && largo[b] > largo[a]) {
        const t = a
        a = b
        b = t
      }
      c[0] = px
      c[1] = py
      c[2] = pz
      uv[(base + v) * 2] = c[a]
      uv[(base + v) * 2 + 1] = c[b]
    }

    if (g.index) {
      for (let k = 0; k < g.index.count; k++) idx[i0 + k] = g.index.getX(k) + base
      i0 += g.index.count
    } else {
      for (let k = 0; k < P.count; k++) idx[i0 + k] = k + base
      i0 += P.count
    }
    base += P.count
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.setIndex(new THREE.BufferAttribute(idx, 1))
  return geo
}
