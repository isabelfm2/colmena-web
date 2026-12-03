import { memo, useLayoutEffect, useRef } from 'react'
import { DATA } from '../../lib/aperturaLogo.data'
import { DURACION, pintar } from '../../lib/aperturaLogo'
import '../../styles/aperturaLogo.css'

const LETRAS = [0, 1, 2, 3, 4, 5, 6]

/**
 * LA APERTURA DEL LOGO (prototipos/apertura-logo.html, port fiel).
 *
 * Renderiza el SVG del logo y corre el reloj de la secuencia con
 * requestAnimationFrame: en cada cuadro solo se hace setAttribute (transform,
 * opacity, d, stroke-dashoffset), sin reflows. Los tiempos y las fórmulas están
 * en lib/aperturaLogo.ts. Los dos logos, en lib/aperturaLogo.data.ts.
 *
 *   vista      → { x, y, ancho, alto }: el viewBox, en unidades del escenario de 1600 × 900,
 *                que ubica y escala el logo en la pantalla (lo calcula lib/panalEntrada.ts)
 *   animar     → false: aparece directo el estado final, sin reloj
 *   alTiempo   → (t) cada cuadro (y una vez al empezar): la grilla y los botones se pintan desde afuera
 *
 * Se puede saltar con un clic, una tecla o el scroll (muestra el final de una).
 * Con la pestaña oculta el reloj se pausa; al desmontar se limpia todo.
 */
function AperturaLogo({ vista, animar, alTiempo }) {
  const el = useRef(null)
  const gLetras = useRef([])
  const contornos = useRef([])
  const rellenos = useRef([])
  const guiasA = useRef(null)
  const guiasB = useRef(null)
  const trazosA = useRef([])
  const trazosB = useRef([])
  const aviso = useRef(alTiempo)

  useLayoutEffect(() => {
    aviso.current = alTiempo
  })

  useLayoutEffect(() => {
    const elementos = {
      letras: gLetras.current,
      contornos: contornos.current,
      rellenos: rellenos.current,
      guiasA: guiasA.current,
      guiasB: guiasB.current,
      trazosA: trazosA.current,
      trazosB: trazosB.current,
    }
    const mostrar = (t) => {
      pintar(t, elementos)
      aviso.current?.(t)
    }
    if (!animar) {
      mostrar(DURACION)
      return
    }

    const estado = { terminado: false, raf: 0, t: 0, ultimo: performance.now() }
    mostrar(0)

    const cuadro = (ahora) => {
      estado.raf = 0
      estado.t += (ahora - estado.ultimo) / 1000
      estado.ultimo = ahora
      if (estado.t >= DURACION) return terminar()
      mostrar(estado.t)
      estado.raf = requestAnimationFrame(cuadro)
    }
    const arrancar = () => {
      estado.ultimo = performance.now()
      if (!estado.raf) estado.raf = requestAnimationFrame(cuadro)
    }
    const parar = () => {
      cancelAnimationFrame(estado.raf)
      estado.raf = 0
    }
    // Termina: el estado final, y se sueltan todos los oyentes.
    function terminar() {
      if (estado.terminado) return
      estado.terminado = true
      parar()
      limpiar()
      mostrar(DURACION)
    }
    const alCambiarVisibilidad = () => (document.hidden ? parar() : arrancar())
    const saltar = () => terminar()

    const eventos = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']
    eventos.forEach((e) => window.addEventListener(e, saltar, { passive: true }))
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    function limpiar() {
      eventos.forEach((e) => window.removeEventListener(e, saltar))
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
    }
    if (!document.hidden) arrancar()
    return () => {
      estado.terminado = true
      parar()
      limpiar()
    }
  }, [animar])

  return (
    <svg
      ref={el}
      role="img"
      aria-label="Colmena"
      viewBox={`${vista.x} ${vista.y} ${vista.ancho} ${vista.alto}`}
      className="apertura-logo"
    >
      <g aria-hidden="true">
        {LETRAS.map((i) => (
          <g key={i} ref={(e) => { gLetras.current[i] = e }}>
            <path
              ref={(e) => { contornos.current[i] = e }}
              d={DATA.fa[i]}
              fill="none"
              stroke="#000"
              strokeWidth="7"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              strokeLinejoin="miter"
              opacity="0"
            />
            <path ref={(e) => { rellenos.current[i] = e }} d={DATA.fa[i]} fill="#000" fillRule={i === 1 ? 'evenodd' : undefined} opacity="0" />
          </g>
        ))}
        <g ref={guiasA}>
          {DATA.sa.map((d, j) => (
            <path key={j} ref={(e) => { trazosA.current[j] = e }} d={d} fill="none" stroke="#000" strokeWidth="8" opacity="0" />
          ))}
        </g>
        <g ref={guiasB}>
          {DATA.sb.map((d, j) => (
            <path key={j} ref={(e) => { trazosB.current[j] = e }} d={d} fill="none" stroke="#000" strokeWidth="7" opacity="0" />
          ))}
        </g>
      </g>
    </svg>
  )
}

export default memo(AperturaLogo)
