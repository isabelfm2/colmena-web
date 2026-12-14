import * as THREE from 'three'
import { ESCENA } from '../../../config/viewer'
import { dentro } from '../../../lib/poligono'

/** Si la malla es de esa capa de Rhino (el nombre del nodo termina en ella). */
export const esCapa = (malla, capa) => Boolean(capa) && Boolean(malla.userData.name?.endsWith(capa))

/**
 * Parte la capa de la sala en piso, muros y el resto (tabiques sueltos). Los muros
 * del contorno quedan mirando hacia adentro: así, desde arriba, los de adelante no
 * tapan la exhibición.
 */
export function partirSala(malla, contorno) {
  const g = malla.geometry.index ? malla.geometry.toNonIndexed() : malla.geometry
  const p = g.getAttribute('position')
  const partes = { piso: [], muros: [], resto: [] }
  const [a, b, c, n, medio] = Array.from({ length: 5 }, () => new THREE.Vector3())
  for (let i = 0; i < p.count; i += 3) {
    ;[a, b, c].forEach((v, k) => v.fromBufferAttribute(p, i + k).applyMatrix4(malla.matrixWorld))
    n.subVectors(b, a).cross(medio.subVectors(c, a)).normalize()
    medio.copy(a).add(b).add(c).divideScalar(3)
    let tri = [a, b, c]
    let parte = 'resto'
    if (Math.max(a.y, b.y, c.y) < 0.05) parte = 'piso'
    else {
      const adelante = dentro(contorno, medio.x + n.x * 0.1, medio.z + n.z * 0.1, 0)
      const atras = dentro(contorno, medio.x - n.x * 0.1, medio.z - n.z * 0.1, 0)
      if (adelante !== atras) {
        parte = 'muros'
        if (atras) tri = [a, c, b]
      }
    }
    for (const v of tri) partes[parte].push(v.x, v.y, v.z)
  }
  return Object.fromEntries(
    Object.entries(partes).map(([nombre, vertices]) => {
      const nueva = new THREE.BufferGeometry()
      nueva.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
      nueva.computeVertexNormals()
      return [nombre, nueva]
    }),
  )
}

/** Deja solo los triángulos que caen dentro de la sala (saca las piezas sueltas). */
export function recortarSueltos(malla, contorno) {
  const g = malla.geometry.index ? malla.geometry.toNonIndexed() : malla.geometry
  const p = g.getAttribute('position')
  const v = new THREE.Vector3()
  const salida = []
  for (let i = 0; i < p.count; i += 3) {
    let x = 0
    let z = 0
    for (let k = 0; k < 3; k++) {
      v.fromBufferAttribute(p, i + k).applyMatrix4(malla.matrixWorld)
      x += v.x / 3
      z += v.z / 3
    }
    if (dentro(contorno, x, z, ESCENA.margenSueltos)) for (let k = 0; k < 3; k++) salida.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k))
  }
  // Siempre con normales propias: los .glb livianos no las traen, y sin ellas
  // la oclusión ambiental pinta todo de negro.
  malla.geometry = new THREE.BufferGeometry()
  malla.geometry.setAttribute('position', new THREE.Float32BufferAttribute(salida, 3))
  malla.geometry.computeVertexNormals()
}
