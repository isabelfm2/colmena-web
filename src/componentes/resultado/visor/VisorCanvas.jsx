import { Suspense, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Camaras from './Camaras'
import Escena from './Escena'
import Fondo from './Fondo'
import { ESCENA } from '../../../config/viewer'

/**
 * El visor 3D de la sala (se carga solo cuando el bloque entra en pantalla).
 *
 *   modelUrl → ruta del .glb
 *   layout   → alto, contorno y "entrada" del recorrido (src/config/exhibiciones.ts)
 *   modo     → 'aerea' (perspectiva desde arriba) | 'recorrido' (primera persona) | 'planta'
 *   alSalir  → Esc en el recorrido
 *   alPlano  → entrega la imagen de la planta, para el minimapa
 *   marcador → ref al punto del minimapa que sigue a la persona
 *
 * Sistema de coordenadas: el centro de la sala está en (0,0), el piso en y = 0;
 * x es el ancho y z el largo. El modelo se corre para que eso se cumpla.
 *
 * Las partes: Escena (modelo, materiales, luces, sombras, oclusión) y Camaras.
 */
export default function VisorCanvas({ modelUrl, layout, modo, alSalir, alPlano, alEscala, marcador }) {
  // Solo se dibuja sin parar mientras algo se mueve solo; si no, cuando hay un cambio.
  const [animando, setAnimando] = useState(false)
  // La caja de la exhibición, cuando el modelo ya está cargado.
  const [foco, setFoco] = useState(null)
  // La sala se centra en (0,0): el resto del visor trabaja con ese sistema.
  const sala = useMemo(() => {
    const xs = layout.perimetro.map((p) => p[0])
    const zs = layout.perimetro.map((p) => p[1])
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
    return { ...layout, ancho: x1 - x0, fondo: z1 - z0, centro: { x: (x0 + x1) / 2, z: (z0 + z1) / 2 } }
  }, [layout])

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, ESCENA.dprMaximo]}
      frameloop={modo === 'recorrido' || animando ? 'always' : 'demand'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = ESCENA.exposicion
      }}
      className="!absolute inset-0 touch-none"
    >
      <Fondo layout={sala} modo={modo} />
      {/* El cartel de carga lo pone SalaViewer, por fuera del canvas. */}
      <Suspense fallback={null}>
        <Escena modelUrl={modelUrl} layout={sala} modo={modo} alPlano={alPlano} alFoco={setFoco} alEscala={alEscala} />
      </Suspense>
      <Camaras layout={sala} foco={foco} modo={modo} alAnimar={setAnimando} alSalir={alSalir} marcador={marcador} />
    </Canvas>
  )
}
