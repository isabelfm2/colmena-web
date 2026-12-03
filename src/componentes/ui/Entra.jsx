import { useEffect, useRef } from 'react'
import '../../styles/entra.css'

// Un solo observador para todo el sitio.
let observador
function observar(el) {
  if (!('IntersectionObserver' in window)) {
    el.dataset.visto = ''
    return undefined
  }
  observador ??= new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue
        // Una sola vez: queda marcado y se deja de mirar.
        e.target.dataset.visto = ''
        observador.unobserve(e.target)
      }
    },
    { threshold: 0.1 },
  )
  observador.observe(el)
  return () => observador.unobserve(el)
}

/**
 * ENTRA — lo que envuelve aparece cuando llega a la pantalla.
 *
 *   desde → 'sube' | 'izq' | 'der' | 'fade'
 *   orden → posición dentro de su grupo (0, 1, 2…): escalona la entrada
 *   como  → etiqueta HTML ('div' por defecto)
 *
 * Distancias, duración y escalonado: src/styles/entra.css.
 */
export default function Entra({ como: Etiqueta = 'div', desde = 'sube', orden = 0, className = '', style, children, ...resto }) {
  const ref = useRef(null)
  useEffect(() => observar(ref.current), [])
  return (
    <Etiqueta ref={ref} className={`entra entra--${desde} ${className}`} style={{ '--orden': orden, ...style }} {...resto}>
      {children}
    </Etiqueta>
  )
}
