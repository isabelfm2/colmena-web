import { Html } from '@react-three/drei'
import { DoubleSide } from 'three'
import { resolverColor } from '../../../lib/memoria'

/**
 * Las zonas marcadas en el piso: un hexágono plano translúcido (estirado
 * para cubrir la zona) y su rótulo.
 * "Recibir la memoria" va en gris claro; "Ejecutar la memoria", en el color del
 * tipo de memoria.
 */
const OCUPA = 0.46 // fracción de la zona que cubre el hexágono (0,5 = justo)

export default function Zonas({ layout }) {
  return (
    <group>
      {layout.zonas.map((z) => {
        const color = resolverColor(z.tipo === 'recibir' ? 'var(--gris-claro)' : layout.color.principal)
        return (
          <group key={z.id} position={[z.x, 0.03, z.z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[z.ancho * OCUPA, z.fondo * OCUPA, 1]}>
              <circleGeometry args={[1, 6]} />
              <meshBasicMaterial color={color} transparent opacity={0.3} side={DoubleSide} depthWrite={false} />
            </mesh>
            <Html position={[0, 0.05, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  color: 'var(--ink)',
                  background: 'var(--paper)',
                  padding: '3px 8px',
                }}
              >
                {z.nombre}
              </span>
            </Html>
          </group>
        )
      })}
    </group>
  )
}
