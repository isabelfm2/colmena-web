// ─────────────────────────────────────────────────────────────
//  PERILLAS DEL GRÁFICO DE NOSOTRAS
//
//  EL AVANCE "t" sigue al scroll: 0 a 1 es el paso 01, 1 a 2 el paso 02,
//  2 a 3 el 03, 3 a 4 el 04, y de 4 en adelante el final (el panal ya sin
//  texto al lado). Cada cosa aparece cuando t pasa su número.
//
//  LAS CELDAS se nombran con dos números [q, r]: [0, 0] es la del centro;
//  q avanza hacia la derecha y r hacia abajo en diagonal.
// ─────────────────────────────────────────────────────────────

export type Celda = [number, number]

export const GRAFICO = {
  /** Cambia las aristas sueltas, punteadas y abiertas, y los huecos del final. */
  semilla: 12,

  /** Las celdas del grupo central: hasta esta distancia del centro. */
  radioCentro: 2,

  /** Cuánto de t tarda en dibujarse una arista. */
  trazo: 0.3,

  /** Parte de las aristas centrales que ya se ve en el paso 01. */
  sueltas: 0.13,
  /** Parte que se suma en el paso 02 (además de las celdas que se cierran). */
  segundas: 0.4,
  /** Parte de las aristas interiores que van punteadas. */
  punteadas: 0.28,

  /** Paso 02: hexágonos que se cierran enteros. */
  seCierran: [[-1, 0], [1, -1], [0, 1], [2, -1]] as Celda[],

  /** Paso 03: rellenos. Las tres categorías van alternadas alrededor del centro. */
  rellenos: {
    civica: [[0, -1]] as Celda[],
    migratoria: [[1, 0]] as Celda[],
    artistica: [[-1, 1]] as Celda[],
    blanco: [[-1, 0], [1, -1], [0, 1]] as Celda[],
    negro: [[-2, 1], [2, -1], [0, 2]] as Celda[],
  },

  /** El final: el panal se centra y crece hasta cubrir el ancho. */
  expansion: { desde: 3.8, hasta: 4.35 },
  /** Parte de las celdas de afuera que se rellenan (negro y gris). */
  afueraNegras: 0.1,
  afueraGrises: 0.14,

  /** LA FORMA DEL PANAL FINAL (las celdas de afuera del grupo central). */
  forma: {
    /** Dónde queda el centro del grupo central, en fracción del ancho. */
    centroX: 0.4,
    /** Parte de las celdas que existen contra cada borde: 1 = sin huecos. */
    densidad: { izquierda: 0.76, derecha: 0.35 },
    /** Cuánto se come el contorno desde arriba y abajo, hacia la derecha (0 a 1). */
    recorte: 0.32,
  },

  /** El hexágono grande y vacío que lleva el botón (en escritorio). */
  boton: {
    ancho: 304,
    /** Altura de su centro, en fracción del alto. */
    y: 0.52,
    /** Desde qué t se ven el hexágono y el botón. */
    desde: 4.2,
  },

  /** Qué t se muestra en cada paso si la persona pidió reducir el movimiento. */
  quieto: [0.9, 1.95, 2.95, 3.5],
}

// ─────────────────────────────────────────────────────────────
//  "CÓMO TRABAJAMOS": LA GRILLA ÚNICA DE LOS PASOS
//  (componentes/nosotras/PasosConGrilla.jsx). El dibujo en sí son datos
//  generados con semilla fija para el tamaño del bloque, en
//  src/lib/grillaPasos.ts (ahí están las perillas de cantidad,
//  opacidad, espesores y desvanecimiento).
// ─────────────────────────────────────────────────────────────
export const GRILLA_PASOS = {
  /** Patrón del punteado (raya y espacio, en px). */
  punteado: '3 6',
  /** Tamaño de cada brazo de las cruces "+" (px). */
  brazoCruz: 5,
  /** Hasta dónde "ve" el dibujo hacia abajo: 1 = el borde de abajo de la pantalla. */
  alcance: 1,
  /** Cuánto del bloque tarda cada línea en dibujarse (0 a 1; más chico = aparece de golpe). */
  suavidad: 0.05,
  /** Cada paso ocupa al menos este alto de scroll (en pantallas) en escritorio. */
  altoPaso: '110vh',
  /** Hasta qué ancho de pantalla (px) los pasos van apilados, sin texto fijo. */
  anchoCelular: 768,
}

/** Cuánto se queda quieta Configuraciones al llegar arriba (solo escritorio). '0px' = sin pausa. */
export const PAUSA_CONFIGURACIONES = '25vh'
