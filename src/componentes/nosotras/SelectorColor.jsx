import { useEffect, useRef, useState } from 'react'
import { muestras, piezas3dTextos as T } from '../../content/piezas3d'

/**
 * SELECTOR DE COLOR — como el de una app de diseño, sin librerías:
 * cuadro de saturación/brillo, barra de matiz, código hex y gotero (si el
 * navegador lo tiene). Arriba, las muestras rápidas neutras.
 *
 * Es la única parte del sitio donde se puede elegir cualquier color, y queda
 * limitada al visor de piezas.
 *
 *   valor    → '#rrggbb'
 *   alCambiar → se llama con el color nuevo mientras se arrastra
 */

// ── Conversión hex ↔ HSV (h 0–360, s y v 0–1) ──
const aHsv = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
  }
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max }
}

const aHex = ({ h, s, v }) => {
  const f = (n) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return `#${[f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

const esHex = (s) => /^#[0-9a-f]{6}$/i.test(s)
const entre = (x) => Math.max(0, Math.min(1, x))

export function Muestras({ valor, alCambiar }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {muestras.map((m) => (
        <button
          key={m.color}
          type="button"
          title={m.nombre}
          aria-label={m.nombre}
          aria-pressed={valor.toLowerCase() === m.color}
          onClick={() => alCambiar(m.color)}
          className={`h-7 w-7 border border-ink/40 ${valor.toLowerCase() === m.color ? 'outline outline-2 outline-offset-2 outline-ink' : ''}`}
          style={{ background: m.color }}
        />
      ))}
    </div>
  )
}

export default function SelectorColor({ valor, alCambiar }) {
  // El matiz se guarda aparte: con gris (s = 0) se perdería al convertir.
  const [hsv, setHsv] = useState(() => aHsv(valor))
  const [texto, setTexto] = useState(valor)
  const ultimo = useRef(valor)

  // Si el color cambia desde afuera (muestra, restablecer), se sincroniza.
  useEffect(() => {
    if (valor.toLowerCase() === ultimo.current.toLowerCase()) return
    ultimo.current = valor
    setHsv((h) => {
      const n = aHsv(valor)
      return n.s === 0 || n.v === 0 ? { ...n, h: h.h } : n
    })
    setTexto(valor)
  }, [valor])

  const cambiar = (nuevo) => {
    setHsv(nuevo)
    const hex = aHex(nuevo)
    ultimo.current = hex
    setTexto(hex)
    alCambiar(hex)
  }

  const arrastrar = (calcular) => (e) => {
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const mover = (ev) => calcular(el.getBoundingClientRect(), ev)
    mover(e)
    const soltar = () => {
      el.removeEventListener('pointermove', mover)
      el.removeEventListener('pointerup', soltar)
      el.removeEventListener('pointercancel', soltar)
    }
    el.addEventListener('pointermove', mover)
    el.addEventListener('pointerup', soltar)
    el.addEventListener('pointercancel', soltar)
  }

  const enCuadro = (e) =>
    arrastrar((r, ev) =>
      cambiar({ h: hsv.h, s: entre((ev.clientX - r.left) / r.width), v: 1 - entre((ev.clientY - r.top) / r.height) }),
    )(e)
  const enMatiz = (e) => arrastrar((r, ev) => cambiar({ ...hsv, h: entre((ev.clientX - r.left) / r.width) * 359.9 }))(e)

  // Teclado: flechas sobre el cuadro y la barra.
  const teclaCuadro = (e) => {
    const paso = e.shiftKey ? 0.1 : 0.02
    const d = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] }[e.key]
    if (!d) return
    e.preventDefault()
    cambiar({ h: hsv.h, s: entre(hsv.s + d[0]), v: entre(hsv.v + d[1]) })
  }
  const teclaMatiz = (e) => {
    const paso = e.shiftKey ? 20 : 4
    const d = { ArrowLeft: -paso, ArrowDown: -paso, ArrowRight: paso, ArrowUp: paso }[e.key]
    if (!d) return
    e.preventDefault()
    cambiar({ ...hsv, h: (hsv.h + d + 360) % 360 })
  }

  const gotero = typeof window !== 'undefined' && 'EyeDropper' in window
  const usarGotero = async () => {
    try {
      const { sRGBHex } = await new window.EyeDropper().open()
      if (esHex(sRGBHex)) cambiar({ ...aHsv(sRGBHex), h: aHsv(sRGBHex).s ? aHsv(sRGBHex).h : hsv.h })
    } catch {
      // La persona canceló el gotero.
    }
  }

  return (
    <div className="mt-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label={T.saturacion}
        aria-valuetext={`${Math.round(hsv.s * 100)} %, ${Math.round(hsv.v * 100)} %`}
        onPointerDown={enCuadro}
        onKeyDown={teclaCuadro}
        className="relative h-32 w-full cursor-crosshair touch-none border border-ink/40"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
        />
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label={T.matiz}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        onPointerDown={enMatiz}
        onKeyDown={teclaMatiz}
        className="relative mt-2 h-3.5 w-full cursor-ew-resize touch-none border border-ink/40"
        style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-5 w-2 -translate-x-1/2 -translate-y-1/2 border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
          style={{ left: `${(hsv.h / 360) * 100}%` }}
        />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <span aria-hidden="true" className="h-8 w-8 shrink-0 border border-ink/40" style={{ background: valor }} />
        <input
          type="text"
          aria-label={T.hex}
          value={texto}
          spellCheck={false}
          maxLength={7}
          onChange={(e) => {
            const v = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`
            setTexto(v)
            if (esHex(v)) {
              const n = aHsv(v)
              cambiar(n.s === 0 || n.v === 0 ? { ...n, h: hsv.h } : n)
            }
          }}
          onBlur={() => setTexto(valor)}
          className="h-8 w-full min-w-0 border border-ink/40 bg-paper px-2 font-mono text-nota uppercase text-ink"
        />
        {gotero && (
          <button
            type="button"
            onClick={usarGotero}
            aria-label={T.gotero}
            title={T.gotero}
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-ink/40 hover:bg-ink hover:text-paper"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M10.5 2.5l3 3-1.5 1.5-3-3zM9 4L3 10l-.5 3.5L6 13l6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
