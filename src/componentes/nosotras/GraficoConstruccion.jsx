import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import BotonColaborar from './BotonColaborar'
import { GRAFICO } from '../../config/nosotras'
import { nosotrasTextos } from '../../content/nosotras'
import { tiposMemoria } from '../../content/tiposMemoria'
import { armarPanal, hexagono, planoFinal, radioPara } from '../../lib/panalNosotras'
import '../../styles/nosotras.css'

const [civica, migratoria, artistica] = tiposMemoria.map((t) => t.color)
const RELLENOS = {
  civica,
  migratoria,
  artistica,
  blanco: 'var(--paper)',
  negro: 'var(--ink)',
  gris: 'var(--gris-claro)',
}

const entre = (v) => Math.max(0, Math.min(1, v))
const suave = (a, b, x) => {
  const s = entre((x - a) / (b - a))
  return s * s * (3 - 2 * s)
}

/**
 * GRÁFICO DE CONSTRUCCIÓN — el panal de Nosotras. No tiene animación propia:
 * todo depende de "t" (el avance del scroll), así que se arma al bajar y se
 * desarma al subir.
 *
 *   t          → 0 a 5 (ver src/config/nosotras.ts)
 *   alCostado  → true cuando el texto va a la izquierda (el panal arranca en
 *                el 55 % derecho, al final ocupa todo y lleva el botón)
 *   alEnfocar  → se llama si se llega al botón con el teclado antes del final
 */
export default function GraficoConstruccion({ t, alCostado, alEnfocar }) {
  const caja = useRef(null)
  const [{ W, H }, setMedida] = useState({ W: 0, H: 0 })

  useLayoutEffect(() => {
    const el = caja.current
    const medir = () => {
      const nueva = { W: el.clientWidth, H: el.clientHeight }
      setMedida((m) => (m.W === nueva.W && m.H === nueva.H ? m : nueva))
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    return () => observador.disconnect()
  }, [])

  const R = W ? radioPara(alCostado ? W * 0.55 : W, H) : 0
  const plano = useMemo(() => (R ? planoFinal(W, H, R, alCostado) : null), [W, H, R, alCostado])
  const panal = useMemo(() => (plano ? armarPanal(W, H, R, plano) : null), [W, H, R, plano])

  const abrir = suave(GRAFICO.expansion.desde, GRAFICO.expansion.hasta, t)
  const inicio = alCostado ? W * 0.725 : W / 2
  const cx = inicio + ((plano?.x ?? inicio) - inicio) * abrir
  const cy = H / 2
  const hueco = plano?.hueco
  const conBoton = t >= GRAFICO.boton.desde

  return (
    <div ref={caja} className="grafico relative h-full w-full overflow-hidden">
      {panal && (
        <div role="img" aria-label={nosotrasTextos.graficoDescripcion}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0 block">
            <g className="grafico-grupo" style={{ transform: `translate(${cx}px, ${cy}px)` }}>
              {/* Rellenos, abajo de las líneas */}
              {panal.celdas.map((c) =>
                c.relleno ? (
                  <polygon
                    key={c.clave}
                    points={hexagono(c.x, c.y, R)}
                    className="grafico-relleno"
                    style={{ fill: RELLENOS[c.relleno], opacity: t >= c.desde ? 1 : 0 }}
                  />
                ) : null,
              )}

              {panal.aristas.map((a) => {
                const f = entre((t - a.desde) / GRAFICO.trazo)
                return a.punteada ? (
                  <path key={a.clave} d={a.d} className="grafico-punteada" style={{ opacity: f }} />
                ) : (
                  <path
                    key={a.clave}
                    d={a.d}
                    pathLength="1"
                    className="grafico-linea"
                    // Escondida del todo antes de empezar: el extremo redondeado dejaría un punto.
                    style={{ strokeDashoffset: 1 - f, opacity: f > 0 ? 1 : 0 }}
                  />
                )
              })}

              {panal.cruces.map((c) => (
                <path
                  key={c.clave}
                  d={`M${c.x - 5} ${c.y}H${c.x + 5}M${c.x} ${c.y - 5}V${c.y + 5}`}
                  className="grafico-cruz"
                  style={{ opacity: t >= c.desde ? 1 : 0 }}
                />
              ))}

            </g>
            {hueco && <HexagonoBoton {...hueco} visible={conBoton} />}
          </svg>
        </div>
      )}
      {hueco && (
        <div
          className="absolute flex -translate-x-1/2 -translate-y-1/2 justify-center"
          style={{ left: hueco.x, top: hueco.y, width: hueco.ancho - 16 }}
        >
          <BotonColaborar
            onFocus={conBoton ? undefined : alEnfocar}
            className={`grafico-boton ${conBoton ? '' : 'pointer-events-none opacity-0'}`}
          />
        </div>
      )}
    </div>
  )
}

/** El hexágono grande y vacío donde va el botón, con sus cruces. */
function HexagonoBoton({ x, y, ancho, visible }) {
  const R = ancho / Math.sqrt(3)
  const vertices = hexagono(x, y, R).split(' ').map((v) => v.split(',').map(Number))
  return (
    <g className="grafico-hueco" style={{ opacity: visible ? 1 : 0 }}>
      <polygon points={hexagono(x, y, R)} />
      {vertices.map(([vx, vy]) => (
        <path key={`${vx},${vy}`} d={`M${vx - 6} ${vy}H${vx + 6}M${vx} ${vy - 6}V${vy + 6}`} className="grafico-cruz" />
      ))}
    </g>
  )
}
