import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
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
 * Tres vistas, con un toggle arriba a la derecha:
 *   Vista aérea → la que abre: toda la sala en perspectiva (girar, zoom, desplazar)
 *   Recorrido   → primera persona desde la entrada (WASD, Shift, Esc o "Salir"), con minimapa
 *   Planta      → cámara cenital ortográfica con pan y zoom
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

export default function SalaViewer({ modelUrl = '', layout, aviso = '', rotulo = '', children }) {
  const t = resultado.recorrido
  const raiz = useRef(null)
  const tema = useTema()
  const [visto, setVisto] = useState(false)
  const [modo, setModo] = useState('aerea')
  const [capturado, setCapturado] = useState(false)
  const [plano, setPlano] = useState('')
  const [pxPorMetro, setPxPorMetro] = useState(0)
  const marcador = useRef(null)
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

  // El mouse capturado cambia la ayuda.
  useEffect(() => {
    const alCambiar = () => setCapturado(Boolean(document.pointerLockElement))
    document.addEventListener('pointerlockchange', alCambiar)
    return () => document.removeEventListener('pointerlockchange', alCambiar)
  }, [])

  const salir = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    setModo('aerea')
  }, [])

  const cambiarModo = (m) => {
    if (document.pointerLockElement) document.exitPointerLock()
    // El navegador solo deja capturar el mouse dentro de un click: es este.
    if (m === 'recorrido' && window.matchMedia('(pointer: fine)').matches) raiz.current?.querySelector('canvas')?.requestPointerLock?.()?.catch?.(() => {})
    setModo(m)
  }

  if (!modelUrl || !layout) {
    return <EstadoVacio modelUrl={modelUrl} />
  }


  return (
    <div ref={raiz} className="flex h-full w-full flex-col bg-paper">
      <div className="relative min-h-0 flex-1 overflow-hidden">
      {visto && (
        <AtajaErrores alFallar={<EstadoVacio modelUrl={modelUrl} fallo />}>
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center">
                <CargandoSala />
              </div>
            }
          >
            <VisorCanvas key={tema} modelUrl={modelUrl} layout={layout} modo={modo} alSalir={salir} alPlano={setPlano} alEscala={setPxPorMetro} marcador={marcador} />
          </Suspense>
        </AtajaErrores>
      )}

      {/* Hasta que la sala está armada (la señal es la foto de la planta). */}
      {visto && !plano && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <CargandoSala />
        </div>
      )}

      {/* Vistas y pantalla completa, arriba a la derecha. */}
      <div className="absolute right-4 top-4 z-10 flex flex-wrap items-center justify-end gap-2">
        {modo === 'recorrido' ? (
          <Chip activo color="ink" onClick={salir}>
            {t.salir}
          </Chip>
        ) : (
          <>
            <Chip activo={modo === 'aerea'} color="ink" onClick={() => cambiarModo('aerea')}>
              {t.modoAerea}
            </Chip>
            <Chip onClick={() => cambiarModo('recorrido')}>{t.modoRecorrido}</Chip>
            <Chip activo={modo === 'planta'} color="ink" onClick={() => cambiarModo('planta')}>
              {t.modoPlanta}
            </Chip>
          </>
        )}
        <Chip onClick={alternarPantallaCompleta}>
          {pantallaCompleta ? t.salirPantallaCompleta : t.pantallaCompleta}
        </Chip>
      </div>

      {/* Minimapa: la planta con un punto y hacia dónde se mira. */}
      {modo === 'recorrido' && plano && (
        <figure aria-label={t.minimapa} className="pointer-events-none absolute bottom-14 right-4 z-10 m-0 w-32 border border-ink bg-paper sm:w-52">
          <div className="relative">
            <img src={plano} alt="" className="block w-full" />
            <span ref={marcador} className="absolute left-1/2 top-1/2 block h-6 w-6">
              <svg viewBox="0 0 24 24" className="block h-full w-full">
                <path d="M12 12 L4 0 H20 Z" fill="var(--ink)" opacity="0.25" />
                <circle cx="12" cy="12" r="4" fill="var(--ink)" stroke="var(--paper)" strokeWidth="1.5" />
              </svg>
            </span>
          </div>
        </figure>
      )}

      {/* Lo que acompaña al plano: rótulo, norte y escala gráfica. */}
      {modo === 'planta' && plano && (
        <div className="pointer-events-none absolute inset-0 z-[5] text-ink">
          <div className="absolute left-4 top-4 max-w-[45%]">
            <p className="m-0 font-display text-subtitulo font-bold">{rotulo}</p>
            <p className="m-0 text-nota uppercase">{t.modoPlanta}</p>
          </div>
          <svg viewBox="0 0 24 40" aria-label={t.norte} role="img" className="absolute right-6 top-20 h-10 w-6">
            <path d="M12 2 L19 22 L12 18 Z" fill="currentColor" />
            <path d="M12 2 L5 22 L12 18 Z" fill="none" stroke="currentColor" />
            <text x="12" y="37" textAnchor="middle" fontSize="12" fill="currentColor" className="font-mono">N</text>
          </svg>
          {pxPorMetro > 0 && (
            <div className="absolute bottom-4 left-4 bg-paper text-nota" style={{ width: 10 * pxPorMetro }}>
              <div className="flex h-2 border border-ink">
                <span className="w-1/2 bg-ink" />
                <span className="w-1/2" />
              </div>
              <div className="relative h-5">
                <span className="absolute left-0">0</span>
                <span className="absolute left-1/2 -translate-x-1/2">5</span>
                <span className="absolute left-full -translate-x-1/2 whitespace-nowrap">10 m</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Aviso opcional (por ejemplo: se ve la sala sin la exhibición). */}
      {aviso && modo !== 'planta' && <p className="pointer-events-none absolute left-4 top-16 z-10 m-0 max-w-[36ch] bg-paper/90 px-3 py-2 text-nota sm:top-4">{aviso}</p>}

      {/* Ayuda mínima del recorrido. */}
      {visto && (
        <p
          className={`pointer-events-none absolute bottom-4 z-10 m-0 bg-paper/90 px-4 py-2 text-center text-nota ${modo === 'planta' ? 'right-4' : 'left-1/2 -translate-x-1/2'}`}
          role="status"
        >
          {modo === 'recorrido' ? (capturado ? t.ayudaDentro : t.ayuda) : modo === 'aerea' ? t.ayudaAerea : t.ayudaPlanta}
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

      {/* Siempre a la vista junto al modelo, también en pantalla completa. */}
      <p className="m-0 w-full min-w-0 max-w-full whitespace-normal border-t border-ink/15 px-margen py-3 text-left text-nota text-ink/60 [overflow-wrap:anywhere]">{t.ilustrativo}</p>
    </div>
  )
}
