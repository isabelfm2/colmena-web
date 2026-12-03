import { useEffect, useRef, useState } from 'react'
import Trama from './Trama'
import { ENCUADRES, TRAMA } from '../datos/encuadres'

// Proporción de los frames de Figma (1440 × 1024).
const PROPORCION = 1440 / 1024

/**
 * Herramienta para elegir encuadres a ojo.
 *
 * No es parte de la web: se abre agregando ?encuadres a la dirección.
 * Arrastrás para mover, rueda para acercar, y te va mostrando los
 * números listos para pegar en src/datos/encuadres.js
 *
 * El recuadro punteado es lo que Figma mostraría. Lo de afuera, más
 * clarito, es el aire de más que vas a ver vos por la proporción de
 * tu pantalla: nunca se corta nada, pero se ve más contexto.
 */
export default function SelectorDeEncuadres() {
  const svg = useRef(null)
  const visor = useRef(null)
  const [vista, setVista] = useState(() => ({ ...ENCUADRES[3] }))
  const [copiado, setCopiado] = useState(false)

  // Aplicamos la vista al SVG.
  useEffect(() => {
    if (!svg.current) return
    svg.current.setAttribute(
      'viewBox',
      `${vista.x} ${vista.y} ${vista.ancho} ${vista.alto}`,
    )
    // Acá siempre mostramos el encuadre entero, para poder ver
    // también el aire de alrededor.
    svg.current.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  }, [vista])

  // Cuántas unidades del dibujo entran en un píxel de pantalla.
  const porPixel = () => {
    const caja = visor.current?.getBoundingClientRect()
    if (!caja) return 1
    const escala = Math.min(caja.width / vista.ancho, caja.height / vista.alto)
    return 1 / escala
  }

  const alArrastrar = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    const k = porPixel()
    const desde = { x: e.clientX, y: e.clientY, vx: vista.x, vy: vista.y }
    const mover = (ev) => {
      setVista((v) => ({
        ...v,
        x: Math.round((desde.vx - (ev.clientX - desde.x) * k) * 10) / 10,
        y: Math.round((desde.vy - (ev.clientY - desde.y) * k) * 10) / 10,
      }))
    }
    const soltar = () => {
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', soltar)
    }
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', soltar)
  }

  const alRueda = (e) => {
    const paso = e.deltaY > 0 ? 1.08 : 1 / 1.08
    setVista((v) => {
      const ancho = Math.max(60, Math.min(TRAMA.ancho * 2, v.ancho * paso))
      const alto = ancho / PROPORCION
      // Acercamos hacia el centro, no hacia la esquina.
      return {
        x: Math.round((v.x + (v.ancho - ancho) / 2) * 10) / 10,
        y: Math.round((v.y + (v.alto - alto) / 2) * 10) / 10,
        ancho: Math.round(ancho * 10) / 10,
        alto: Math.round(alto * 10) / 10,
      }
    })
  }

  const texto =
    `x: ${vista.x},\n    y: ${vista.y},\n    ancho: ${vista.ancho},\n    alto: ${vista.alto},`

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1500)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-paper">
      <div
        ref={visor}
        onPointerDown={alArrastrar}
        onWheel={alRueda}
        className="relative flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
      >
        <Trama ref={svg} />

        {/* El recuadro de lo que mostraría Figma. */}
        <Recuadro visor={visor} vista={vista} />
      </div>

      {/* Panel de abajo */}
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ink/15 px-margen py-4 text-nota">
        <span className="opacity-50">ARRASTRÁ PARA MOVER · RUEDA PARA ACERCAR</span>

        <span className="font-medium">
          x {vista.x} · y {vista.y} · ancho {vista.ancho} · alto {vista.alto}
        </span>

        <button
          type="button"
          onClick={copiar}
          className="border border-ink px-3 py-1 transition-opacity hover:opacity-60"
        >
          {copiado ? 'COPIADO' : 'COPIAR'}
        </button>

        <span className="ml-auto flex gap-x-3">
          {ENCUADRES.map((e, i) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setVista({ x: e.x, y: e.y, ancho: e.ancho, alto: e.alto })}
              className="underline-offset-4 transition-opacity hover:underline hover:opacity-60"
              title={e.nombre}
            >
              {i + 1}
            </button>
          ))}
        </span>
      </div>
    </div>
  )
}

/** Dibuja el borde punteado de lo que entraría en un frame de Figma. */
function Recuadro({ visor, vista }) {
  const [caja, setCaja] = useState(null)

  useEffect(() => {
    const medir = () => {
      const c = visor.current?.getBoundingClientRect()
      if (!c) return
      const escala = Math.min(c.width / vista.ancho, c.height / vista.alto)
      setCaja({
        ancho: vista.ancho * escala,
        alto: vista.alto * escala,
      })
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [visor, vista])

  if (!caja) return null
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-dashed border-ink/40"
      style={{ width: caja.ancho, height: caja.alto }}
    >
      <span className="absolute -top-5 left-0 text-nota text-ink/40">
        LO QUE SE VE EN FIGMA
      </span>
    </div>
  )
}
