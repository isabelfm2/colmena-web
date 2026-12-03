import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MAPA_ESPACIOS } from '../../config/mapaEspacios'
import { espacios as T } from '../../content/espacios'
import { tipoMemoriaPorId } from '../../content/tiposMemoria'
import { planoMapa, puntosHex, RENGLON, TEXTO_ROTULO } from '../../lib/mapaEspacios'
import '../../styles/mapaEspacios.css'

const { losa, sube, subeElegido, lados, atenuado, sinElegir } = MAPA_ESPACIOS

/** El color de una cara lateral: el de arriba mezclado con negro. */
const lado = (color, porcentaje) => `color-mix(in srgb, ${color} ${porcentaje}%, #000)`

const GRIS = 'var(--gris-claro)'

/**
 * EL MAPA DE ESPACIOS — un suelo parcial de panal en perspectiva y, sobre él, una
 * columna de losas por espacio: la base gris y una losa del color de su
 * categoría por cada activación vigente. Cada columna es un botón.
 *
 *   espacios      → [{ id, nombre, lat, lng }] (no cambia con los filtros)
 *   agenda        → { [id del espacio]: { vigentes: [activación] } }
 *   filtro        → 'todas' o el id de una categoría (lo demás se atenúa)
 *   elegido       → id del espacio abierto en el panel (o null)
 *   alElegir      → se llama con el id
 *   alCerrar      → clic en el fondo del mapa
 *
 * Llena el espacio de su contenedor. Si el mapa no entra (pantallas chicas),
 * se desplaza: con el dedo, con las barras o arrastrando con el mouse.
 */
export default function MapaEspacios({ espacios, agenda, filtro, elegido, alElegir, alCerrar }) {
  const marco = useRef(null)
  const arrastre = useRef(null)
  const movido = useRef(false)
  const [medida, setMedida] = useState(null)
  const [encima, setEncima] = useState(null)
  const [arrastrando, setArrastrando] = useState(false)

  useLayoutEffect(() => {
    const medir = () => {
      const r = marco.current.getBoundingClientRect()
      setMedida((m) => (m && m.W === r.width && m.H === r.height ? m : { W: r.width, H: r.height }))
    }
    medir()
    const o = new ResizeObserver(medir)
    o.observe(marco.current)
    return () => o.disconnect()
  }, [])

  // Las posiciones solo dependen del tamaño: no se recalculan al cambiar filtros o fechas.
  const plano = useMemo(() => (medida ? planoMapa(medida.W, medida.H, espacios) : null), [medida, espacios])
  const porId = useMemo(() => Object.fromEntries(espacios.map((e) => [e.id, e])), [espacios])

  // Arrastrar con el mouse para recorrer el mapa cuando no entra (con el dedo ya se desplaza solo).
  const apoyar = (ev) => {
    if (ev.pointerType !== 'mouse' || ev.button !== 0) return
    const el = marco.current.firstChild
    movido.current = false
    arrastre.current = { x: ev.clientX, y: ev.clientY, l: el.scrollLeft, t: el.scrollTop, id: ev.pointerId }
  }
  const mover = (ev) => {
    const a = arrastre.current
    if (!a || a.id !== ev.pointerId) return
    const dx = ev.clientX - a.x
    const dy = ev.clientY - a.y
    if (!movido.current && Math.hypot(dx, dy) < 5) return
    movido.current = true
    setArrastrando(true)
    const el = marco.current.firstChild
    el.scrollLeft = a.l - dx
    el.scrollTop = a.t - dy
  }
  const soltar = () => {
    arrastre.current = null
    setArrastrando(false)
  }
  const elegir = (id) => {
    if (!movido.current) alElegir(id)
  }

  return (
    <div ref={marco} className="absolute inset-0">
      <div
        className={`absolute inset-0 overflow-auto ${arrastrando ? 'cursor-grabbing' : ''}`}
        onPointerDown={apoyar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
      >
        {plano && (
          <svg
            width={Math.max(medida.W, plano.ancho)}
            height={Math.max(medida.H, plano.alto)}
            role="group"
            aria-label={T.mapaDescripcion}
            className="block"
          >
            {/* Clic en el vacío: vuelve al estado inicial del panel. */}
            <rect
              width="100%"
              height="100%"
              fill="transparent"
              onClick={() => {
                if (!movido.current) alCerrar()
              }}
            />

            {/* El suelo: solo unas celdas, que se desvanecen hacia los bordes */}
            <g aria-hidden="true" fill="none" stroke="var(--ink)" strokeWidth="1" pointerEvents="none">
              {plano.celdas.map((c, i) => (
                <polygon
                  key={i}
                  points={puntosHex(c.cx, c.cy, plano.radio, plano.aplastado)}
                  strokeOpacity={c.opacidad}
                  strokeDasharray={c.punteada ? '2 5' : undefined}
                  strokeLinecap="round"
                />
              ))}
              {plano.cruces.map((c, i) => {
                const m = 3.5
                return <path key={i} d={`M${c.x - m} ${c.y}H${c.x + m}M${c.x} ${c.y - m}V${c.y + m}`} strokeOpacity={Math.min(1, c.opacidad * 2.2)} />
              })}
            </g>

            {/* Las columnas, de atrás hacia adelante */}
            {[...plano.espacios]
              .sort((a, b) => a.cy - b.cy)
              .map((u, orden) => {
                const e = { ...porId[u.id], vigentes: agenda[u.id].vigentes }
                const esElegido = elegido === u.id
                const levantada = encima === u.id || esElegido
                const coincide = (a) => filtro === 'todas' || a.categoria === filtro
                // Con filtro, una columna sin ninguna activación de esa categoría se apaga entera.
                const apagada = filtro !== 'todas' && !e.vigentes.some(coincide)
                // Con un espacio elegido, los demás se atenúan un poco.
                const opacidad = (apagada ? atenuado : 1) * (elegido && !esElegido ? sinElegir : 1)
                const r = plano.radio * MAPA_ESPACIOS.prisma
                const k = plano.aplastado
                const e0 = plano.escala
                const alturaBase = (e.vigentes.length ? losa.base : losa.baseSola) * e0
                // Cada losa: [color de arriba, apagada?, alto]
                const losas = [
                  { color: GRIS, apagada: false, alto: alturaBase },
                  ...e.vigentes.map((a) => ({ color: tipoMemoriaPorId(a.categoria)?.color ?? GRIS, apagada: !coincide(a), alto: losa.activacion * e0 })),
                ]
                const trazo = esElegido ? { stroke: 'var(--ink)', strokeWidth: 2, strokeLinejoin: 'round' } : null
                let piso = 0
                return (
                  <g
                    key={u.id}
                    className="mapa-columna"
                    style={{ '--demora': `${orden * MAPA_ESPACIOS.entrada.escalon}ms`, '--dur': `${MAPA_ESPACIOS.entrada.duracion}ms` }}
                  >
                    <g
                      role="button"
                      tabIndex={0}
                      aria-label={T.columna(e.nombre, e.vigentes.length)}
                      aria-pressed={esElegido}
                      data-columna=""
                      className="mapa-columna-btn"
                      style={{ opacity: opacidad, transform: `translateY(${levantada ? -(esElegido ? subeElegido : sube) * e0 : 0}px)` }}
                      onClick={() => elegir(u.id)}
                      onKeyDown={(ev) => {
                        if (ev.key === 'Enter' || ev.key === ' ') {
                          ev.preventDefault()
                          alElegir(u.id)
                        }
                      }}
                      onPointerEnter={() => setEncima(u.id)}
                      onPointerLeave={() => setEncima(null)}
                      onFocus={() => setEncima(u.id)}
                      onBlur={() => setEncima(null)}
                    >
                      {losas.map((l, i) => {
                        const yTop = u.cy - piso - l.alto
                        piso += l.alto
                        const izqLado = [
                          [u.cx - r * 0.866, yTop + 0.5 * r * k],
                          [u.cx, yTop + r * k],
                          [u.cx, yTop + r * k + l.alto],
                          [u.cx - r * 0.866, yTop + 0.5 * r * k + l.alto],
                        ]
                        const derLado = [
                          [u.cx, yTop + r * k],
                          [u.cx + r * 0.866, yTop + 0.5 * r * k],
                          [u.cx + r * 0.866, yTop + 0.5 * r * k + l.alto],
                          [u.cx, yTop + r * k + l.alto],
                        ]
                        const poli = (pts) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')
                        return (
                          <g key={i} style={{ opacity: l.apagada ? atenuado : 1 }}>
                            <polygon points={poli(izqLado)} fill={lado(l.color, lados.izquierda)} {...trazo} />
                            <polygon points={poli(derLado)} fill={lado(l.color, lados.derecha)} {...trazo} />
                            <polygon points={puntosHex(u.cx, yTop, r, k)} fill={l.color} {...(trazo ?? { stroke: 'var(--ink)', strokeOpacity: 0.35, strokeWidth: 0.75 })} />
                          </g>
                        )
                      })}
                      {/* El aro del foco con teclado, sobre la losa de arriba. */}
                      <polygon className="mapa-aro" points={puntosHex(u.cx, u.cy - piso, r + 4, k)} fill="none" />
                    </g>
                    <Rotulo r={u.rotulo} activo={levantada} opacidad={opacidad} />
                  </g>
                )
              })}
          </svg>
        )}
      </div>
    </div>
  )
}

/** El nombre al costado de la columna, en IBM Plex Mono; con el mouse, el foco o al elegirlo, en negrita. */
function Rotulo({ r, activo, opacidad }) {
  return (
    <g aria-hidden="true" className="font-mono" style={{ fontSize: TEXTO_ROTULO, opacity: opacidad }} pointerEvents="none">
      <text x={r.x} y={r.y + TEXTO_ROTULO} textAnchor={r.ancla} fill="var(--ink)" fontWeight={activo ? 700 : 400} stroke="var(--paper)" strokeWidth="4" paintOrder="stroke">
        {r.lineas.map((l, i) => (
          <tspan key={i} x={r.x} dy={i === 0 ? 0 : RENGLON}>
            {l}
          </tspan>
        ))}
      </text>
    </g>
  )
}
