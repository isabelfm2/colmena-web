import { useMemo } from 'react'
import * as THREE from 'three'
import { COLORES_VISOR } from '../../../config/viewer'
import { resolverColor } from '../../../lib/memoria'

/**
 * Las piezas del layout, una por entrada, con geometría provisoria y
 * paramétrica (sin modelos externos). Las medidas están acá arriba para
 * ajustarlas.
 *
 *   base            caja 0,5 × 0,5 × 0,5 m
 *   paneles         placa fina 0,5 × 1,0 m
 *   panel-sonido    prisma triangular recto (catetos 0,35 m, alto 1,5 m)
 *   nexos           cilindro hueco corto
 *   telas           plano vertical translúcido
 *   muro-radios     cajas pequeñas apiladas
 *   proyeccion      pantalla 2,0 × 1,2 m
 *   luz             esfera emisiva en el cielorraso
 *
 * Posición: x/z del layout (metros, centro de la sala en 0,0). La
 * rotación gira la pieza para que su eje largo siga la dirección
 * "rotacion" del plano (0° = a lo largo de x, 90° = a lo largo de z).
 */
const M = {
  base: 0.5,
  panel: { ancho: 0.5, alto: 1.0, grosor: 0.03 },
  sonido: { cateto: 0.35, alto: 1.5 },
  nexo: { radio: 0.06, alto: 0.12 },
  tela: { ancho: 1.2, alto: 2.4 },
  radio: { caja: 0.22, fondo: 0.14, columnas: 8, filas: 5, paso: 0.25 },
  proyeccion: { ancho: 2, alto: 1.2, grosor: 0.05, altura: 1.7 },
  luz: { radio: 0.12, bajoTecho: 0.2 },
}

function prismaTriangular() {
  const c = M.sonido.cateto / 2
  const forma = new THREE.Shape()
  forma.moveTo(-c, -c)
  forma.lineTo(c, -c)
  forma.lineTo(-c, c)
  forma.closePath()
  const g = new THREE.ExtrudeGeometry(forma, { depth: M.sonido.alto, bevelEnabled: false })
  g.rotateX(-Math.PI / 2) // la extrusión (z) pasa a ser la altura (y)
  return g
}

export default function Piezas({ layout }) {
  const { items, color, alto } = layout

  const mat = useMemo(
    () => ({
      color: new THREE.MeshStandardMaterial({ color: resolverColor(color.principal), roughness: 0.7 }),
      ink: new THREE.MeshStandardMaterial({ color: resolverColor(COLORES_VISOR.ink), roughness: 0.8 }),
      paper: new THREE.MeshStandardMaterial({ color: resolverColor(COLORES_VISOR.paper), roughness: 0.9 }),
      luz: new THREE.MeshStandardMaterial({
        color: resolverColor(COLORES_VISOR.luz),
        emissive: resolverColor(COLORES_VISOR.luz),
        emissiveIntensity: 1.4,
      }),
      tela: new THREE.MeshStandardMaterial({
        color: resolverColor(color.principal),
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      hueco: new THREE.MeshStandardMaterial({ color: resolverColor(COLORES_VISOR.ink), side: THREE.DoubleSide }),
    }),
    [color.principal],
  )

  const geo = useMemo(
    () => ({
      base: new THREE.BoxGeometry(M.base, M.base, M.base),
      panel: new THREE.BoxGeometry(M.panel.ancho, M.panel.alto, M.panel.grosor),
      sonido: prismaTriangular(),
      nexo: new THREE.CylinderGeometry(M.nexo.radio, M.nexo.radio, M.nexo.alto, 12, 1, true),
      tela: new THREE.PlaneGeometry(M.tela.ancho, M.tela.alto),
      radio: new THREE.BoxGeometry(M.radio.caja, M.radio.caja, M.radio.fondo),
      proyeccion: new THREE.BoxGeometry(M.proyeccion.ancho, M.proyeccion.alto, M.proyeccion.grosor),
      luz: new THREE.SphereGeometry(M.luz.radio, 16, 12),
    }),
    [],
  )

  // Las cajas del muro de radios: posiciones locales (a lo largo de x).
  const cajasRadio = useMemo(() => {
    const lista = []
    for (let f = 0; f < M.radio.filas; f++) {
      for (let c = 0; c < M.radio.columnas; c++) {
        lista.push([(c - (M.radio.columnas - 1) / 2) * M.radio.paso, M.radio.caja / 2 + f * M.radio.paso])
      }
    }
    return lista
  }, [])

  return (
    <group>
      {items.map((it) => {
        const rot = [0, (-it.rotacion * Math.PI) / 180, 0]
        switch (it.pieza) {
          case 'base':
            return <mesh key={it.id} geometry={geo.base} material={mat.color} position={[it.x, M.base / 2, it.z]} />
          case 'paneles':
            return <mesh key={it.id} geometry={geo.panel} material={mat.color} position={[it.x, M.panel.alto / 2, it.z]} rotation={rot} />
          case 'panel-sonido':
            return <mesh key={it.id} geometry={geo.sonido} material={mat.ink} position={[it.x, 0, it.z]} rotation={rot} />
          case 'nexos':
            return <mesh key={it.id} geometry={geo.nexo} material={mat.hueco} position={[it.x, M.nexo.alto / 2, it.z]} />
          case 'telas':
            return <mesh key={it.id} geometry={geo.tela} material={mat.tela} position={[it.x, M.tela.alto / 2, it.z]} rotation={rot} />
          case 'muro-radios':
            return (
              <group key={it.id} position={[it.x, 0, it.z]} rotation={rot}>
                {cajasRadio.map(([cx, cy], i) => (
                  <mesh key={i} geometry={geo.radio} material={mat.ink} position={[cx, cy, 0]} />
                ))}
              </group>
            )
          case 'proyeccion':
            return <mesh key={it.id} geometry={geo.proyeccion} material={mat.paper} position={[it.x, M.proyeccion.altura, it.z]} rotation={rot} />
          case 'luz':
            // Las luces van en el cielorraso, sobre cada módulo.
            return <mesh key={it.id} geometry={geo.luz} material={mat.luz} position={[it.x, alto - M.luz.bajoTecho, it.z]} />
          default:
            return null
        }
      })}
    </group>
  )
}
