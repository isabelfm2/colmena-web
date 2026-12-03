import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  Html,
  MapControls,
  OrthographicCamera,
  PerspectiveCamera,
  PointerLockControls,
  useGLTF,
} from '@react-three/drei'
import * as THREE from 'three'
import CargandoSala from '../CargandoSala'
import Piezas from './Piezas'
import Zonas from './Zonas'
import { COLORES_VISOR, ESCENA, PLANTA, RECORRIDO, medidasDelModelo } from '../../../config/viewer'
import { resolverColor } from '../../../lib/memoria'

/**
 * El visor 3D de la sala (se carga solo cuando el bloque entra en pantalla).
 *
 *   modelUrl    → ruta del .glb
 *   layout      → el layout de generateExperience (la misma fuente que la planta SVG)
 *   modo        → 'recorrido' (primera persona) | 'planta' (cámara cenital ortográfica)
 *   alCapturar  → se llama con true/false cuando el mouse queda capturado o se suelta
 *
 * Sistema de coordenadas: el centro del interior de la sala está en (0,0),
 * el piso en y = 0; x es el ancho y z el largo. Son las mismas que usa el
 * layout, así que las piezas caen donde dice el layout.
 */

/** El modelo de la sala, centrado en el origen y con los materiales preparados. */
function ModeloSala({ modelUrl, modo, alto }) {
  const gltf = useGLTF(modelUrl)
  const medidas = medidasDelModelo(modelUrl)

  const { raiz, techos, posicion, escala } = useMemo(() => {
    const raiz = gltf.scene.clone(true)
    // Materiales: caras dobles (las paredes se ven desde adentro) y,
    // si vienen en negro, un color neutro que sí tome luz.
    const neutro = new THREE.MeshStandardMaterial({
      color: resolverColor(ESCENA.colorSuperficies),
      roughness: 0.95,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    raiz.updateMatrixWorld(true)
    const techos = []
    const caja = new THREE.Box3()
    raiz.traverse((o) => {
      if (!o.isMesh) return
      const c = o.material?.color
      const oscuro = !c || (c.r + c.g + c.b) / 3 < ESCENA.umbralNegro
      if (oscuro) {
        o.material = neutro
      } else {
        o.material = o.material.clone()
        o.material.side = THREE.DoubleSide
      }
      // Los techos (mallas planas arriba de todo) se esconden en la planta.
      caja.setFromObject(o)
      if (caja.min.y >= (medidas ? medidas.alto / medidas.escala : alto) - 0.1) techos.push(o)
    })
    // Sin medidas conocidas: se centra con la caja de todo el modelo.
    const todo = new THREE.Box3().setFromObject(raiz)
    const centro = todo.getCenter(new THREE.Vector3())
    const e = medidas ? medidas.escala : 1
    return {
      raiz,
      techos,
      escala: e,
      posicion: medidas ? [-medidas.centroX, 0, -medidas.centroZ] : [-centro.x * e, -todo.min.y * e, -centro.z * e],
    }
  }, [gltf, medidas, alto])

  useEffect(() => {
    techos.forEach((m) => {
      m.visible = modo !== 'planta'
    })
  }, [techos, modo])

  return <primitive object={raiz} position={posicion} scale={escala} />
}

/** Primera persona: WASD / flechas, Shift para correr, límites del interior. */
function Recorrido({ layout, alCapturar }) {
  const gl = useThree((s) => s.gl)
  const controles = useRef(null)
  const teclas = useRef({})
  const capturado = useRef(false)
  // Vectores de trabajo reutilizados en cada frame.
  const vectores = useRef({ dir: new THREE.Vector3(), lado: new THREE.Vector3() })

  const limX = layout.ancho / 2 - RECORRIDO.margenParedes
  const limZ = layout.fondo / 2 - RECORRIDO.margenParedes

  // Click en el visor: captura el mouse.
  useEffect(() => {
    const el = gl.domElement
    const alClick = () => {
      if (!capturado.current) controles.current?.lock()
    }
    el.addEventListener('click', alClick)
    return () => el.removeEventListener('click', alClick)
  }, [gl])

  useEffect(() => {
    const bajar = (e) => {
      teclas.current[e.code] = true
      // Con el mouse capturado, las flechas y el espacio no deben mover la página.
      if (capturado.current && /^(Arrow|Space)/.test(e.code)) e.preventDefault()
    }
    const subir = (e) => {
      teclas.current[e.code] = false
    }
    const limpiar = () => {
      teclas.current = {}
    }
    window.addEventListener('keydown', bajar)
    window.addEventListener('keyup', subir)
    window.addEventListener('blur', limpiar)
    return () => {
      window.removeEventListener('keydown', bajar)
      window.removeEventListener('keyup', subir)
      window.removeEventListener('blur', limpiar)
    }
  }, [])

  useFrame((estado, delta) => {
    // La cámara se toma del estado del frame (se mueve a mano, a propósito).
    const camera = estado.camera
    const t = teclas.current
    const adelante = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0)
    const costado = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0)
    if ((adelante || costado) && capturado.current) {
      const v = (t.ShiftLeft || t.ShiftRight ? RECORRIDO.velocidadRapida : RECORRIDO.velocidad) * Math.min(delta, 0.05)
      const { dir, lado } = vectores.current
      camera.getWorldDirection(dir)
      dir.y = 0
      dir.normalize()
      lado.set(-dir.z, 0, dir.x)
      camera.position.addScaledVector(dir, adelante * v).addScaledVector(lado, costado * v)
    }
    // Siempre a la altura de los ojos y dentro del rectángulo del interior.
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -limX, limX)
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -limZ, limZ)
    camera.position.y = RECORRIDO.alturaOjos
  })

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={RECORRIDO.campoVision}
        near={0.05}
        far={500}
        position={[0, RECORRIDO.alturaOjos, Math.max(0, layout.fondo / 2 - 2)]}
      />
      <PointerLockControls
        ref={controles}
        onLock={() => {
          capturado.current = true
          alCapturar?.(true)
        }}
        onUnlock={() => {
          capturado.current = false
          teclas.current = {}
          alCapturar?.(false)
        }}
      />
    </>
  )
}

/** Planta: cámara ortográfica desde arriba, con pan y zoom. El norte (−z) queda arriba. */
function Planta({ layout }) {
  const size = useThree((s) => s.size)
  const camara = useRef(null)
  const zoomInicial = Math.min(
    size.width / (layout.ancho * PLANTA.margen),
    size.height / (layout.fondo * PLANTA.margen),
  )

  useLayoutEffect(() => {
    if (!camara.current) return
    camara.current.up.set(0, 0, -1)
    camara.current.lookAt(0, 0, 0)
  }, [])

  return (
    <>
      <OrthographicCamera ref={camara} makeDefault position={[0, 80, 0]} zoom={zoomInicial} near={0.1} far={400} />
      <MapControls
        enableRotate={false}
        screenSpacePanning
        minZoom={PLANTA.zoomMinimo}
        maxZoom={PLANTA.zoomMaximo}
        target={[0, 0, 0]}
      />
    </>
  )
}

export default function VisorCanvas({ modelUrl, layout, modo, alCapturar }) {
  return (
    <Canvas
      dpr={[1, ESCENA.dprMaximo]}
      shadows={false}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = ESCENA.exposicion
      }}
      className="!absolute inset-0"
    >
      <color attach="background" args={[resolverColor(ESCENA.fondo)]} />
      <hemisphereLight args={[resolverColor(COLORES_VISOR.hemisferioCielo), resolverColor(COLORES_VISOR.hemisferioSuelo), ESCENA.luzHemisferica]} />
      <directionalLight position={[10, 20, 8]} intensity={ESCENA.luzDireccional} />

      <Suspense
        fallback={
          <Html center>
            <CargandoSala />
          </Html>
        }
      >
        <ModeloSala modelUrl={modelUrl} modo={modo} alto={layout.alto} />
        <Piezas layout={layout} />
        <Zonas layout={layout} />
      </Suspense>

      {modo === 'recorrido' ? (
        <Recorrido key="recorrido" layout={layout} alCapturar={alCapturar} />
      ) : (
        <Planta key="planta" layout={layout} />
      )}
    </Canvas>
  )
}
