// ─────────────────────────────────────────────────────────────
//  PERILLAS DEL MAPA DE ESPACIOS (componentes/espacios/MapaEspacios.jsx)
//
//  Un suelo parcial de panal en perspectiva y, sobre él, una columna de losas
//  por espacio. Los colores no están acá: salen de src/styles/tokens.css.
//  La proyección y el dibujo están en src/lib/mapaEspacios.ts.
//
//  LA GRILLA SE CUENTA ASÍ (igual que en la foto de la landing)
//    fila → 0 es la de arriba, hacia abajo
//    col  → 0 es la primera de la izquierda
//    Las filas impares van corridas media celda a la derecha.
// ─────────────────────────────────────────────────────────────

export interface Posicion {
  fila: number
  col: number
}
/** Un tramo de celdas de una fila: de la columna `de` a la `a`, las dos incluidas. */
export interface Tramo {
  fila: number
  de: number
  a: number
  /** Dibujado con trazo punteado en lugar de continuo. */
  punteado?: boolean
}

export const MAPA_ESPACIOS = {
  /**
   * El tamaño de una celda (radio, de centro a vértice) lo decide el espacio que
   * hay: entra todo el mapa si puede. Nunca baja de `min` (si no entra, se
   * desplaza arrastrando) ni pasa de `max`. En px.
   */
  celda: { min: 40, max: 96 },

  /** Cuánto se aplasta el plano en vertical (0,5 = proporción 2:1). */
  aplastado: 0.5,

  /** Cuánto de su celda ocupa el prisma (1 = de vértice a vértice). */
  prisma: 0.9,

  /** Alto de las losas, en px, medido con celdas de 52 px de radio; se escala con el tamaño real. */
  losa: { base: 14, baseSola: 8, activacion: 14, referencia: 52 },

  /** Cuánto sube un prisma con el mouse o el teclado, y cuánto el elegido, en px (a 52 px de radio). */
  sube: 6,
  subeElegido: 10,

  /** Tonos de las caras laterales: % del color de la cara de arriba (el resto es negro). */
  lados: { izquierda: 84, derecha: 70 },

  /** Opacidad de lo que no coincide con el filtro de categoría. */
  atenuado: 0.25,
  /** Opacidad de los demás espacios cuando hay uno elegido. */
  sinElegir: 0.6,

  /** La entrada: las columnas suben desde el suelo. `duracion` y `escalon` en ms. */
  entrada: { duracion: 500, escalon: 70 },

  /** Trazo del suelo: opacidad en el centro del dibujo y en los bordes (donde se desvanece). */
  suelo: { centro: 0.22, borde: 0.04, desvanece: 2.5 },
}

// ─────────────────────────────────────────────────────────────
//  LA COMPOSICIÓN: qué celdas se dibujan y dónde está cada espacio
//
//  No se calcula al azar: es esta lista. Las posiciones respetan el mapa de la
//  ciudad (norte arriba, el río a la derecha) pero con aire entre los espacios.
// ─────────────────────────────────────────────────────────────

/** Tamaño del mundo en celdas. */
export const MUNDO = { columnas: 7, filas: 11 }

/** Dónde apoya cada espacio (id del catálogo). Si aparece uno nuevo, se ubica solo por sus coordenadas. */
export const POSICIONES: Record<string, Posicion> = {
  'centro-cultural-recoleta': { fila: 0, col: 2 },
  'centro-cultural-borges': { fila: 2, col: 4 },
  'ciudad-cultural-konex': { fila: 3, col: 0 },
  'palacio-libertad': { fila: 4, col: 5 },
  'museo-de-arte-moderno': { fila: 6, col: 5 },
  'usina-del-arte': { fila: 8, col: 6 },
  proa: { fila: 10, col: 5 },
}

/** Las celdas del suelo: unos tramos alrededor de los espacios y otros sueltos. Las celdas de los espacios se agregan solas. */
export const SUELO: Tramo[] = [
  { fila: 0, de: 1, a: 3 },
  { fila: 0, de: 5, a: 5, punteado: true },
  { fila: 1, de: 1, a: 3 },
  { fila: 2, de: 3, a: 5 },
  { fila: 2, de: 0, a: 0, punteado: true },
  { fila: 3, de: 0, a: 1 },
  { fila: 3, de: 4, a: 4, punteado: true },
  { fila: 4, de: 3, a: 6 },
  { fila: 5, de: 4, a: 5 },
  { fila: 5, de: 1, a: 1, punteado: true },
  { fila: 6, de: 4, a: 6 },
  { fila: 7, de: 5, a: 6 },
  { fila: 7, de: 3, a: 3, punteado: true },
  { fila: 8, de: 5, a: 6 },
  { fila: 9, de: 4, a: 5 },
  { fila: 9, de: 2, a: 2, punteado: true },
  { fila: 10, de: 4, a: 6 },
  { fila: 11, de: 5, a: 5, punteado: true },
]

// ─────────────────────────────────────────────────────────────
//  EL PANEL DE LA DERECHA (componentes/espacios/PanelEspacio.jsx)
//  Al elegir un espacio el panel entero toma el color de su categoría (los pares
//  fondo / texto salen de src/styles/tokens.css, vía content/tiposMemoria.ts).
// ─────────────────────────────────────────────────────────────
export const PANEL_ESPACIO = {
  /** La esquina de arriba a la izquierda, cortada en diagonal (px). En la tarjeta de proyectos de Mi cuenta es 44. */
  corte: 52,
  /** Cuánto tarda el cambio de color (ms). */
  transicion: 250,
  /**
   * El color de los textos corridos (barrio, dirección) sobre cada categoría.
   * Los títulos, las etiquetas y las fechas llevan el color de texto de la categoría.
   * Sobre la artística el blanco da 3,8:1 (no llega a AA) y el negro 5,5:1, por eso va negro.
   */
  cuerpo: {
    artistica: '#000',
    migratoria: '#000',
    civica: 'var(--blanco)',
  },
}
