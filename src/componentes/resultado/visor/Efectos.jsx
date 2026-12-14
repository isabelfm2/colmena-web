import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { VignetteShader } from 'three/examples/jsm/shaders/VignetteShader.js'
import { ESCENA } from '../../../config/viewer'

/**
 * La imagen final: oclusión ambiental, brillo de las luces (bloom), tone mapping
 * y viñeta, con antialiasing por MSAA. Si la compu no da abasto, apaga solo la
 * oclusión y el bloom. En la planta (ortográfica) dibuja el plano (plano.js).
 */
export default function Efectos({ dibujo, alEscala }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)
  const escala = useRef(0)
  const medicion = useRef({ cuadros: 0, segundos: 0, liviano: false })

  const efectos = useMemo(() => {
    if (!camera.isPerspectiveCamera) return null
    const destino = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType })
    const composer = new EffectComposer(gl, destino)
    composer.addPass(new RenderPass(scene, camera))
    const gtao = new GTAOPass(scene, camera, 1, 1)
    gtao.updateGtaoMaterial({ radius: ESCENA.oclusion.radio, distanceExponent: 1.5, thickness: 1, samples: 12 })
    gtao.blendIntensity = ESCENA.oclusion.intensidad
    gtao.enabled = ESCENA.oclusion.activa
    composer.addPass(gtao)
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), ESCENA.bloom.fuerza, ESCENA.bloom.radio, ESCENA.bloom.umbral)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
    const vineta = new ShaderPass(VignetteShader)
    vineta.uniforms.offset.value = ESCENA.vineta
    composer.addPass(vineta)
    return { composer, gtao, bloom, destino }
  }, [gl, scene, camera])

  useEffect(
    () => () => {
      efectos?.gtao.dispose()
      efectos?.bloom.dispose()
      efectos?.composer.dispose()
      efectos?.destino.dispose()
    },
    [efectos],
  )

  useEffect(() => {
    if (!efectos) return
    efectos.composer.setPixelRatio(dpr)
    efectos.composer.setSize(size.width, size.height)
  }, [efectos, size, dpr])

  useFrame((estado, delta) => {
    // Planta: se dibuja el plano (sin efectos, sombras ni tone mapping) en vez de la escena.
    if (!efectos) {
      if (dibujo && camera.zoom !== escala.current) {
        escala.current = camera.zoom
        alEscala?.(camera.zoom)
      }
      return gl.render(dibujo ?? scene, camera)
    }
    escala.current = 0
    // Los cuadros por segundo solo se pueden medir mientras se dibuja sin parar
    // (recorrido y transiciones). Las pausas largas no cuentan.
    const m = medicion.current
    if (!m.liviano && estado.frameloop === 'always' && delta < 0.25) {
      m.cuadros += 1
      m.segundos += delta
      if (m.segundos >= 2) {
        m.liviano = m.cuadros / m.segundos < ESCENA.cuadrosMinimos
        m.cuadros = 0
        m.segundos = 0
      }
    }
    if (m.liviano) {
      efectos.gtao.enabled = false
      efectos.bloom.enabled = false
    }
    efectos.composer.render()
  }, 1)
  return null
}
