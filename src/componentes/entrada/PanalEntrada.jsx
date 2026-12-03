import { useLayoutEffect, useRef } from 'react'
import { ENTRADA } from '../../config/entrada'
import { avanceArista } from '../../lib/aperturaLogo'

/**
 * La grilla de fondo de la entrada: líneas de 1 px, negras y casi
 * transparentes. Detrás del logo y la frase no hay grilla; aparece de a poco al
 * alejarse y llega a su opacidad plena en los bordes (la máscara viene de
 * lib/panalEntrada.ts). Es decoración: no recibe clicks ni lleva cruces.
 *
 * Se dibuja arista por arista, desde el logo hacia afuera, con el reloj de la
 * apertura (AperturaLogo): la página llama a `pintaRef.current(t)` en cada
 * cuadro. Las líneas ya vienen ordenadas de cerca a lejos.
 *
 *   tRef     → el último instante pintado (para que las líneas nuevas arranquen bien)
 *   pintaRef → acá se deja la función que pinta un instante
 */
export default function PanalEntrada({ lineas, ancho, alto, mascara, tRef, pintaRef }) {
  const trazos = useRef([])

  useLayoutEffect(() => {
    const n = lineas.length
    const previo = new Float32Array(n).fill(-1)
    const pinta = (t) => {
      for (let j = 0; j < n; j++) {
        const a = avanceArista(t, j, n)
        if (a === previo[j]) continue
        previo[j] = a
        trazos.current[j]?.setAttribute('stroke-dashoffset', String(1 - a))
      }
    }
    pintaRef.current = pinta
    pinta(tRef.current)
    return () => {
      pintaRef.current = null
    }
  }, [lineas, tRef, pintaRef])

  return (
    <svg
      aria-hidden="true"
      width={ancho}
      height={alto}
      viewBox={`0 0 ${ancho} ${alto}`}
      className="pointer-events-none absolute inset-0"
      style={{ WebkitMaskImage: mascara, maskImage: mascara }}
    >
      <g fill="none" stroke="var(--ink)" strokeOpacity={ENTRADA.grilla.opacidad} strokeWidth="1">
        {lineas.map((l, i) => (
          <path key={i} ref={(e) => { trazos.current[i] = e }} d={l.d} pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
        ))}
      </g>
    </svg>
  )
}
