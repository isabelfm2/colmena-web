import { useEffect, useMemo, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { ESCENA } from '../../../config/viewer'
import Efectos from './Efectos'
import { esCapa, partirSala, recortarSueltos } from './geometria'
import { mejorar, tipoDeMaterial } from './materiales'
import { armarPlano, zoomDePlanta } from './plano'

/**
 * La sala y cómo se ve: modelo, materiales, luces, sombras, entorno para los
 * reflejos. Las perillas están en config/viewer.ts (ESCENA y MATERIALES);
 * los efectos de imagen, en Efectos.jsx.
 */

/** Algunos puntos separados sobre las tiras de luz, para poner luces puntuales. */
function puntosDeLuz(malla, ya) {
  const p = malla.geometry.getAttribute('position')
  const nuevos = []
  const { cantidad, separacion } = ESCENA.puntuales
  for (let i = 0; i < p.count && ya.length + nuevos.length < cantidad; i += 3) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(malla.matrixWorld)
    if ([...ya, ...nuevos].every((q) => q.distanceTo(v) > separacion)) nuevos.push(v)
  }
  return nuevos
}

/** Cambia la capa de la sala del .glb por piso y muros con los colores del visor. */
function vestirSala(raiz, layout) {
  const capas = []
  raiz.traverse((o) => o.isMesh && esCapa(o, layout.capaSala) && capas.push(o))
  for (const capa of capas) {
    const { piso, muros, resto } = partirSala(capa, layout.perimetro)
    const poner = (geometria, color, roughness, side) => {
      const m = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({ color, roughness, side }))
      m.receiveShadow = true
      m.userData.arquitectura = true
      raiz.add(m)
      return m
    }
    poner(piso, ESCENA.sala.piso, ESCENA.sala.rugosidadPiso, THREE.DoubleSide).position.y = -0.005
    poner(muros, ESCENA.sala.paredes, ESCENA.sala.rugosidadParedes, THREE.FrontSide)
    poner(resto, ESCENA.sala.paredes, ESCENA.sala.rugosidadParedes, THREE.DoubleSide)
    capa.removeFromParent()
  }
}

/**
 * El modelo tal cual viene (con sus propios materiales), sin las piezas sueltas.
 * "foco" es la caja de la exhibición: ahí apunta la vista aérea.
 */
function prepararModelo(escenaGltf, layout, entorno) {
  const materiales = new Map()
  const luces = []
  const raiz = escenaGltf.clone(true)
  raiz.updateMatrixWorld(true)
  const foco = new THREE.Box3()
  vestirSala(raiz, layout)
  raiz.updateMatrixWorld(true)
  raiz.traverse((o) => {
    if (!o.isMesh || o.userData.arquitectura) return
    recortarSueltos(o, layout.perimetro)
    if (!o.geometry.getAttribute('position').count) return
    const tipo = tipoDeMaterial(o.material)
    if (tipo === 'luz') luces.push(...puntosDeLuz(o, luces))
    if (!materiales.has(o.material)) materiales.set(o.material, mejorar(o.material, entorno))
    o.material = materiales.get(o.material)
    o.castShadow = !o.material.transparent
    o.receiveShadow = !o.material.transparent
    o.geometry.computeBoundingBox()
    foco.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
  })
  const posicion = new THREE.Vector3(-layout.centro.x, 0, -layout.centro.z)
  foco.translate(posicion)
  return { raiz, posicion, foco, luces: luces.map((p) => p.clone().add(posicion)) }
}

/**
 * Piso, paredes y zócalo a partir del contorno. Las paredes se ven solo desde
 * adentro: desde arriba, las que quedan adelante no tapan la exhibición.
 */
function armarSala(layout) {
  if (layout.capaSala) return [] // el .glb trae su piso y sus paredes
  const puntos = layout.perimetro.map(([x, z]) => new THREE.Vector2(x - layout.centro.x, z - layout.centro.z))
  if (THREE.ShapeUtils.isClockWise(puntos)) puntos.reverse() // así "adentro" es siempre el mismo lado
  const paredes = []
  const zocalo = []
  const cara = (lista, a, b, c, d) => lista.push(...a, ...b, ...c, ...a, ...c, ...d)
  puntos.forEach((p, i) => {
    const q = puntos[(i + 1) % puntos.length]
    const largo = p.distanceTo(q) || 1
    const ox = ((q.y - p.y) / largo) * ESCENA.sala.grosorZocalo // hacia afuera
    const oz = (-(q.x - p.x) / largo) * ESCENA.sala.grosorZocalo
    cara(paredes, [p.x, 0, p.y], [q.x, 0, q.y], [q.x, layout.alto, q.y], [p.x, layout.alto, p.y])
    cara(zocalo, [p.x, 0, p.y], [q.x, 0, q.y], [q.x + ox, 0, q.y + oz], [p.x + ox, 0, p.y + oz])
  })
  const malla = (vertices, color, side) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: ESCENA.sala.rugosidadParedes, side }))
    m.receiveShadow = true
    return m
  }
  const piso = new THREE.Mesh(
    new THREE.ShapeGeometry(new THREE.Shape(puntos)).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: ESCENA.sala.piso, roughness: ESCENA.sala.rugosidadPiso, side: THREE.DoubleSide }),
  )
  piso.position.y = -0.01
  piso.receiveShadow = true
  return [piso, malla(paredes, ESCENA.sala.paredes, THREE.FrontSide), malla(zocalo, ESCENA.sala.zocalo, THREE.DoubleSide)]
}

/** La planta vista desde arriba, como imagen: es el fondo del minimapa. */
function fotoDePlanta(gl, scene, ancho, fondo) {
  const W = 420
  const H = Math.max(1, Math.round((W * fondo) / ancho))
  const camara = new THREE.OrthographicCamera(-ancho / 2, ancho / 2, fondo / 2, -fondo / 2, 0.1, 200)
  camara.position.set(0, 80, 0)
  camara.up.set(0, 0, -1)
  camara.lookAt(0, 0, 0)
  const destino = new THREE.WebGLRenderTarget(W, H, { samples: 4 })
  const antes = gl.getRenderTarget()
  gl.setRenderTarget(destino)
  const niebla = scene.fog
  scene.fog = null
  gl.render(scene, camara)
  scene.fog = niebla
  const pixeles = new Uint8Array(W * H * 4)
  gl.readRenderTargetPixels(destino, 0, 0, W, H, pixeles)
  gl.setRenderTarget(antes)
  destino.dispose()
  const lienzo = document.createElement('canvas')
  lienzo.width = W
  lienzo.height = H
  const ctx = lienzo.getContext('2d')
  const imagen = ctx.createImageData(W, H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const desde = ((H - 1 - y) * W + x) * 4 // WebGL entrega las filas al revés
      const a = (y * W + x) * 4
      // El destino guarda luz lineal: se pasa a sRGB.
      for (let c = 0; c < 3; c++) imagen.data[a + c] = 255 * Math.min(1, pixeles[desde + c] / 255) ** (1 / 2.2)
      imagen.data[a + 3] = 255
    }
  }
  ctx.putImageData(imagen, 0, 0)
  return lienzo.toDataURL()
}

/** Entorno de interior generado en el momento (sin descargar ningún HDRI): luz y reflejos. */
function useEntorno() {
  const get = useThree((s) => s.get)
  const [textura, setTextura] = useState(null)
  useEffect(() => {
    const { gl, scene } = get()
    const generador = new THREE.PMREMGenerator(gl)
    const nueva = generador.fromScene(new RoomEnvironment(), 0.02).texture
    scene.environment = nueva
    scene.environmentIntensity = ESCENA.entorno
    setTextura(nueva)
    return () => {
      scene.environment = null
      nueva.dispose()
      generador.dispose()
    }
  }, [get])
  return textura
}

export default function Escena(props) {
  const entorno = useEntorno()
  return entorno && <Sala {...props} entorno={entorno} />
}

function Sala({ modelUrl, layout, entorno, modo, alPlano, alFoco, alEscala }) {
  const gltf = useGLTF(modelUrl)
  const get = useThree((s) => s.get)
  const modelo = useMemo(() => prepararModelo(gltf.scene, layout, entorno), [gltf, layout, entorno])
  const sala = useMemo(() => armarSala(layout), [layout])
  const radio = Math.hypot(layout.ancho, layout.fondo) / 2
  // El plano en línea se arma la primera vez que se pide la planta.
  const plano = useMemo(() => {
    let dibujo
    return (px) => (dibujo ??= armarPlano(modelo, layout, px))
  }, [modelo, layout])
  const size = useThree((s) => s.size)
  const dibujo = modo === 'planta' ? plano(1 / zoomDePlanta(layout, size.width, size.height)) : null

  // La escena no se mueve: las sombras se calculan una sola vez y se saca la foto para el minimapa.
  useEffect(() => {
    const { gl, scene, invalidate } = get()
    gl.localClippingEnabled = true // para el corte de la planta
    const id = requestAnimationFrame(() => {
      alFoco(modelo.foco)
      gl.shadowMap.autoUpdate = false
      gl.shadowMap.needsUpdate = true
      alPlano?.(fotoDePlanta(gl, scene, layout.ancho, layout.fondo))
      invalidate()
    })
    return () => cancelAnimationFrame(id)
  }, [modelo, get, alPlano, alFoco, layout])

  return (
    <>
      <hemisphereLight args={['#fffaf2', '#bdb8ae', ESCENA.luzAmbiente]} />
      <directionalLight
        position={ESCENA.sol.map((v) => v * radio * 2)}
        color="#fff6e8"
        intensity={ESCENA.luzSol}
        castShadow
        shadow-mapSize={[ESCENA.sombras, ESCENA.sombras]}
        shadow-camera-left={-radio}
        shadow-camera-right={radio}
        shadow-camera-top={radio}
        shadow-camera-bottom={-radio}
        shadow-camera-near={1}
        shadow-camera-far={radio * 5}
        shadow-radius={ESCENA.difusionSombra}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {modelo.luces.map((p, i) => (
        <pointLight key={i} position={p} color="#ffd98a" intensity={ESCENA.puntuales.intensidad} distance={ESCENA.puntuales.alcance} decay={2} />
      ))}
      <primitive object={modelo.raiz} position={modelo.posicion} />
      {sala.map((m) => (
        <primitive key={m.uuid} object={m} />
      ))}
      {/* Sombra de contacto: apoya las piezas en el piso. Se calcula una vez. */}
      <ContactShadows key={modelUrl} position={[0, 0.004, 0]} scale={[layout.ancho, layout.fondo]} frames={1} {...ESCENA.contacto} />
      <Efectos dibujo={dibujo} alEscala={alEscala} />
    </>
  )
}
