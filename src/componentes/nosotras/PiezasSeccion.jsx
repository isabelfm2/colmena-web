import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EsperaVisor from './EsperaVisor'
import PanelPieza from './PanelPieza'
import { PAUSA_CONFIGURACIONES } from '../../config/nosotras'
import '../../styles/entra.css'
import { PERSONALIZACION_INICIAL, VISOR_PIEZAS } from '../../config/piezas3d'
import { RUTAS } from '../../config/rutas'
import { piezas3d, piezas3dTextos as T } from '../../content/piezas3d'
import useMedia from '../../hooks/useMedia'

// El visor (three + drei) es un archivo aparte: no se baja hasta que hace falta.
const VisorPieza = lazy(() => import('./VisorPieza'))

const N = piezas3d.length
const dos = (n) => String(n + 1).padStart(2, '0')

/**
 * CONFIGURACIONES — el cierre de "Cómo trabajamos": a la izquierda, la ruleta 3D con
 * la pieza actual y sus vecinas; a la derecha, el nombre, la descripción, de
 * qué partes está hecha y el panel para personalizarla. En escritorio entra
 * todo en una pantalla; en el celular va uno debajo del otro. El título, el
 * texto y los controles entran con un fade cuando la sección llega arriba; el
 * visor 3D no se anima. En escritorio se queda quieta un instante al llegar.
 *
 * Todo en blanco, negro y grises; el único color libre es el que se elige
 * para la pieza, y queda dentro del visor.
 */
export default function PiezasSeccion() {
  const raiz = useRef(null)
  const [cerca, setCerca] = useState(false) // alguna vez estuvo cerca: se monta el visor
  const [visible, setVisible] = useState(false) // está en pantalla ahora: corre el dibujo
  const [llego, setLlego] = useState(false) // ya subió hasta la parte de arriba: entran los textos
  const [actual, setActual] = useState(0)
  const [estado, setEstado] = useState(PERSONALIZACION_INICIAL)
  const [composiciones, setComposiciones] = useState({})
  const conMovimiento = !useMedia('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const el = raiz.current
    const cercano = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), {
      rootMargin: `${VISOR_PIEZAS.adelanto}px 0px`,
    })
    const enPantalla = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    const arriba = new IntersectionObserver(([e]) => e.isIntersecting && setLlego(true), { rootMargin: '0px 0px -65% 0px' })
    arriba.observe(el)
    cercano.observe(el)
    enPantalla.observe(el)
    return () => {
      cercano.disconnect()
      enPantalla.disconnect()
      arriba.disconnect()
    }
  }, [])

  const ir = useCallback((n) => setActual((a) => (a + n + N) % N), [])

  // Flechas del teclado, mientras la sección está en pantalla (no dentro de un campo).
  useEffect(() => {
    if (!visible) return
    const alTeclear = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.target.closest?.('input, textarea, select, [role=slider], [role=radio]')) return
      e.preventDefault()
      ir(e.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [visible, ir])

  const alComponer = useCallback((id, datos) => setComposiciones((c) => (c[id] ? c : { ...c, [id]: datos })), [])
  const alCambiar = useCallback((grupo, cambios) => setEstado((e) => ({ ...e, [grupo]: { ...e[grupo], ...cambios } })), [])

  const pieza = piezas3d[actual]
  const datos = composiciones[pieza.id]

  const visto = llego ? '' : undefined

  return (
    <div>
      <section
        ref={raiz}
        id="configuraciones" aria-labelledby="configuraciones-titulo"
        className="flex flex-col bg-paper px-margen pb-10 pt-8 text-ink md:sticky md:top-[var(--alto-nav)] md:h-[calc(100svh-var(--alto-nav))] md:min-h-[600px] md:pb-6"
      >
        <h2 id="configuraciones-titulo" data-visto={visto} className="entra entra--fade m-0 shrink-0 font-display text-[length:clamp(36px,4.4vw,72px)] font-bold leading-[0.95] tracking-[-0.03em]">
          {T.titulo}
        </h2>

        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-8 md:mt-6 md:flex-row md:gap-10">
          {/* La ruleta y sus controles */}
          <div className="flex min-h-0 flex-col md:flex-1">
            <div className="relative h-[56svh] min-h-[300px] w-full md:h-auto md:flex-1">
              {!cerca && <EsperaVisor texto={T.cargando} />}
              {cerca && (
                <Suspense fallback={<EsperaVisor texto={T.cargando} />}>
                  <VisorPieza
                    actual={actual}
                    alIr={ir}
                    visible={visible}
                    conMovimiento={conMovimiento}
                    estado={estado}
                    alComponer={alComponer}
                  />
                </Suspense>
              )}
            </div>
            <div data-visto={visto} className="entra entra--fade flex shrink-0 items-center justify-between gap-4 border-t border-ink pt-3">
              <p className="m-0 font-mono text-texto" aria-live="polite">
                {dos(actual)} / {N}
                <span className="sr-only">: {pieza.nombre}</span>
              </p>
              <div className="flex">
                <Flecha etiqueta={T.anterior} signo="←" onClick={() => ir(-1)} />
                <Flecha etiqueta={T.siguiente} signo="→" onClick={() => ir(1)} />
              </div>
            </div>
          </div>

          {/* El texto y la personalización */}
          <div data-visto={visto} className="entra entra--fade flex min-h-0 flex-col md:w-[clamp(300px,28vw,400px)] md:shrink-0">
            <div className="min-h-0 flex-1 md:overflow-y-auto md:pr-2">
              <h3 className="m-0 font-display text-subtitulo font-bold">{pieza.nombre}</h3>
              <p className="m-0 mt-2 text-texto">{pieza.descripcion}</p>

              {datos && (
                <div className="mt-4">
                  <p className="m-0 text-nota text-gris">{T.composicion}</p>
                  <ul className="m-0 mt-1 list-none p-0 font-mono text-nota">
                    {datos.composicion.map((c) => (
                      <li key={c.nombre}>
                        {c.nombre} × {c.cantidad}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6">
                <PanelPieza
                  estado={estado}
                  alCambiar={alCambiar}
                  tiene={datos?.tiene ?? null}
                  alRestablecer={() => setEstado(PERSONALIZACION_INICIAL)}
                />
              </div>
            </div>

            <Link
              to={RUTAS.generar}
              className="mt-4 flex min-h-[48px] shrink-0 items-center justify-center border border-ink bg-ink px-6 py-2 text-center text-boton font-bold text-paper transition-colors duration-150 hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink"
            >
              {T.verEnSala}
            </Link>
          </div>
        </div>
      </section>
      {/* El recorrido de la pausa: la sección se queda quieta mientras pasa. */}
      <div aria-hidden="true" className="hidden md:block" style={{ height: PAUSA_CONFIGURACIONES }} />
    </div>
  )
}

function Flecha({ etiqueta, signo, onClick }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      className="flex h-11 w-11 items-center justify-center border border-ink bg-paper text-subtitulo leading-none text-ink transition-colors duration-150 first:border-r-0 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
    >
      {signo}
    </button>
  )
}
