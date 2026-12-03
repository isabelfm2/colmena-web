// ─────────────────────────────────────────────────────────────
//  COLORES POR TIPO DE MEMORIA
//
//  getMemoriaColors(tipo) es la única forma de pedir los colores de una
//  memoria: ningún componente escribe colores a mano. Devuelve
//  referencias a las variables de src/styles/tokens.css (por ejemplo
//  "var(--cat-civico)"), así que cambiar un color se hace solo en ese archivo.
//
//  REGLAS (también en tokens.css)
//   - Cada memoria es un par: el principal es el FONDO y el texto es el color
//     que va encima (Artística #DBF58A sobre #EB4B11; Migratoria #DB2A85 sobre
//     #F7F5BC; Cívico-política #7CD0DA sobre #38296E). Nunca blanco ni negro encima.
//   - Sobre blanco o negro, el principal solo si se lee: el crema de Migratoria
//     sobre blanco no se lee (ahí va su magenta o queda de fondo).
//   - Una familia por componente: no mezclar colores de memorias distintas.
// ─────────────────────────────────────────────────────────────

export type TipoMemoria = 'civica' | 'migratoria' | 'artistica'

export interface MemoriaColors {
  /** El fondo de la memoria. */
  principal: string
  /** El color del texto (y de los detalles) que va sobre el principal. */
  texto: string
}

const FAMILIAS: Record<TipoMemoria, MemoriaColors> = {
  civica: { principal: 'var(--cat-civico)', texto: 'var(--cat-civico-texto)' },
  migratoria: { principal: 'var(--cat-migratoria)', texto: 'var(--cat-migratoria-texto)' },
  artistica: { principal: 'var(--cat-artistica)', texto: 'var(--cat-artistica-texto)' },
}

/** Acepta el id de los datos ("civico-politica") o el del sistema de color ("civica"). */
export function tipoCanonico(tipo: string | undefined | null): TipoMemoria | null {
  if (tipo === 'civico-politica' || tipo === 'civica') return 'civica'
  if (tipo === 'migratoria' || tipo === 'artistica') return tipo
  return null
}

export function getMemoriaColors(tipo: string | undefined | null): MemoriaColors {
  return FAMILIAS[tipoCanonico(tipo) ?? 'civica']
}

/**
 * Convierte una referencia "var(--cat-civico)" en su valor real ("#38296E").
 * Sirve para lo que no entiende variables de CSS, como three.js.
 */
export function resolverColor(referencia: string): string {
  const m = /^var\((--[a-z-]+)\)$/.exec(referencia.trim())
  if (!m || typeof document === 'undefined') return referencia
  return getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || referencia
}
