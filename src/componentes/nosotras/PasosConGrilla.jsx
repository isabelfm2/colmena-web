import { useEffect, useMemo, useRef, useState } from 'react'
import { GRILLA_PASOS as G } from '../../config/nosotras'
import { crucesGrilla, segmentosGrilla } from '../../content/grillaPasos'
import { pasos } from '../../content/nosotras'
import '../../styles/nosotras.css'

const limitar = (x) => Math.min(1, Math.max(0, x))

/**
 * "CÓMO TRABAJAMOS": LOS CUATRO PASOS + UNA SOLA GRILLA CONTINUA.
 *
 * Un único SVG cubre todo el bloque (de "01" al final de lo que se pone adentro,
 * `children`: el botón de cierre). Es decorativo: aria-hidden y sin eventos.
 * Las líneas vienen de src/content/grillaPasos.ts (generadas con semilla fija),
 * ordenadas por su lugar en la diagonal, y se dibujan según el scroll: las
 * sólidas con stroke-dashoffset (pathLength = 1) y las punteadas con opacidad.
 * Un solo listener de scroll (passive) y un requestAnimationFrame. Con "reducir
 * movimiento" la grilla ya está dibujada.
 *
 * El texto de cada paso queda fijo a la izquierda (en escritorio) mientras se
 * recorre su tramo; el siguiente paso lo reemplaza. En celular, apilados.
 */
export default function PasosConGrilla({ children }) {
  const bloque = useRef(null)
  const trazos = useRef([])
  const cruces = useRef([])
  const [medida, setMedida] = useState({ ancho: 0, alto: 0 })

  // El tamaño del bloque (cambia con la ventana y con el alto del texto).
  useEffect(() => {
    const el = bloque.current
    const medir = () => {
      const ancho = Math.round(el.offsetWidth)
      const alto = Math.round(el.offsetHeight)
      setMedida((m) => (m.ancho === ancho && m.alto === alto ? m : { ancho, alto }))
    }
    const observador = new ResizeObserver(medir)
    observador.observe(el)
    medir()
    return () => observador.disconnect()
  }, [])

  // Las líneas en pixeles para este tamaño.
  const lineas = useMemo(() => {
    const { ancho: W, alto: H } = medida
    return segmentosGrilla.map(([x1, y1, x2, y2, punteada, espesor, opacidad, orden]) => ({
      d: `M${(x1 * W).toFixed(1)} ${(y1 * H).toFixed(1)}L${(x2 * W).toFixed(1)} ${(y2 * H).toFixed(1)}`,
      punteada: punteada === 1,
      espesor,
      opacidad,
      orden,
    }))
  }, [medida])
  const cruz = useMemo(() => {
    const { ancho: W, alto: H } = medida
    const b = G.brazoCruz
    return crucesGrilla.map(([x, y, opacidad, orden]) => {
      const px = x * W
      const py = y * H
      return { d: `M${px - b} ${py}H${px + b}M${px} ${py - b}V${py + b}`, opacidad, orden }
    })
  }, [medida])

  // El dibujo avanza con el scroll.
  useEffect(() => {
    if (!medida.alto) return
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const previo = { lineas: new Float32Array(lineas.length).fill(-1), cruz: new Float32Array(cruz.length).fill(-1) }
    const el = bloque.current

    const aplicar = () => {
      // Hasta qué punto del bloque (0 a 1) llegó el dibujo.
      const frente = quieto ? 2 : (window.innerHeight * G.alcance - el.getBoundingClientRect().top) / medida.alto
      lineas.forEach((l, i) => {
        const q = limitar((frente - l.orden) / G.suavidad)
        if (q === previo.lineas[i]) return
        previo.lineas[i] = q
        const t = trazos.current[i]
        if (!t) return
        if (l.punteada) t.setAttribute('opacity', String(q))
        else t.setAttribute('stroke-dashoffset', String(1 - q))
      })
      cruz.forEach((c, i) => {
        const q = limitar((frente - c.orden) / G.suavidad)
        if (q === previo.cruz[i]) return
        previo.cruz[i] = q
        cruces.current[i]?.setAttribute('opacity', String(q))
      })
    }

    const h = { raf: 0 }
    const alMover = () => {
      if (h.raf) return
      h.raf = requestAnimationFrame(() => {
        h.raf = 0
        aplicar()
      })
    }
    aplicar()
    if (!quieto) {
      window.addEventListener('scroll', alMover, { passive: true })
      window.addEventListener('resize', alMover)
    }
    return () => {
      window.removeEventListener('scroll', alMover)
      window.removeEventListener('resize', alMover)
      cancelAnimationFrame(h.raf)
    }
  }, [lineas, cruz, medida.alto])

  return (
    <div ref={bloque} className="relative">
      <svg aria-hidden="true" width={medida.ancho} height={medida.alto} className="pointer-events-none absolute inset-0 z-0 overflow-visible" focusable="false">
        <g fill="none" stroke="var(--ink)">
          {lineas.map((l, i) =>
            l.punteada ? (
              <path key={i} ref={(e) => { trazos.current[i] = e }} d={l.d} opacity="0" strokeWidth={l.espesor} strokeOpacity={l.opacidad} strokeDasharray={G.punteado} />
            ) : (
              <path key={i} ref={(e) => { trazos.current[i] = e }} d={l.d} pathLength="1" strokeDasharray="1" strokeDashoffset="1" strokeWidth={l.espesor} strokeOpacity={l.opacidad} />
            ),
          )}
          {cruz.map((c, i) => (
            <path key={`c${i}`} ref={(e) => { cruces.current[i] = e }} d={c.d} opacity="0" strokeWidth="1" strokeOpacity={c.opacidad} />
          ))}
        </g>
      </svg>

      <div className="relative z-10">
        {pasos.map((p) => (
          <section
            key={p.numero}
            aria-labelledby={`paso-${p.numero}`}
            className="px-margen py-12 md:py-0 md:min-h-[var(--alto-paso)]"
            style={{ '--alto-paso': G.altoPaso }}
          >
            <div className="paso-sticky md:max-w-[45%]">
              <p className="paso-etiqueta">{p.subtitulo}</p>
              <h2 id={`paso-${p.numero}`} className="paso-titulo">
                {p.numero} — {p.titulo}
              </h2>
              <p className="paso-texto">{p.texto}</p>
            </div>
          </section>
        ))}
        {children}
      </div>
    </div>
  )
}
