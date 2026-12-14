import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MapControls, OrbitControls, OrthographicCamera } from '@react-three/drei'
import * as THREE from 'three'
import { AEREA, PLANTA, RECORRIDO } from '../../../config/viewer'
import { dentro } from '../../../lib/poligono'
import { zoomDePlanta } from './plano'

/**
 * Las tres vistas: aérea (OrbitControls), recorrido (primera persona) y planta.
 * La aérea y el recorrido usan la misma cámara, así el paso de una a otra es
 * una transición y no un salto.
 */

/** Dónde se para la cámara para ver toda la sala desde arriba. */
function poseAerea(layout, aspecto, foco) {
  const e = THREE.MathUtils.degToRad(AEREA.elevacion)
  const g = THREE.MathUtils.degToRad(AEREA.giro)
  const direccion = new THREE.Vector3(Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e))
  // La exhibición; hasta que carga, toda la sala.
  const caja = foco ?? new THREE.Box3(new THREE.Vector3(-layout.ancho / 2, 0, -layout.fondo / 2), new THREE.Vector3(layout.ancho / 2, layout.alto, layout.fondo / 2))
  const objetivo = caja.getCenter(new THREE.Vector3()).setY(0)
  const prueba = new THREE.PerspectiveCamera(AEREA.campoVision, aspecto, 0.1, 1000)
  const esquinas = []
  for (const x of [caja.min.x, caja.max.x]) for (const y of [0, caja.max.y]) for (const z of [caja.min.z, caja.max.z]) esquinas.push(new THREE.Vector3(x, y, z))
  const entra = (q) => {
    const n = q.clone().project(prueba)
    return Math.abs(n.x) * AEREA.margen < 1 && Math.abs(n.y) * AEREA.margen < 1
  }
  let distancia = 5
  for (;;) {
    prueba.position.copy(direccion).multiplyScalar(distancia).add(objetivo)
    prueba.lookAt(objetivo)
    prueba.updateMatrixWorld()
    if (distancia > 400 || esquinas.every(entra)) break
    distancia *= 1.03
  }
  return { posicion: prueba.position.clone(), giro: prueba.quaternion.clone(), fov: AEREA.campoVision, objetivo, distancia }
}

function poseEntrada(layout) {
  const x = layout.entrada.x - layout.centro.x
  const z = layout.entrada.z - layout.centro.z
  const mirarX = layout.entrada.mirarX - layout.centro.x
  const mirarZ = layout.entrada.mirarZ - layout.centro.z
  const posicion = new THREE.Vector3(x, RECORRIDO.alturaOjos, z)
  const m = new THREE.Matrix4().lookAt(posicion, new THREE.Vector3(mirarX, RECORRIDO.alturaOjos, mirarZ), new THREE.Vector3(0, 1, 0))
  return { posicion, giro: new THREE.Quaternion().setFromRotationMatrix(m), fov: RECORRIDO.campoVision }
}

function aplicar(camera, pose) {
  camera.position.copy(pose.posicion)
  camera.quaternion.copy(pose.giro)
  camera.fov = pose.fov
  camera.near = 0.05
  camera.far = 1000
  camera.updateProjectionMatrix()
}

/** WASD / flechas, Shift para correr, mirar con el mouse (capturado o arrastrando). */
function Caminar({ layout, alSalir, marcador }) {
  const get = useThree((s) => s.get)
  const teclas = useRef({})
  const vectores = useRef({ dir: new THREE.Vector3(), lado: new THREE.Vector3(), angulo: new THREE.Euler(0, 0, 0, 'YXZ') })

  useEffect(() => {
    const { gl, camera } = get()
    const lienzo = gl.domElement
    let arrastrando = false
    let estabaCapturado = document.pointerLockElement === lienzo
    const mirar = (dx, dy) => {
      const { angulo } = vectores.current
      angulo.setFromQuaternion(camera.quaternion)
      angulo.y -= dx * RECORRIDO.sensibilidad
      angulo.x = THREE.MathUtils.clamp(angulo.x - dy * RECORRIDO.sensibilidad, -1.3, 1.3)
      camera.quaternion.setFromEuler(angulo)
    }
    const bajar = (e) => {
      if (e.code === 'Escape') return alSalir()
      teclas.current[e.code] = true
      if (/^(Arrow|Space)/.test(e.code)) e.preventDefault()
    }
    const subir = (e) => (teclas.current[e.code] = false)
    const limpiar = () => (teclas.current = {})
    const presionar = () => {
      arrastrando = true
      // El click captura el mouse; donde no se puede (celular), alcanza con arrastrar.
      if (document.pointerLockElement !== lienzo && window.matchMedia('(pointer: fine)').matches) lienzo.requestPointerLock?.()?.catch?.(() => {})
    }
    const soltar = () => (arrastrando = false)
    const mover = (e) => {
      if (document.pointerLockElement === lienzo || arrastrando) mirar(e.movementX, e.movementY)
    }
    // Con el mouse capturado, Esc lo suelta sin avisar como tecla: eso también es salir.
    const cambioCaptura = () => {
      const capturado = document.pointerLockElement === lienzo
      if (estabaCapturado && !capturado) alSalir()
      estabaCapturado = capturado
    }
    window.addEventListener('keydown', bajar)
    window.addEventListener('keyup', subir)
    window.addEventListener('blur', limpiar)
    lienzo.addEventListener('pointerdown', presionar)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointermove', mover)
    document.addEventListener('pointerlockchange', cambioCaptura)
    return () => {
      window.removeEventListener('keydown', bajar)
      window.removeEventListener('keyup', subir)
      window.removeEventListener('blur', limpiar)
      lienzo.removeEventListener('pointerdown', presionar)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointermove', mover)
      document.removeEventListener('pointerlockchange', cambioCaptura)
    }
  }, [get, alSalir])

  useFrame((estado, delta) => {
    const camera = estado.camera
    const t = teclas.current
    const { dir, lado, angulo } = vectores.current
    const limX = layout.ancho / 2 - RECORRIDO.margenParedes
    const limZ = layout.fondo / 2 - RECORRIDO.margenParedes
    const adelante = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0)
    const costado = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0)
    if (adelante || costado) {
      const { x: antesX, z: antesZ } = camera.position
      const v = (t.ShiftLeft || t.ShiftRight ? RECORRIDO.velocidadRapida : RECORRIDO.velocidad) * Math.min(delta, 0.05)
      camera.getWorldDirection(dir)
      dir.y = 0
      dir.normalize()
      lado.set(-dir.z, 0, dir.x)
      camera.position.addScaledVector(dir, adelante * v).addScaledVector(lado, costado * v)
      // No se atraviesan las paredes.
      if (!dentro(layout.perimetro, camera.position.x + layout.centro.x, camera.position.z + layout.centro.z)) camera.position.set(antesX, camera.position.y, antesZ)
    }
    camera.position.set(THREE.MathUtils.clamp(camera.position.x, -limX, limX), RECORRIDO.alturaOjos, THREE.MathUtils.clamp(camera.position.z, -limZ, limZ))
    if (marcador?.current) {
      angulo.setFromQuaternion(camera.quaternion)
      const s = marcador.current.style
      s.left = `${(camera.position.x / layout.ancho + 0.5) * 100}%`
      s.top = `${(camera.position.z / layout.fondo + 0.5) * 100}%`
      s.transform = `translate(-50%, -50%) rotate(${-angulo.y}rad)`
    }
  })
  return null
}

/** Planta: cámara ortográfica desde arriba, con pan y zoom. El norte (−z) queda arriba. */
function Planta({ layout }) {
  const size = useThree((s) => s.size)
  const camara = useRef(null)
  const zoom = zoomDePlanta(layout, size.width, size.height)
  useLayoutEffect(() => {
    camara.current?.up.set(0, 0, -1)
    camara.current?.lookAt(0, 0, 0)
  }, [])
  return (
    <>
      <OrthographicCamera ref={camara} makeDefault position={[0, 80, 0]} zoom={zoom} near={0.1} far={400} />
      <MapControls enableRotate={false} screenSpacePanning minZoom={PLANTA.zoomMinimo} maxZoom={PLANTA.zoomMaximo} target={[0, 0, 0]} />
    </>
  )
}

export default function Camaras({ layout, foco, modo, alAnimar, alSalir, marcador }) {
  const get = useThree((s) => s.get)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const [quieta, setQuieta] = useState(true) // false mientras dura una transición
  const [distancia, setDistancia] = useState(100)
  const [objetivo, setObjetivo] = useState(() => new THREE.Vector3())
  const viaje = useRef(null)
  const anterior = useRef('aerea')
  const controles = useRef(null)
  const tocada = useRef(false)
  const aspecto = size.width / size.height

  // La vista aérea de entrada; se reacomoda con el tamaño mientras nadie la haya movido.
  useLayoutEffect(() => {
    const { camera: c, invalidate } = get()
    const pose = poseAerea(layout, aspecto, foco)
    setDistancia(pose.distancia)
    setObjetivo(pose.objetivo)
    if (anterior.current !== 'aerea' || tocada.current || !c.isPerspectiveCamera) return
    aplicar(c, pose)
    controles.current?.target.copy(pose.objetivo)
    controles.current?.update()
    invalidate()
  }, [aspecto, layout, foco, get, quieta])

  // Cambio de vista: entre aérea y recorrido se viaja; desde o hacia la planta, no.
  useLayoutEffect(() => {
    const antes = anterior.current
    // Al salir de la planta la cámara en perspectiva todavía no volvió: se espera.
    if (modo !== 'planta' && !camera.isPerspectiveCamera) return
    anterior.current = modo
    if (antes === modo || modo === 'planta') return
    const destino = modo === 'recorrido' ? poseEntrada(layout) : poseAerea(layout, aspecto, foco)
    if (modo === 'aerea') tocada.current = false
    if (antes === 'planta') {
      aplicar(camera, destino)
      return
    }
    viaje.current = { desde: { posicion: camera.position.clone(), giro: camera.quaternion.clone(), fov: camera.fov }, destino, desde_ms: performance.now() }
    setQuieta(false)
    alAnimar(true)
  }, [modo, camera, layout, foco, aspecto, alAnimar])

  useFrame((estado) => {
    const v = viaje.current
    if (!v) return
    const t = Math.min(1, (performance.now() - v.desde_ms) / (AEREA.transicion * 1000))
    const k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
    aplicar(estado.camera, {
      posicion: v.desde.posicion.clone().lerp(v.destino.posicion, k),
      giro: v.desde.giro.clone().slerp(v.destino.giro, k),
      fov: THREE.MathUtils.lerp(v.desde.fov, v.destino.fov, k),
    })
    if (t === 1) {
      viaje.current = null
      setQuieta(true)
      alAnimar(false)
    }
  })

  // La aérea no se va de la sala al desplazarse ni baja del piso.
  const limitar = () => {
    const t = controles.current.target
    t.set(THREE.MathUtils.clamp(t.x, -layout.ancho / 2, layout.ancho / 2), THREE.MathUtils.clamp(t.y, 0, 2), THREE.MathUtils.clamp(t.z, -layout.fondo / 2, layout.fondo / 2))
  }

  if (modo === 'planta') return <Planta layout={layout} />
  if (modo === 'recorrido') return quieta ? <Caminar layout={layout} alSalir={alSalir} marcador={marcador} /> : null
  return quieta && camera.isPerspectiveCamera ? (
    <OrbitControls
      ref={controles}
      makeDefault
      target={objetivo}
      enableDamping={false}
      onStart={() => (tocada.current = true)}
      onChange={limitar}
      minDistance={AEREA.distanciaMinima}
      maxDistance={distancia * 1.4}
      maxPolarAngle={THREE.MathUtils.degToRad(AEREA.inclinacionMaxima)}
    />
  ) : null
}
