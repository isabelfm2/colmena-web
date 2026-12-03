// ─────────────────────────────────────────────────────────────
//  TEXTOS
//
//  Cada bloque aparece en un encuadre y tiene una o más piezas
//  (título, bajada, o dos palabras sueltas como MENTE COLMENA).
//
//  La "caja" de cada pieza es DONDE ESTÁN LAS LETRAS, en
//  coordenadas del frame de Figma (0 a 1440 × 0 a 1024).
//
//  OJO con esto, que costó encontrarlo: el rectángulo que muestra
//  Figma al seleccionar un texto NO es donde están las letras, es
//  la caja de texto, que puede ser mucho más grande. En los textos
//  rotados la diferencia llegaba a 540 unidades. Estos números
//  salen de exportar cada texto: el export viene recortado al borde
//  de las letras, así que da la posición de verdad.
//
//  Los cortes de línea van escritos con \n, igual que en Figma: el
//  texto nunca corta solo.
//
//  Los textos van tal cual están escritos en Figma. Se muestran en
//  mayúscula por formato, no escritos en mayúscula, para que los
//  lectores de pantalla los lean bien.
// ─────────────────────────────────────────────────────────────

export const BLOQUES = [
  {
    id: 'mente-colmena',
    enEncuadre: 2,
    rotacion: 60,
    piezas: [
      {
        texto: 'Mente',
        caja: { x: 146, y: 644, ancho: 66, alto: 91 },
        tamano: 32,
        peso: 'medium',
      },
      {
        texto: 'colmena',
        caja: { x: 174, y: 631, ancho: 86, alto: 126 },
        tamano: 32,
        peso: 'medium',
      },
    ],
  },
  {
    id: 'activamos',
    enEncuadre: 3,
    rotacion: 0,
    piezas: [
      {
        texto: 'Activamos cultura',
        caja: { x: 462, y: 311, ancho: 326, alto: 27 },
        tamano: 36,
        peso: 'medium',
      },
    ],
  },
  {
    id: 'para',
    enEncuadre: 3,
    rotacion: 60,
    piezas: [
      {
        texto: 'para',
        caja: { x: 766, y: 375, ancho: 54, alto: 76 },
        tamano: 36,
        peso: 'medium',
      },
    ],
  },
  {
    id: 'volverla',
    enEncuadre: 3,
    rotacion: 0,
    piezas: [
      {
        texto: 'volverla\nexperiencia',
        caja: { x: 827, y: 695, ancho: 211, alto: 67 },
        tamano: 36,
        peso: 'medium',
      },
    ],
  },
  {
    id: 'historia',
    enEncuadre: 4,
    rotacion: 0,
    piezas: [
      {
        texto: 'Todo proyecto parte de una\nhistoria',
        caja: { x: 440, y: 194, ancho: 747, alto: 97 },
        tamano: 48,
        peso: 'semibold',
      },
      {
        texto: 'Relatos, espacios y públicos dan\norigen a cada experiencia.',
        caja: { x: 491, y: 347, ancho: 686, alto: 82 },
        tamano: 36,
        peso: 'regular',
      },
    ],
  },
  {
    id: 'conexion',
    enEncuadre: 5,
    rotacion: 60,
    piezas: [
      {
        texto: 'Cada elección\nconstruye una conexión',
        caja: { x: 254, y: 130, ancho: 415, alto: 596 },
        tamano: 48,
        peso: 'semibold',
      },
      {
        texto: 'El sistema relaciona intención,\nrecursos, recorrido y contexto.',
        caja: { x: 176, y: 265, ancho: 411, alto: 610 },
        tamano: 36,
        peso: 'regular',
      },
    ],
  },
  {
    id: 'espacio',
    enEncuadre: 6,
    rotacion: 60,
    piezas: [
      {
        texto: 'La cultura toma forma\nen el espacio',
        // Bajado 73 sobre Y respecto de Figma (379). Probé todas las posiciones: desde 423 hacia abajo
        // ninguna letra toca una línea (entre 379 y 421 siempre había una E sobre el trazo). 452 es
        // casi el tope: más abajo el final del texto se sale de la pantalla (a 452 queda a
        // ~1% del borde de abajo).
        caja: { x: 696, y: 452, ancho: 386, alto: 567 },
        tamano: 48,
        peso: 'semibold',
      },
      {
        texto:
          'Transformamos esas conexiones\nen experiencias situadas,\nsensibles y participativas.',
        caja: { x: 873, y: 360, ancho: 418, alto: 599 },
        tamano: 36,
        peso: 'regular',
      },
    ],
  },
]

export const TIPEO = {
  // Multiplica el tamaño de TODOS los textos. En 1 quedan igual que
  // en Figma. Bajalo a 0.9 o 0.85 si los querés más chicos.
  escala: 1,

  // Milisegundos por letra. Más bajo = más rápido. 22 es un barrido
  // ligero; 40 ya se siente como una máquina de escribir.
  porLetra: 22,

  // Cuánto dura la entrada de CADA letra, en milisegundos. Es lo que
  // hace que sea un barrido y no un tipeo seco: la letra no aparece
  // de golpe, entra con un desenfoque que se resuelve.
  duracionLetra: 260,

  // Cuánto se desenfoca y se corre cada letra al entrar.
  desenfoque: 6, // en px
  corrimiento: 10, // en px, desde la derecha

  // Cuánto espera cada pieza después de que arrancó la anterior.
  desfasePieza: 220, // en ms

  // Cuánto tarda en irse un bloque cuando la cámara se va.
  salida: 260, // en ms

  // Cuándo aparece y desaparece cada bloque, como fracción del viaje
  // que entra y del que sale. 0 = justo al llegar al encuadre.
  apareceEn: 0.45,
  desapareceEn: 0.3,
}
