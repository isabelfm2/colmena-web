import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import CargandoSala from './CargandoSala'
import useTema from '../../hooks/useTema'
import Chip from '../ui/Chip'
import { resultado } from '../../content/paginas'

// Todo el 3D (three, fiber, drei) se baja recién cuando el bloque entra en pantalla.
const VisorCanvas = lazy(() => import('./visor/VisorCanvas'))

/**
 * SALA VIEWER — el visor 3D recorrible de la sala.
 *
 *   modelUrl → ruta del .glb de la sala (por ejemplo /models/ccr-sala-cronopios.glb).
 *              Si está vacía, o el archivo no se puede cargar, se muestra el estado vacío.
 *   layout   → el layout de generateExperience (piezas, zonas, medidas)
 *   children → el panel de datos que se superpone en una esquina (colapsable)
 *
 * Dos modos, con un toggle arriba a la derecha:
 *   Recorrido → primera persona (click para capturar el mouse, WASD, Shift, Esc)
 *   Planta    → cámara cenital ortográfica con pan y zoom
 * Y un botón de pantalla completa (Fullscreen API).
 *
 * Los ajustes (velocidad, altura de ojos, luces, escala del modelo) están
 * en src/config/viewer.ts. El Canvas solo se monta cuando el bloque entra
 * en pantalla.
 */

/** Si el modelo no carga (archivo faltante o roto), cae al estado vacío en vez de romper. */
class AtajaErrores extends Component {
  state = { fallo: false }
  static getDerivedStateFromError() {
    return { fallo: true }
  }
  render() {
    return this.state.fallo ? this.props.alFallar : this.props.children
  }
}

/** Estado vacío: ocupa todo el contenedor, con el texto centrado y nada encima. */
function EstadoVacio({ modelUrl, fallo = false }) {
  const t = resultado.recorrido
  const archivo = modelUrl ? modelUrl.split('/').pop() : ''
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
      <p className="m-0 max-w-[40ch] text-texto">{t.vacio}</p>
      <p className="m-0 text-nota text-ink/60">
        {fallo ? t.noCargo(archivo) : archivo ? t.modeloEsperado(archivo) : t.sinModelo}
      </p>
    </div>
  )
}

export default function SalaViewer({ modelUrl = '', layout, children }) {
  const t = resultado.recorrido
  const raiz = useRef(null)
  const tema = useTema()
  const [visto, setVisto] = useState(false)
  const [modo, setModo] = useState('recorrido')
  const [capturado, setCapturado] = useState(false)
  const [pantallaCompleta, setPantallaCompleta] = useState(false)
  const [panelAbierto, setPanelAbierto] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  )

  // El Canvas se monta recién cuando el bloque entra en pantalla.
  useEffect(() => {
    const el = raiz.current
    if (!el || visto) return undefined
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisto(true)
          obs.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [visto])

  useEffect(() => {
    const alCambiar = () => setPantallaCompleta(document.fullscreenElement === raiz.current)
    document.addEventListener('fullscreenchange', alCambiar)
    return () => document.removeEventListener('fullscreenchange', alCambiar)
  }, [])

  const alternarPantallaCompleta = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else raiz.current?.requestFullscreen?.()
  }

  const cambiarModo = (m) => {
    if (document.pointerLockElement) document.exitPointerLock()
    setCapturado(false)
    setModo(m)
  }

  if (!modelUrl || !layout) {
    return <EstadoVacio modelUrl={modelUrl} />
  }

  return (
    <div ref={raiz} className="relative h-full w-full overflow-hidden bg-paper">
      {visto && (
        <AtajaErrores alFallar={<EstadoVacio modelUrl={modelUrl} fallo />}>
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center">
                <CargandoSala />
              </div>
            }
          >
            <VisorCanvas key={tema} modelUrl={modelUrl} layout={layout} modo={modo} alCapturar={setCapturado} />
          </Suspense>
        </AtajaErrores>
      )}

      {/* Toggle de modo y pantalla completa, arriba a la derecha. */}
      <div className="absolute right-4 top-4 z-10 flex flex-wrap items-center justify-end gap-2">
        <Chip activo={modo === 'recorrido'} color="ink" onClick={() => cambiarModo('recorrido')}>
          {t.modoRecorrido}
        </Chip>
        <Chip activo={modo === 'planta'} color="ink" onClick={() => cambiarModo('planta')}>
          {t.modoPlanta}
        </Chip>
        <Chip onClick={alternarPantallaCompleta}>
          {pantallaCompleta ? t.salirPantallaCompleta : t.pantallaCompleta}
        </Chip>
      </div>

      {/* Ayuda mínima del recorrido. */}
      {visto && (
        <p
          className="pointer-events-none absolute bottom-4 left-1/2 z-10 m-0 -translate-x-1/2 bg-paper/90 px-4 py-2 text-center text-nota"
          role="status"
        >
          {modo === 'recorrido' ? (capturado ? t.ayudaDentro : t.ayuda) : t.ayudaPlanta}
        </p>
      )}

      {/* Panel de datos superpuesto, colapsable. */}
      {children && (
        <div className="absolute bottom-4 left-4 z-10 max-w-[min(360px,calc(100%-2rem))]">
          <button
            type="button"
            aria-expanded={panelAbierto}
            onClick={() => setPanelAbierto((a) => !a)}
            className="bg-ink px-4 py-2 text-nota text-paper"
          >
            {panelAbierto ? t.ocultarDatos : t.verDatos}
          </button>
          {panelAbierto && (
            <div className="max-h-[40vh] overflow-y-auto bg-ink p-4 text-paper">{children}</div>
          )}
        </div>
      )}
    </div>
  )
}
