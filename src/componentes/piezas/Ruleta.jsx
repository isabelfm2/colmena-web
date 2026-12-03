import { useEffect, useRef, useState } from 'react'
import ImagenPieza from './ImagenPieza'
import { piezasTextos } from '../../content/paginas'
import '../../styles/ruleta.css'

/** Cuántos px hay que arrastrar para que la ruleta pase de pieza. */
const UMBRAL_ARRASTRE = 40

const resto = (a, n) => ((a % n) + n) % n

/**
 * RULETA — las piezas puestas en un círculo: la activa al frente, grande, y
 * las demás a los costados, más chicas, rotadas y apagadas. Se mueve con las
 * flechas, el teclado, arrastrando, tocando una pieza del costado o los puntos.
 * Tamaños, ángulos y transición: src/styles/ruleta.css.
 *
 *   vuelta   → cuántos pasos giró (puede pasar del total o ser negativo)
 *   alGirar  → se llama con la cantidad de pasos a girar
 *   children → lo que va encima de la pieza del frente (puntos y cartelitos)
 */
export default function Ruleta({ piezas, vuelta, alGirar, children }) {
  const n = piezas.length
  const activa = resto(vuelta, n)
  const paso = 360 / n
  const inicio = useRef(null)
  const arrastro = useRef(false)
  const [agarrada, setAgarrada] = useState(false)

  /** El camino más corto hasta la pieza i. */
  const irA = (i) => alGirar(resto(i - activa + Math.floor(n / 2), n) - Math.floor(n / 2))

  // Flechas del teclado (salvo que se esté escribiendo en un campo).
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      alGirar(e.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alGirar])

  // Arrastre y swipe con pointer events.
  const alApoyar = (e) => {
    arrastro.current = false
    inicio.current = { x: e.clientX, y: e.clientY }
  }
  const alMover = (e) => {
    if (!inicio.current || arrastro.current) return
    const dx = e.clientX - inicio.current.x
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - inicio.current.y)) return
    arrastro.current = true
    setAgarrada(true)
    // Así el arrastre sigue aunque el puntero salga de la escena.
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* Sin captura el arrastre funciona igual mientras no se salga. */
    }
  }
  const alSoltar = (e) => {
    if (inicio.current && arrastro.current) {
      const dx = e.clientX - inicio.current.x
      if (Math.abs(dx) >= UMBRAL_ARRASTRE) alGirar(dx < 0 ? 1 : -1)
    }
    inicio.current = null
    setAgarrada(false)
  }
  const cancelar = () => {
    inicio.current = null
    setAgarrada(false)
  }
  // El click que llega al final de un arrastre no elige nada.
  const frenarClick = (e) => {
    if (!arrastro.current) return
    arrastro.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={piezasTextos.carrusel} className="ruleta">
      <div
        className="ruleta-escena"
        data-agarrada={agarrada || undefined}
        onPointerDown={alApoyar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={cancelar}
        onClickCapture={frenarClick}
      >
        <div className="ruleta-circulo">
          {piezas.map((p, i) => {
            // Sin reducir a una vuelta: así la transición gira siempre para el lado correcto.
            const giro = (i - vuelta) * paso
            // El mismo ángulo, entre -180 y 180: para qué lado mira la pieza.
            const cara = resto(giro + 180, 360) - 180
            const alFrente = i === activa
            const atras = Math.cos((giro * Math.PI) / 180) < -0.1
            return (
              <button
                key={p.id}
                type="button"
                className="ruleta-pieza"
                data-lugar={alFrente ? 'frente' : atras ? 'atras' : 'costado'}
                style={{ '--giro': `${giro}deg`, '--cara': `${cara}deg` }}
                onClick={alFrente ? undefined : () => irA(i)}
                // Con teclado se usan las flechas y los puntos.
                tabIndex={-1}
                aria-hidden={!alFrente || undefined}
                aria-disabled={alFrente || undefined}
                aria-label={`${p.nombre}, ${p.codigo}`}
              >
                <ImagenPieza pieza={p} />
              </button>
            )
          })}
        </div>
        {/* Se vuelve a montar con cada pieza: aparece cuando la ruleta termina de girar. */}
        <div key={piezas[activa].id} className="ruleta-capa">
          {children}
        </div>
      </div>

      {n > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4 md:gap-8">
          <Flecha etiqueta={piezasTextos.anterior} signo="←" onClick={() => alGirar(-1)} />
          <ul className="m-0 flex list-none p-0">
            {piezas.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-label={piezasTextos.ver(p.nombre)}
                  aria-current={i === activa || undefined}
                  onClick={() => irA(i)}
                  className="ruleta-indicador"
                />
              </li>
            ))}
          </ul>
          <Flecha etiqueta={piezasTextos.siguiente} signo="→" onClick={() => alGirar(1)} />
        </div>
      )}
    </div>
  )
}

function Flecha({ etiqueta, signo, onClick }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      className="h-12 w-12 shrink-0 border-2 border-ink text-subtitulo transition-colors duration-150 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
    >
      {signo}
    </button>
  )
}
