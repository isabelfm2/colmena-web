import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ESCENA } from '../../../config/viewer'

/** El fondo en degradé y una niebla suave del mismo gris para lo lejano. */
export default function Fondo({ layout, modo }) {
  const get = useThree((s) => s.get)

  useEffect(() => {
    const { scene, invalidate } = get()
    const lienzo = document.createElement('canvas')
    lienzo.width = 2
    lienzo.height = 256
    const ctx = lienzo.getContext('2d')
    const degrade = ctx.createLinearGradient(0, 0, 0, 256)
    degrade.addColorStop(0, ESCENA.fondo.arriba)
    degrade.addColorStop(1, ESCENA.fondo.abajo)
    ctx.fillStyle = degrade
    ctx.fillRect(0, 0, 2, 256)
    const textura = new THREE.CanvasTexture(lienzo)
    textura.colorSpace = THREE.SRGBColorSpace
    scene.background = textura
    invalidate()
    return () => {
      scene.background = null
      textura.dispose()
    }
  }, [get])

  useEffect(() => {
    const { scene, invalidate } = get()
    const radio = Math.hypot(layout.ancho, layout.fondo) / 2
    // En la planta la cámara está muy alta: la niebla se manda lejos.
    const lejos = modo === 'planta' ? 1000 : 1
    scene.fog = new THREE.Fog(ESCENA.fondo.abajo, radio * ESCENA.niebla[0] * lejos, radio * ESCENA.niebla[1] * lejos)
    invalidate()
    return () => (scene.fog = null)
  }, [get, layout, modo])

  return null
}
