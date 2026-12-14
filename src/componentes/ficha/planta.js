import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { PLANTA } from '../../config/viewer'
import { esCapa, recortarSueltos } from '../resultado/visor/geometria'
import { tipoDeMaterial } from '../resultado/visor/materiales'

/**
 * La planta de una sala en vectores, para la ficha impresa. Es el mismo dibujo
 * que la vista "Planta" del visor: aristas vistas desde arriba, cortadas a
 * PLANTA.corte; las luces y proyecciones van enteras (en la ficha, en negro).
 *
 * Devuelve trazos SVG en metros (x, z del modelo):
 *   solidas, paneles, luces → atributos "d"
 */

const PASO = 0.02 // m: lo que quede más junto que esto es la misma línea
const r = (n) => Math.round(n / PASO) * PASO
const f = (n) => n.toFixed(2)

export async function cargarPlanta(modelUrl, medidas) {
  const gltf = await new GLTFLoader().loadAsync(modelUrl)
  const capas = { solidas: new Set(), paneles: new Set(), luces: new Set() }
  gltf.scene.updateMatrixWorld(true)

  gltf.scene.traverse((o) => {
    if (!o.isMesh || esCapa(o, medidas.capaSala)) return
    recortarSueltos(o, medidas.perimetro)
    if (!o.geometry.getAttribute('position').count) return
    const geometria = o.geometry.clone().applyMatrix4(o.matrixWorld)
    const tipo = tipoDeMaterial(o.material)
    const e = o.material.emissive
    const esLuz = tipo === 'luz' || (tipo === 'otro' && e && e.b > 0.3 && e.b > e.r)
    const cable = esCapa(o, medidas.cables) // va entero, punteado
    const capa = cable ? capas.paneles : esLuz ? capas.luces : tipo === 'tela' || tipo === 'vidrio' ? capas.paneles : capas.solidas

    const p = new THREE.EdgesGeometry(geometria, PLANTA.angulo).getAttribute('position')
    const a = new THREE.Vector3()
    const b = new THREE.Vector3()
    for (let i = 0; i < p.count; i += 2) {
      a.fromBufferAttribute(p, i)
      b.fromBufferAttribute(p, i + 1)
      if (!esLuz && !cable) {
        if (a.y > PLANTA.corte && b.y > PLANTA.corte) continue
        if (a.y > PLANTA.corte) a.lerp(b, (a.y - PLANTA.corte) / (a.y - b.y))
        if (b.y > PLANTA.corte) b.lerp(a, (b.y - PLANTA.corte) / (b.y - a.y))
      }
      const u = [r(a.x), r(a.z)]
      const v = [r(b.x), r(b.z)]
      if (u[0] === v[0] && u[1] === v[1]) continue // una arista vertical es un punto
      const [s, t] = u[0] < v[0] || (u[0] === v[0] && u[1] < v[1]) ? [u, v] : [v, u]
      capa.add(`M${f(s[0])} ${f(s[1])}L${f(t[0])} ${f(t[1])}`)
    }
  })

  return {
    solidas: [...capas.solidas].join(''),
    paneles: [...capas.paneles].join(''),
    luces: [...capas.luces].join(''),
  }
}
