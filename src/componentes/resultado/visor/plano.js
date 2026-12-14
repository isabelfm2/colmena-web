import * as THREE from 'three'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { PLANTA } from '../../../config/viewer'
import { resolverColor } from '../../../lib/memoria'
import { esCapa } from './geometria'
import { tipoDeMaterial } from './materiales'

/**
 * La planta como plano de arquitectura: una escena aparte, solo con líneas
 * sobre blanco. La escena del render no se toca.
 *
 * Las piezas se cortan a PLANTA.corte. Un relleno blanco tapa las líneas que
 * quedan detrás ("hidden line"). Las luces y proyecciones van enteras, en naranja.
 */

/** El contorno de la sala, centrado y siempre en el mismo sentido. */
function contorno(layout) {
  const puntos = layout.perimetro.map(([x, z]) => new THREE.Vector2(x - layout.centro.x, z - layout.centro.z))
  if (THREE.ShapeUtils.isClockWise(puntos)) puntos.reverse()
  return puntos
}

/** El mismo contorno corrido hacia afuera: la otra cara del muro. */
function haciaAfuera(puntos, grosor) {
  const normal = (a, b) => new THREE.Vector2(b.y - a.y, a.x - b.x).normalize()
  return puntos.map((p, i) => {
    const n1 = normal(puntos[(i + puntos.length - 1) % puntos.length], p)
    const n2 = normal(p, puntos[(i + 1) % puntos.length])
    const union = n1.clone().add(n2).multiplyScalar(grosor / Math.max(0.3, 1 + n1.dot(n2)))
    return p.clone().add(union)
  })
}

/** Segmentos con grosor en píxeles (WebGL no engrosa las líneas comunes). */
function trazo(vertices, color, grosor) {
  const geometria = new LineSegmentsGeometry().setPositions(vertices)
  const material = new LineMaterial({ color, linewidth: grosor, toneMapped: false, depthTest: false })
  const linea = new LineSegments2(geometria, material)
  linea.renderOrder = 3
  return linea
}

function muros(layout) {
  const adentro = contorno(layout)
  const afuera = haciaAfuera(adentro, PLANTA.muro.grosor)
  const relleno = []
  const lineas = []
  adentro.forEach((a, i) => {
    const j = (i + 1) % adentro.length
    const [b, c, d] = [adentro[j], afuera[j], afuera[i]]
    for (const p of [a, b, c, a, c, d]) relleno.push(p.x, 0, p.y)
    lineas.push(a.x, 0, a.y, b.x, 0, b.y, d.x, 0, d.y, c.x, 0, c.y)
  })
  const geometria = new THREE.BufferGeometry()
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(relleno, 3))
  const banda = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ color: PLANTA.muro.relleno, side: THREE.DoubleSide, toneMapped: false }))
  return [banda, trazo(lineas, PLANTA.tinta, PLANTA.muro.linea)]
}

/** Un texto apoyado en el piso, que se lee desde abajo. "alto" en metros. */
function texto(contenido, alto) {
  const fuente = getComputedStyle(document.documentElement).getPropertyValue('--font-mono') || 'monospace'
  const lienzo = document.createElement('canvas')
  const ctx = lienzo.getContext('2d')
  ctx.font = `64px ${fuente}`
  lienzo.width = Math.ceil(ctx.measureText(contenido).width) + 24
  lienzo.height = 96
  ctx.font = `64px ${fuente}`
  ctx.fillStyle = PLANTA.papel
  ctx.fillRect(0, 0, lienzo.width, lienzo.height)
  ctx.fillStyle = PLANTA.tinta
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(contenido, lienzo.width / 2, 48)
  const textura = new THREE.CanvasTexture(lienzo)
  textura.colorSpace = THREE.SRGBColorSpace
  textura.anisotropy = 8
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry((alto * lienzo.width) / lienzo.height, alto).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: textura, toneMapped: false, depthTest: false }),
  )
  malla.renderOrder = 4
  return malla
}

/** Cotas del ancho (abajo) y del largo (a la derecha). "px" = metros que mide un píxel. */
function cotas(layout, px) {
  const x = layout.ancho / 2
  const z = layout.fondo / 2
  const sep = PLANTA.muro.grosor + 20 * px // distancia a la sala
  const t = 4 * px // remate
  const abajo = z + sep
  const derecha = x + sep
  const lineas = [
    ...[-x, 0, abajo, x, 0, abajo], // ancho
    ...[-x, 0, abajo - t, -x, 0, abajo + 3 * t],
    ...[x, 0, abajo - t, x, 0, abajo + 3 * t],
    ...[derecha, 0, -z, derecha, 0, z], // largo
    ...[derecha + t, 0, -z, derecha - 3 * t, 0, -z],
    ...[derecha + t, 0, z, derecha - 3 * t, 0, z],
  ]
  const metros = (n) => `${n.toLocaleString('es-AR', { maximumFractionDigits: 1 })} m`
  const ancho = texto(metros(layout.ancho), 16 * px)
  ancho.position.set(0, 0, abajo)
  const largo = texto(metros(layout.fondo), 16 * px)
  largo.position.set(derecha, 0, 0)
  largo.rotation.y = Math.PI / 2
  return [trazo(lineas, PLANTA.tinta, 1), ancho, largo]
}

function piezas(modelo, layout) {
  const grupo = new THREE.Group()
  const corte = [new THREE.Plane(new THREE.Vector3(0, -1, 0), PLANTA.corte)]
  const relleno = new THREE.MeshBasicMaterial({
    color: PLANTA.papel,
    side: THREE.DoubleSide,
    clippingPlanes: corte,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  })
  const solida = new THREE.LineBasicMaterial({ color: PLANTA.tinta, clippingPlanes: corte, toneMapped: false })
  const punteada = new THREE.LineDashedMaterial({ color: PLANTA.tintaPanel, dashSize: 0.12, gapSize: 0.08, clippingPlanes: corte, toneMapped: false })
  // Los cables van por arriba del corte: punteados y enteros, como lo que está en altura.
  const aerea = new THREE.LineDashedMaterial({ color: PLANTA.tintaPanel, dashSize: 0.12, gapSize: 0.08, toneMapped: false, depthTest: false })
  const naranja = new THREE.LineBasicMaterial({ color: resolverColor(PLANTA.luz), depthTest: false, toneMapped: false })

  modelo.raiz.updateMatrixWorld(true)
  const inversa = modelo.raiz.matrixWorld.clone().invert()
  const corrimiento = new THREE.Matrix4().makeTranslation(modelo.posicion)
  modelo.raiz.traverse((o) => {
    // El piso y los muros de la sala los dibuja muros(), desde el contorno.
    if (!o.isMesh || o.userData.arquitectura || !o.geometry.getAttribute('position').count) return
    const geometria = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(corrimiento, inversa).multiply(o.matrixWorld))
    const bordes = new THREE.EdgesGeometry(geometria, PLANTA.angulo)
    if (esCapa(o, layout.cables)) {
      const linea = new THREE.LineSegments(bordes, aerea)
      linea.computeLineDistances()
      grupo.add(linea)
      return
    }
    const tipo = tipoDeMaterial(o.material)
    const e = o.material.emissive
    const proyeccion = tipo === 'otro' && e && e.b > 0.3 && e.b > e.r
    if (tipo === 'luz' || proyeccion) {
      const linea = new THREE.LineSegments(bordes, naranja)
      linea.renderOrder = 2
      grupo.add(linea)
      return
    }
    const esPanel = tipo === 'tela' || tipo === 'vidrio'
    const linea = new THREE.LineSegments(bordes, esPanel ? punteada : solida)
    if (esPanel) linea.computeLineDistances()
    else grupo.add(new THREE.Mesh(geometria, relleno))
    grupo.add(linea)
  })
  return grupo
}

export function armarPlano(modelo, layout, pxEnMetros) {
  const escena = new THREE.Scene()
  escena.background = new THREE.Color(PLANTA.papel)
  escena.add(piezas(modelo, layout), ...muros(layout), ...cotas(layout, pxEnMetros))
  return escena
}

/** Los píxeles por metro con los que abre la planta: la sala ocupa PLANTA.ocupa del visor. */
export const zoomDePlanta = (layout, ancho, alto) => Math.min((alto * PLANTA.ocupa) / layout.fondo, (ancho * PLANTA.ocupa) / layout.ancho)
