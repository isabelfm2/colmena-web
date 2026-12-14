import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import EsperaVisor from './EsperaVisor'
import { VISOR_PIEZAS as V } from '../../config/piezas3d'
import { grupos as GRUPOS, piezas3d, piezas3dTextos as T } from '../../content/piezas3d'
import { armarPieza, soltarPieza, tomarPieza, vaciarPiezas } from '../../lib/armarPieza'
import { aplicarMaterial, crearMaterial, liberarTexturas } from '../../lib/materialesPiezas'
import { resolverColor } from '../../lib/memoria'

/**
 * EL VISOR 3D — una ruleta de tres piezas: la actual grande al centro y la
 * anterior y la siguiente más chicas, atrás y más claras (las aclara una
 * niebla del color del fondo). Se carga recién cuando la sección está cerca
 * de la pantalla (ver PiezasSeccion.jsx).
 *
 *   actual        → índice de la pieza del centro
 *   alIr          → se llama con -1 / +1 para pasar de pieza (arrastre o toque a los costados)
 *   visible       → false pausa el dibujo cuando la sección sale de pantalla
 *   conMovimiento → false: sin giro automático ni transiciones (prefers-reduced-motion)
 *   estado        → la personalización (colores, materiales, terminaciones)
 *   alComponer    → se llama con (id, { composicion, tiene }) cuando carga una pieza
 *
 * Arrastrar en el centro gira la pieza; arrastrar o tocar a los costados pasa
 * a la vecina; un deslizamiento rápido en cualquier lado también pasa.
 * En celular el dedo vertical sigue scrolleando la página (touch-action: pan-y).
 *
 * Rendimiento:
 *  - Se dibuja solo cuando algo cambia (frameloop "demand"): arrastre, inercia,
 *    transición, cambio de material, carga o tamaño. Quieta, no gasta nada.
 *  - Cada pieza se junta en una malla por grupo (lib/armarPieza.js): cf17,
 *    con más de 600 partes, son 4 dibujos.
 *  - Solo la central usa material físico (transmisión del acrílico, relieves);
 *    las vecinas, estándar y sin relieve.
 *  - Solo la central gira y responde al arrastre. Sin giro automático (perilla
 *    giroAutomatico en src/config/piezas3d.ts).
 */

const N = piezas3d.length
const MITAD = Math.floor(N / 2)
/** Distancia circular de i a actual: −11 … 11. */
const distancia = (i, actual) => ((i - actual + N + MITAD) % N) - MITAD
const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
const PREFIJOS = Object.fromEntries(Object.entries(GRUPOS).map(([k, g]) => [k, g.parte]))

const pedidas = new Set()

// Meshopt se decodifica en workers (fuera del hilo principal): así cargar
// cf08, cf09 o cf17 no traba el scroll. Se usa el decoder de three.
const conDecoder = (loader) => loader.setMeshoptDecoder(MeshoptDecoder)
// (No es un hook de React aunque se llame "useWorkers".)
const workersMeshopt = (n) => MeshoptDecoder['useWorkers'](n)

/** Cuánto ocupa cada cosa: se recalcula con el tamaño del visor. */
function medidas(ancho, alto) {
  const aspecto = ancho / Math.max(1, alto)
  const medioV = THREE.MathUtils.degToRad(V.campoVision / 2)
  const medioH = Math.atan(Math.tan(medioV) * aspecto)
  const d = (V.radio / Math.sin(Math.min(medioV, medioH))) * V.margen
  const fondo = V.ruleta.fondoVecinas * V.radio
  const anchoAtras = Math.tan(medioV) * aspecto * (d + fondo)
  const x = Math.max(V.radio * 1.6, anchoAtras * V.ruleta.anchoVecinas)
  // Niebla: empieza detrás de la central y aclara a las vecinas lo pedido.
  const cerca = d + V.radio * 1.05
  const hastaVecina = Math.hypot(d + fondo, x)
  const lejos = cerca + Math.max(0.5, hastaVecina - cerca) / V.ruleta.claridadVecinas
  return { d, fondo, x, cerca, lejos }
}

/** Cámara fija y niebla, según el tamaño del visor. */
function Camara() {
  const get = useThree((s) => s.get)
  const size = useThree((s) => s.size)

  useLayoutEffect(() => {
    const { camera, scene, invalidate } = get()
    const m = medidas(size.width, size.height)
    camera.fov = V.campoVision
    camera.near = 0.1
    camera.far = 200
    camera.position.set(0, Math.sin(V.altura) * m.d, Math.cos(V.altura) * m.d)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    if (scene.fog) {
      scene.fog.near = m.cerca
      scene.fog.far = m.lejos
    }
    invalidate()
  }, [get, size])
  return null
}

/** Fondo del color de la página, niebla igual, y reflejos de una sala neutra. */
function Ambiente() {
  const get = useThree((s) => s.get)
  useLayoutEffect(() => {
    const { gl, scene } = get()
    const fondo = new THREE.Color(resolverColor('var(--paper)'))
    scene.background = fondo
    scene.fog = new THREE.Fog(fondo, 10, 20)
    const pmrem = new THREE.PMREMGenerator(gl)
    const sala = new RoomEnvironment()
    const mapa = pmrem.fromScene(sala, 0.04).texture
    scene.environment = mapa
    scene.environmentIntensity = V.ambiente
    get().invalidate()
    return () => {
      scene.environment = null
      mapa.dispose()
      pmrem.dispose()
      sala.dispose?.()
    }
  }, [get])
  return null
}

function PiezaRuleta({ pieza, offset, desde, arrastre, estado, conMovimiento, alComponer, alListo }) {
  const gltf = useGLTF(pieza.archivo, false, false, conDecoder)
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const armada = useMemo(() => armarPieza(pieza.archivo, gltf, PREFIJOS), [pieza.archivo, gltf])
  const central = offset === 0

  // Materiales propios de esta pieza (no se comparten con las vecinas). Se
  // rehacen al pasar de vecina a central: la central usa el material físico.
  const materiales = useMemo(() => armada.grupos.map(() => crearMaterial(central)), [armada, central])
  useEffect(() => () => materiales.forEach((m) => m.dispose()), [materiales])

  useEffect(() => {
    tomarPieza(armada)
    alListo(pieza.id)
    invalidate()
    return () => soltarPieza(pieza.archivo)
  }, [armada, pieza.archivo, pieza.id, alListo, invalidate])

  // La personalización se aplica en vivo sobre los materiales, y se pide un cuadro.
  useLayoutEffect(() => {
    armada.grupos.forEach((g, i) => aplicarMaterial(materiales[i], g.grupo, estado, g.colorOriginal, central))
    invalidate()
  }, [armada, materiales, estado, central, invalidate])

  useEffect(() => {
    if (!central) return
    alComponer(pieza.id, { composicion: armada.composicion, tiene: armada.tiene })
    if (armada.raros.length) console.info(`${pieza.id}: partes que no se personalizan →`, armada.raros.join(', '))
  }, [central, armada, alComponer, pieza.id])

  // ── Movimiento: lugar en la ruleta y giro (todo en refs, sin re-render) ──
  const exterior = useRef(null)
  const giro = useRef(null)
  const anim = useRef(null)
  const anterior = useRef(null)

  useLayoutEffect(() => {
    const ahora = performance.now()
    const a = anim.current
    if (!a) {
      // Primera vez: entra desde afuera (si corresponde) y, si es la central, girada.
      const inicio = desde ?? offset
      const giroInicial = V.anguloReposo + (offset === 0 && desde !== undefined && conMovimiento ? V.ruleta.giroEntrada * Math.sign(desde) : 0)
      anim.current = {
        pos: inicio,
        desde: inicio,
        hacia: offset,
        t0: ahora,
        giro: giroInicial,
        giroDesde: giroInicial,
        giroHacia: V.anguloReposo,
        inclinacion: 0,
        velocidad: 0,
        visto: arrastre.current,
      }
    } else if (anterior.current !== offset) {
      // Cambió su lugar: empieza un tramo nuevo desde donde está.
      a.desde = a.pos
      a.hacia = offset
      a.t0 = ahora
      a.velocidad = 0
      if (offset === 0) {
        // La que entra llega girada y se acomoda.
        a.giroDesde = V.anguloReposo + (conMovimiento ? V.ruleta.giroEntrada * Math.sign(anterior.current) : 0)
        a.giroHacia = V.anguloReposo
      } else {
        // La que se va vuelve a su ángulo por el camino corto.
        a.giroDesde = a.giro
        a.giroHacia = V.anguloReposo + Math.round((a.giro - V.anguloReposo) / (Math.PI * 2)) * Math.PI * 2
      }
      a.giro = a.giroDesde
    }
    anterior.current = offset
    invalidate()
  }, [offset, desde, conMovimiento, arrastre, invalidate])

  const m = medidas(size.width, size.height)
  const escalaBase = armada.esfera.radius > 0 ? V.radio / armada.esfera.radius : 1
  const centro = armada.esfera.center

  useFrame((_, deltaReal) => {
    const a = anim.current
    const o = exterior.current
    if (!a || !o) return
    // Con render bajo demanda, el primer cuadro después de una pausa trae un
    // delta enorme: se limita.
    const delta = Math.min(deltaReal, 0.05)
    const ahora = performance.now()
    const kPos = conMovimiento ? Math.min(1, (ahora - a.t0) / V.ruleta.duracion) : 1
    const kGiro = conMovimiento ? Math.min(1, (ahora - a.t0) / V.ruleta.duracionGiro) : 1
    a.pos = a.desde + (a.hacia - a.desde) * suave(kPos)

    // El arrastre se lee como diferencia con lo último que vio esta pieza.
    const total = arrastre.current
    const dx = total.x - a.visto.x
    const dy = total.y - a.visto.y
    a.visto = total

    if (kGiro < 1) {
      a.giro = a.giroDesde + (a.giroHacia - a.giroDesde) * suave(kGiro)
    } else if (a.hacia === 0) {
      if (total.activo) {
        // Arrastrando: gira con el dedo y guarda la velocidad para la inercia.
        const paso = dx * V.sensibilidad
        a.giro += paso
        a.velocidad = a.velocidad * 0.5 + (paso / Math.max(delta, 1 / 120)) * 0.5
        a.inclinacion = THREE.MathUtils.clamp(a.inclinacion + dy * V.sensibilidad * 0.6, -0.6, 0.6)
      } else if (Math.abs(a.velocidad) > 0.02) {
        // Soltada: sigue por inercia hasta frenar.
        a.giro += a.velocidad * delta
        a.velocidad *= Math.exp(-V.frenado * delta)
      } else {
        a.velocidad = 0
        if (V.giroAutomatico && conMovimiento) a.giro += V.velocidadGiro * delta
      }
    } else {
      a.giro = a.giroHacia
    }
    if (!(a.hacia === 0 && total.activo)) {
      a.inclinacion *= Math.exp(-6 * delta)
      if (Math.abs(a.inclinacion) < 0.001) a.inclinacion = 0
    }

    const lejos = Math.min(1, Math.abs(a.pos))
    o.position.set(a.pos * m.x, 0, -m.fondo * lejos)
    o.scale.setScalar(escalaBase * (1 - (1 - V.ruleta.escalaVecinas) * lejos))
    giro.current.rotation.set(a.inclinacion, a.giro, 0)

    // ¿Hace falta otro cuadro? Solo mientras algo se mueve.
    const sigue =
      kPos < 1 ||
      kGiro < 1 ||
      a.velocidad !== 0 ||
      a.inclinacion !== 0 ||
      (a.hacia === 0 && V.giroAutomatico && conMovimiento)
    if (sigue) invalidate()
  })

  return (
    <group ref={exterior}>
      <group ref={giro}>
        <group position={[-centro.x, -centro.y, -centro.z]}>
          {armada.grupos.map((g, i) => (
            <mesh key={g.clave} geometry={g.geometria} material={materiales[i]} />
          ))}
        </group>
      </group>
    </group>
  )
}

/** Si un .glb falla, se avisa (en el texto de arriba del visor) y el resto sigue andando. */
class ErrorPieza extends Component {
  state = { fallo: false }
  static getDerivedStateFromError() {
    return { fallo: true }
  }
  componentDidCatch(error) {
    console.warn(`No se pudo cargar ${this.props.pieza.archivo}`, error)
    this.props.alFallar(this.props.pieza.id)
  }
  render() {
    return this.state.fallo ? null : this.props.children
  }
}

export default function VisorPieza({ actual, alIr, visible, conMovimiento, estado, alComponer }) {
  // El arrastre acumulado: cada pieza lee cuánto cambió desde la última vez.
  const arrastre = useRef({ activo: false, x: 0, y: 0 })
  const gesto = useRef(null)
  // Para pedir un cuadro desde fuera del Canvas (al arrastrar o volver a pantalla).
  const invalidar = useRef(() => {})
  useEffect(() => {
    if (visible) invalidar.current()
  }, [visible])
  const [listas, setListas] = useState(() => new Set())
  const [fallidas, setFallidas] = useState(() => new Set())
  const alListo = useMemo(() => (id) => setListas((s) => (s.has(id) ? s : new Set(s).add(id))), [])
  const alFallar = useMemo(() => (id) => setFallidas((s) => new Set(s).add(id)), [])

  // Qué piezas se dibujan: la actual, sus dos vecinas y, un ratito, la que se va.
  const [inicial] = useState(actual)
  const [saliendo, setSaliendo] = useState([])
  const [ultimo, setUltimo] = useState(actual)
  if (ultimo !== actual) {
    // Se calcula al renderizar (no en un efecto) para que la que se va no parpadee.
    const viejas = [-1, 0, 1].map((d) => (ultimo + d + N) % N).filter((i) => Math.abs(distancia(i, actual)) > 1)
    setUltimo(actual)
    if (conMovimiento && viejas.length) setSaliendo((s) => [...s.filter((i) => !viejas.includes(i)), ...viejas])
  }
  useEffect(() => {
    if (!saliendo.length) return
    const t = setTimeout(() => setSaliendo([]), V.ruleta.duracion + 60)
    return () => clearTimeout(t)
  }, [saliendo])

  const indices = [...new Set([(actual - 1 + N) % N, actual, (actual + 1) % N, ...saliendo])]
  const navego = actual !== inicial

  useEffect(() => {
    indices.forEach((i) => pedidas.add(piezas3d[i].archivo))
  })

  // Al montar se encienden los workers; al desmontar se libera todo:
  // workers, geometrías, texturas y la cache de .glb.
  useEffect(() => {
    workersMeshopt(V.workers)
    return () => {
      workersMeshopt(0)
      vaciarPiezas()
      liberarTexturas()
      pedidas.forEach((a) => useGLTF.clear(a))
      pedidas.clear()
    }
  }, [])

  // ── Gestos ──
  const alApoyar = (e) => {
    if (e.button !== undefined && e.button !== 0) return
    const r = e.currentTarget.getBoundingClientRect()
    const rel = (e.clientX - r.left) / r.width
    gesto.current = {
      x: e.clientX,
      y: e.clientY,
      ux: e.clientX,
      uy: e.clientY,
      t: performance.now(),
      zona: rel < V.costados ? -1 : rel > 1 - V.costados ? 1 : 0,
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const alMover = (e) => {
    const g = gesto.current
    if (!g) return
    if (g.zona === 0) {
      const a = arrastre.current
      arrastre.current = { activo: true, x: a.x + e.clientX - g.ux, y: a.y + e.clientY - g.uy }
      invalidar.current()
    }
    g.ux = e.clientX
    g.uy = e.clientY
  }
  const alSoltar = (e) => {
    const g = gesto.current
    gesto.current = null
    arrastre.current = { ...arrastre.current, activo: false }
    invalidar.current() // arranca la inercia
    if (!g || e.type === 'pointercancel') return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const rapido = performance.now() - g.t < V.rapido
    if (g.zona !== 0 && Math.abs(dx) < 6 && Math.abs(dy) < 6) alIr(g.zona)
    else if (horizontal && Math.abs(dx) > V.deslizar && (g.zona !== 0 || rapido)) alIr(dx < 0 ? 1 : -1)
  }

  const id = piezas3d[actual].id
  const aviso = fallidas.has(id) ? T.error : listas.has(id) ? null : T.cargando
  // El telón solo tapa la primera carga: después, al pasar de pieza, la ruleta sigue a la vista.
  const hayModelo = listas.size > 0 || fallidas.size > 0

  return (
    <div
      className="absolute inset-0 cursor-grab select-none active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={alApoyar}
      onPointerMove={alMover}
      onPointerUp={alSoltar}
      onPointerCancel={alSoltar}
      role="img"
      aria-label={`${T.visor} ${piezas3d[actual].nombre}`}
    >
      <Canvas
        dpr={[1, V.dprMaximo]}
        shadows={false}
        frameloop={visible ? 'demand' : 'never'}
        gl={{ antialias: V.antialias }}
        camera={{ fov: V.campoVision }}
        onCreated={({ gl, scene, camera, invalidate }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1
          if ('transmissionResolutionScale' in gl) gl.transmissionResolutionScale = V.resolucionTransmision
          invalidar.current = invalidate
          // Solo en desarrollo: para medir desde la consola (renderer.info).
          if (import.meta.env.DEV) window.__visorPiezas = { gl, scene, camera }
        }}
        style={{ touchAction: 'pan-y' }}
        className="!absolute inset-0"
      >
        <Ambiente />
        <Camara />
        <directionalLight position={[4, 6, 5]} intensity={V.luzDireccional} />

        {indices.map((i) => {
          const pieza = piezas3d[i]
          const offset = distancia(i, actual)
          // Las que aparecen después de navegar entran desde afuera.
          const desde = navego && offset !== 0 ? offset + Math.sign(offset) : undefined
          return (
            <ErrorPieza key={pieza.id} pieza={pieza} alFallar={alFallar}>
              <Suspense fallback={null}>
                <PiezaRuleta
                  pieza={pieza}
                  offset={offset}
                  desde={desde}
                  arrastre={arrastre}
                  estado={estado}
                  conMovimiento={conMovimiento}
                  alComponer={alComponer}
                  alListo={alListo}
                />
              </Suspense>
            </ErrorPieza>
          )
        })}
      </Canvas>

      <EsperaVisor texto={T.cargando} listo={hayModelo} />

      {hayModelo && aviso && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-nota text-gris" aria-live="polite">
          {aviso}
        </span>
      )}
    </div>
  )
}
