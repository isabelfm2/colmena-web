// ─────────────────────────────────────────────────────────────
//  FOTO CON PANAL (landing, componentes/FotoPanal.jsx)
//
//  La foto ocupa todo el bloque y arriba va una grilla de panal. Acá se
//  dice qué celdas se usan; las que no figuran dejan ver la foto.
//
//  CÓMO SE CUENTA UNA CELDA
//    fila → 0 es la de arriba (-1 asoma por encima del bloque)
//    col  → 0 es la primera de la izquierda (-1 asoma por la izquierda)
//    Las filas impares van corridas media celda hacia la derecha. Todas las
//    celdas miden lo mismo: no hay posiciones sueltas.
//
//  TIPOS
//    'titulo'   hexágono negro con el título
//    'texto'    hexágono blanco con el párrafo
//    'negro'    macizo negro
//    'blanco'   macizo blanco
//    'punteado' línea punteada con cruces (se ve la foto)
//    'borde'    contorno fino con cruces (se ve la foto)
//
//  foco: qué parte de la foto queda al recortarla (object-position). Al
//  cambiarlo o mover celdas, revisar que no tapen las caras.
// ─────────────────────────────────────────────────────────────

export type TipoCelda = 'titulo' | 'texto' | 'negro' | 'blanco' | 'punteado' | 'borde'

export interface Celda {
  fila: number
  col: number
  tipo: TipoCelda
  /** Arista (0 a 5, en el sentido del reloj desde el vértice de arriba) que no se dibuja: la comparte con un vecino que ya la dibuja. */
  sinArista?: number
}

export interface ComposicionPanal {
  /** Celdas que entran a lo ancho. */
  columnas: number
  /** Filas completas que entran a lo alto. */
  filas: number
  foco: string
  celdas: Celda[]
}

const c = (fila: number, col: number, tipo: TipoCelda): Celda => ({ fila, col, tipo })

export const FOTO_PANAL: Record<'escritorio' | 'tablet' | 'celular', ComposicionPanal> = {
  // Escritorio: 8 columnas × 3 filas (el bloque mide ~36vw de alto). Hay celdas
  // que se salen por los costados (col -1 y col 7 en filas impares quedan a la
  // mitad), otras que cuelgan por debajo de la foto (fila 3 y 4) y algunas sueltas.
  escritorio: {
    columnas: 8,
    filas: 3,
    foco: '50% 45%',
    celdas: [
      c(1, 0, 'titulo'), c(2, 1, 'texto'),
      c(0, 0, 'negro'), c(0, 1, 'punteado'), c(0, 3, 'borde'),
      c(0, 5, 'punteado'), c(0, 6, 'negro'), c(0, 7, 'blanco'),
      c(1, -1, 'negro'), c(1, 5, 'punteado'), c(1, 6, 'borde'), c(1, 7, 'negro'),
      c(2, 0, 'negro'), c(2, 3, 'punteado'), c(2, 5, 'negro'),
      // Su arista de abajo a la izquierda la dibuja el hexágono de "7" (DATOS_PANAL).
      { ...c(2, 7, 'punteado'), sinArista: 3 },
      // Cuelgan por debajo de la foto, en lugares distintos.
      c(3, 4, 'punteado'), c(4, 5, 'negro'),
    ],
  },
  tablet: {
    columnas: 5,
    filas: 4,
    foco: '44% 50%',
    celdas: [
      c(2, 0, 'titulo'), c(3, 0, 'texto'),
      c(0, 0, 'negro'), c(0, 1, 'punteado'), c(0, 3, 'borde'), c(0, 4, 'blanco'),
      c(1, -1, 'negro'), c(1, 1, 'punteado'), c(1, 3, 'negro'), c(1, 4, 'punteado'),
      c(2, 3, 'punteado'), c(2, 4, 'negro'),
      c(3, 2, 'borde'), c(3, 3, 'negro'), c(3, 4, 'blanco'),
    ],
  },
  celular: {
    columnas: 2.5,
    filas: 5,
    foco: '42% 50%',
    celdas: [
      c(0, 0, 'titulo'), c(0, 1, 'negro'), c(0, 2, 'punteado'),
      c(1, -1, 'negro'), c(1, 0, 'punteado'), c(1, 1, 'borde'),
      // En el celular cualquier lugar libre le tapa la cara: el medio queda limpio.
      c(2, 2, 'punteado'),
      c(3, 0, 'texto'), c(3, 1, 'punteado'),
      c(4, 0, 'punteado'), c(4, 1, 'negro'), c(4, 2, 'blanco'),
    ],
  },
}

/**
 * LOS DOS HEXÁGONOS DE DATOS (landing, sección 3, solo escritorio)
 *
 * Siguen el mismo panal que la foto: se nombran con fila y col como las celdas
 * de arriba. "siete" está en la última fila, asomando por debajo de la foto (no
 * hay celda de la foto en ese lugar); "veinticinco" es su vecino inferior
 * derecho, pegado por la arista diagonal.
 */
export const DATOS_PANAL = {
  siete: { fila: 3, col: 6 },
  veinticinco: { fila: 4, col: 7 },
}
