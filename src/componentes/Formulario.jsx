import { useEffect, useRef } from 'react'
import capa from '../figma/formulario/capa.svg?raw'
import interior from '../figma/formulario/interior.svg?raw'
import campo from '../figma/formulario/campo.svg?raw'
import boton from '../figma/formulario/boton.svg?raw'
import Encabezado from './Encabezado'

/**
 * El formulario de "iniciar sesión" (frame FORMULARIO 1 de Figma).
 *
 * Aparece cuando se aprieta QUIERO GENERAR MI EXPERIENCIA (header) o el
 * hexágono GENERAR EXPERIENCIA (trama).
 *
 * Todas las medidas están en las unidades del frame de Figma (1440 ×
 * 1024) y se pasan a píxeles con --u, que es cuánto mide una unidad en
 * esta pantalla: la que entre mejor, ancho o alto. Así el formulario
 * escala entero, igual que en Figma, sin deformarse.
 *
 * Los campos de email y contraseña se pueden completar. Por ahora el
 * botón no manda nada a ningún lado.
 *
 * Se cierra con Escape o apretando el logo del header (el mismo header
 * del último encuadre, pero solo con el logo).
 */

// Pasa una medida de Figma a píxeles de pantalla.
const px = (n) => `calc(${n} * var(--u))`

// Un dibujo exportado de Figma, ubicado por su caja en el frame.
function Dibujo({ svg, x, y, ancho, alto }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
      style={{ left: px(x), top: px(y), width: px(ancho), height: px(alto) }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

export default function Formulario({ alCerrar }) {
  const email = useRef(null)

  // Al abrir: el foco va al primer campo. Al cerrar: vuelve a lo que
  // lo tenía antes (el botón que abrió el formulario).
  useEffect(() => {
    const anterior = document.activeElement
    email.current?.focus()
    return () => anterior?.focus?.()
  }, [])

  // Escape cierra.
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  // Mientras está abierto, la página de abajo no scrollea.
  const fondo = useRef(null)
  useEffect(() => {
    const nodo = fondo.current
    if (!nodo) return
    const frenar = (e) => e.preventDefault()
    nodo.addEventListener('wheel', frenar, { passive: false })
    nodo.addEventListener('touchmove', frenar, { passive: false })
    return () => {
      nodo.removeEventListener('wheel', frenar)
      nodo.removeEventListener('touchmove', frenar)
    }
  }, [])

  const campoBase =
    'absolute m-0 border-0 bg-transparent p-0 font-display text-ink outline-none ' +
    'placeholder:font-extralight placeholder:text-gris'

  return (
    <div
      ref={fondo}
      role="dialog"
      aria-modal="true"
      aria-label="Iniciar sesión"
      className="fixed inset-0 z-formulario flex items-center justify-center overflow-hidden bg-paper motion-safe:animate-aparecer"
      // --u: píxeles que mide una unidad de Figma en esta pantalla.
      style={{ '--u': 'min(100vw / 1440, 100vh / 1024)' }}
    >
      {/* El mismo header que en el último encuadre de la secuencia, pero
          solo con el logo: sirve para volver al inicio. Va de lado a lado
          de la pantalla, no adentro del formulario. */}
      <Encabezado soloLogo alVolver={alCerrar} />

      <div className="relative" style={{ width: px(1440), height: px(1024) }}>
        {/* El marco de postal y su interior. */}
        <Dibujo svg={capa} x={73} y={125} ancho={1295} alto={774.668} />
        <Dibujo svg={interior} x={105} y={157} ancho={1225.5} alto={709.5} />

        <form
          // Por ahora no manda nada a ningún lado.
          onSubmit={(e) => e.preventDefault()}
          noValidate
        >
          {/* Campos. El dibujo va abajo y el campo real arriba. */}
          <Dibujo svg={campo} x={593} y={396} ancho={254} alto={33} />
          <label htmlFor="formulario-email" className="sr-only">
            Email
          </label>
          <input
            ref={email}
            id="formulario-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email"
            className={campoBase}
            style={{
              left: px(607),
              top: px(396),
              width: px(226),
              height: px(33),
              fontSize: px(12),
            }}
          />

          <Dibujo svg={campo} x={593} y={441} ancho={254} alto={33} />
          <label htmlFor="formulario-clave" className="sr-only">
            Contraseña
          </label>
          <input
            id="formulario-clave"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Contraseña"
            className={campoBase}
            style={{
              left: px(607),
              top: px(441),
              width: px(226),
              height: px(33),
              fontSize: px(12),
            }}
          />

          {/* Botón. */}
          <Dibujo svg={boton} x={593} y={508} ancho={254} alto={33} />
          <button
            type="submit"
            className="absolute m-0 border-0 bg-transparent p-0 font-display text-ink transition-opacity duration-200 hover:opacity-60 focus-visible:opacity-60"
            style={{
              left: px(593),
              top: px(508),
              width: px(254),
              height: px(33),
              fontSize: px(12),
            }}
          >
            Iniciar sesión
          </button>

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="absolute text-center font-display font-extralight text-ink transition-opacity duration-200 hover:opacity-60"
            style={{
              left: px(570),
              top: px(556),
              width: px(300),
              fontSize: px(10),
            }}
          >
            ¿Olvidaste tu contraseña?
          </a>
        </form>

        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="absolute text-center font-display text-ink transition-opacity duration-200 hover:opacity-60"
          style={{ left: px(570), top: px(611), width: px(300), fontSize: px(12) }}
        >
          ¿No tenés cuenta? Registrate
        </a>
      </div>
    </div>
  )
}
