import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import CalendarioMes from '../componentes/CalendarioMes'
import FiltrosEspacios from '../componentes/espacios/FiltrosEspacios'
import LeyendaEspacios from '../componentes/espacios/LeyendaEspacios'
import MapaEspacios from '../componentes/espacios/MapaEspacios'
import PanelEspacio from '../componentes/espacios/PanelEspacio'
import EncabezadoPagina from '../componentes/ui/EncabezadoPagina'
import useMedia from '../hooks/useMedia'
import { categoriaDominante, estiloPanel } from '../lib/panelEspacio'
import { espacios as T } from '../content/espacios'
import { agendaDeEspacio, diasConMovimiento, hoyISO } from '../services/activaciones'
import { espaciosDelCatalogo, ubicacionDeEspacio } from '../services/catalogo'

/** El mes de una fecha como { a: año, m: mes de 0 a 11 }. */
const mesDe = (iso) => {
  const [a, m] = iso.split('-').map(Number)
  return { a, m: m - 1 }
}

/** Cuánto hay que arrastrar la hoja hacia abajo para que se cierre (px). */
const GESTO_CERRAR = 80

/**
 * "Espacios" (/explorar/espacios): los espacios culturales del catálogo como
 * columnas sobre un suelo parcial de panal, con lo que se está activando en cada
 * uno. A la derecha, un panel fijo: la introducción y, al elegir un espacio, su
 * ficha. Debajo de 1024 px el mapa ocupa todo el ancho y la ficha sube como una
 * hoja desde abajo.
 */
export default function Espacios() {
  const [filtro, setFiltro] = useState('todas')
  const [modo, setModo] = useState('activas')
  const [fecha, setFecha] = useState(hoyISO)
  const [mes, setMes] = useState(() => mesDe(hoyISO()))
  const [elegido, setElegido] = useState(null)
  const ancha = useMedia('(min-width: 1024px)')
  const cerrarRef = useRef(null)

  useEffect(() => {
    document.title = `${T.titulo} · Colmena`
  }, [])

  // Lo que no cambia con los filtros ni con las fechas: dónde está cada espacio.
  const base = useMemo(
    () =>
      espaciosDelCatalogo().map((e) => {
        const u = ubicacionDeEspacio(e.id)
        return { id: e.id, nombre: e.nombre, lat: u.lat, lng: u.lng }
      }),
    [],
  )
  // Lo que sí cambia: qué activaciones están vigentes en cada uno.
  const agenda = useMemo(() => Object.fromEntries(base.map((e) => [e.id, agendaDeEspacio(e.id, fecha, modo)])), [base, fecha, modo])
  const marcas = useMemo(() => diasConMovimiento(), [])

  const cerrar = useCallback(() => setElegido(null), [])
  // El color del panel: el de la categoría dominante del espacio elegido (sin activaciones, blanco).
  const tema = elegido ? categoriaDominante(agenda[elegido]?.vigentes ?? []) : null

  // Esc vuelve al estado inicial.
  useEffect(() => {
    if (!elegido) return
    const alTeclear = (e) => e.key === 'Escape' && cerrar()
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [elegido, cerrar])

  // En la hoja del celular el foco pasa a "Cerrar" y vuelve a donde estaba al cerrar.
  const hojaAbierta = !ancha && !!elegido
  useEffect(() => {
    if (!hojaAbierta) return
    const antes = document.activeElement
    cerrarRef.current?.focus({ preventScroll: true })
    return () => antes?.focus?.({ preventScroll: true })
  }, [hojaAbierta])

  const elegirDia = (iso) => {
    setFecha(iso)
    setModo('activas')
  }

  const controles = (className, grupos) => <FiltrosEspacios className={className} grupos={grupos} filtro={filtro} alFiltrar={setFiltro} modo={modo} alCambiarModo={setModo} />
  const calendario = <CalendarioMes mes={mes} alCambiar={setMes} fecha={fecha} alElegir={elegirDia} marcas={marcas} />
  const mapa = <MapaEspacios espacios={base} agenda={agenda} filtro={filtro} elegido={elegido} alElegir={setElegido} alCerrar={cerrar} />

  // ── Escritorio: el mapa a la izquierda y el panel fijo a la derecha ──
  if (ancha) {
    return (
      <section aria-label={T.mapaDescripcion} className="grid h-[calc(100dvh-var(--alto-nav))] grid-cols-[minmax(0,1fr)_max(32%,360px)] border-t border-ink/20">
        <h1 className="sr-only">{T.titulo}</h1>
        <div className="flex min-w-0 flex-col">
          <div className="shrink-0 px-margen py-3">{controles('flex flex-wrap items-center gap-2', ['tipo'])}</div>
          <div className="relative min-h-0 flex-1">
            {mapa}
            <div className="absolute bottom-4 left-margen z-10 flex w-[256px] flex-col gap-2">
              {controles('flex flex-col items-start gap-2', ['fechas'])}
              <div className="border border-ink/20 bg-paper p-3">{calendario}</div>
            </div>
            <LeyendaEspacios className="absolute bottom-4 left-[calc(max(16px,4.17vw)+272px)] z-10 bg-paper/90 p-2" />
          </div>
        </div>
        <aside aria-label={T.panel} className="min-h-0 overflow-y-auto border-l" style={estiloPanel(tema)}>
          <PanelEspacio espacioId={elegido} fecha={fecha} modo={modo} alCerrar={cerrar} />
        </aside>
      </section>
    )
  }

  // ── Tablet y celular: el mapa a todo el ancho y la ficha en una hoja inferior ──
  return (
    <>
      <EncabezadoPagina titulo={T.titulo} bajada={T.bajada} />
      <section aria-label={T.mapaDescripcion} className="border-t border-ink/20">
        <div className="flex flex-col gap-4 px-margen py-4">
          {controles('flex flex-col items-start gap-2')}
          <details className="border border-ink/20 px-3">
            <summary className="flex min-h-[48px] cursor-pointer items-center text-nota font-bold">{T.calendarioAbrir}</summary>
            <div className="pb-3">{calendario}</div>
          </details>
        </div>
        <div className="relative h-[70svh] min-h-[460px] border-t border-ink/20">{mapa}</div>
        <LeyendaEspacios className="px-margen py-4" />
      </section>
      {elegido && (
        <Hoja alCerrar={cerrar} tema={tema}>
          <PanelEspacio espacioId={elegido} fecha={fecha} modo={modo} alCerrar={cerrar} cerrarRef={cerrarRef} />
        </Hoja>
      )}
    </>
  )
}

/**
 * La hoja inferior del celular: sube al elegir un espacio y se cierra con
 * "Cerrar" o arrastrando el asa hacia abajo. No bloquea el scroll de la página.
 */
function Hoja({ alCerrar, tema, children }) {
  const [baja, setBaja] = useState(0)
  const inicio = useRef(null)
  const [arrastra, setArrastra] = useState(false)
  // Con color, la hoja también toma el de la categoría (y su esquina cortada, arriba a la izquierda).
  const estilo = estiloPanel(tema, 'borderTopColor')

  return (
    <aside
      aria-label={T.panel}
      className="hoja-espacio fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] flex-col border-t-2"
      style={{
        ...estilo,
        transform: baja ? `translateY(${baja}px)` : undefined,
        transition: arrastra ? estilo.transition : `${estilo.transition}, transform 200ms ease-out`,
      }}
    >
      <div
        role="separator"
        aria-label={T.deslizar}
        className="flex h-8 shrink-0 cursor-grab touch-none items-center justify-center"
        onPointerDown={(e) => {
          inicio.current = e.clientY
          setArrastra(true)
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (inicio.current !== null) setBaja(Math.max(0, e.clientY - inicio.current))
        }}
        onPointerUp={() => {
          const llego = baja > GESTO_CERRAR
          inicio.current = null
          setArrastra(false)
          setBaja(0)
          if (llego) alCerrar()
        }}
        onPointerCancel={() => {
          inicio.current = null
          setArrastra(false)
          setBaja(0)
        }}
      >
        <span aria-hidden="true" className="h-1 w-12 bg-[color:var(--panel-texto)] opacity-50" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
    </aside>
  )
}
