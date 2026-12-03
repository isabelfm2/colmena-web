import { getMemoriaColors } from '../../lib/memoria'

// ─────────────────────────────────────────────────────────────
//  FORMA Y COLORES DEL SISTEMA VISUAL
//
//  El hexágono es el módulo del sitio: recorta fotos, arma panales con el
//  contenido y se dibuja con línea punteada y cruces. Nunca como franja o
//  patrón repetido de borde a borde. Los campos y botones son rectos.
// ─────────────────────────────────────────────────────────────

export const FORMA_HEX = 'polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)'
/** Vértice arriba: el de la animación de construcción y de los módulos (ui/Hex). */
export const FORMA_HEX_PUNTA = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)'

/**
 * Los colores del sistema, con el color de texto que va encima de cada uno.
 * Salen de src/styles/tokens.css y de getMemoriaColors (src/lib/memoria.ts).
 * Cada color de categoría lleva SU par de texto (nunca blanco ni negro encima).
 */
const familia = (tipo) => {
  const c = getMemoriaColors(tipo)
  return { fondo: c.principal, texto: c.texto }
}

export const COLORES = {
  ink: { fondo: 'var(--ink)', texto: 'var(--paper)' },
  paper: { fondo: 'var(--paper)', texto: 'var(--ink)' },
  civica: familia('civica'),
  migratoria: familia('migratoria'),
  artistica: familia('artistica'),
}
