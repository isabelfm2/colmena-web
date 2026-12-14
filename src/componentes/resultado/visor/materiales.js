import * as THREE from 'three'
import { MATERIALES } from '../../../config/viewer'

/**
 * Los materiales del .glb con mejor respuesta a la luz. El color y la opacidad
 * son los del archivo: acá solo se ajusta cómo reflejan, según de qué son.
 * Los .glb no traen nombres de material, así que se reconocen por sus valores.
 */
export function tipoDeMaterial(m) {
  const e = m.emissive
  if (e && e.r > 0.5 && e.r > e.b * 2) return 'luz'
  if (m.metalness >= 0.5) return 'metal'
  if (m.transparent && m.opacity < 0.5) return 'vidrio'
  if (m.transparent && m.roughness >= 0.9) return 'tela'
  return 'otro'
}

export function mejorar(original, entorno) {
  const tipo = tipoDeMaterial(original)

  if (tipo === 'vidrio') {
    return new THREE.MeshPhysicalMaterial({
      color: original.color,
      opacity: original.opacity,
      transparent: true,
      depthWrite: false,
      side: original.side,
      metalness: 0,
      envMap: entorno,
      ...MATERIALES.vidrio,
    })
  }

  const m = original.clone()
  if (tipo === 'metal') Object.assign(m, MATERIALES.metal, { envMap: entorno })
  if (tipo === 'tela') {
    m.roughness = MATERIALES.tela.roughness
    // Un poco de luz propia imita la que atraviesa la tela.
    m.emissive = m.color.clone()
    m.emissiveIntensity = MATERIALES.tela.translucidez
  }
  if (tipo === 'luz') m.emissiveIntensity = MATERIALES.luz.emissiveIntensity
  return m
}
