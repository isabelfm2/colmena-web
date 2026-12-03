// ─────────────────────────────────────────────────────────────
//  ORDEN DE DIBUJADO DE LAS LÍNEAS
//
//  La trama se va trazando con el scroll, como si alguien la
//  dibujara con un lápiz. Acá se define qué líneas se dibujan en
//  cada tramo.
//
//  Los nombres son los de Figma. Los que terminan en "_2" son el
//  segundo racimo, el de abajo a la derecha: Figma los numeró igual
//  que los de arriba y les agregó el _2 al exportarlos.
//
//  Los pasos 1, 2 y 3 son exactamente las líneas que tiene cada
//  frame de Figma, no una interpretación.
//
//  Lo genera scripts/armar-trama.mjs, ordenadas por distancia al
//  "<" del logo, para que el dibujo crezca desde ahí. Para cambiar
//  el orden, movés un nombre de lugar: se dibujan en este orden.
// ─────────────────────────────────────────────────────────────

export const PASOS = [
  {
    // Ya dibujado cuando arranca la página: las dos líneas del "<"
    // del logo (frame LANDING 1).
    alLlegarAlEncuadre: 1,
    lineas: ['Line 56', 'Line 59'],
  },
  {
    // Se dibujan durante el 1 → 2: a partir del "<" se arma el
    // racimo donde después va MENTE COLMENA (frame LANDING 2).
    alLlegarAlEncuadre: 2,
    lineas: [
      'Line 57',
      'Line 68',
      'Line 64',
      'Line 63',
      'Line 69',
      'Line 66',
      'Line 65',
      'Line 62',
      'Line 61',
      'Line 70',
    ],
  },
  {
    // Se dibujan durante el 2 → 3: se completa la trama entera
    // (frame LANDING 3).
    alLlegarAlEncuadre: 3,
    lineas: [
      'Line 44',
      'Line 46',
      'Line 31',
      'Line 52',
      'Line 32',
      'Line 48',
      'Line 51',
      'Line 45',
      'Line 35',
      'Line 56_2',
      'Line 41',
      'Line 71',
      'Line 49',
      'Line 59_2',
      'Line 68_2',
      'Line 57_2',
      'Line 34',
      'Line 42',
      'Line 40',
      'Line 36',
      'Line 39',
      'Line 33',
      'Line 64_2',
      'Line 63_2',
      'Line 43',
      'Line 37',
      'Line 65_2',
      'Line 66_2',
      'Line 61_2',
      'Line 62_2',
      'Line 67',
    ],
  },
  {
    // Se dibujan durante el 7 → 8: la cola que baja, las líneas que
    // en Figma están sueltas por fuera del grupo en LANDING 8.
    alLlegarAlEncuadre: 8,
    lineas: [
      'Line 91',
      'Line 93',
      'Line 94',
      'Line 95',
      'Line 97',
      'Line 99',
      'Line 92',
      'Line 100',
      'Line 98',
      'Line 102',
      'Line 103',
      'Line 104',
      'Line 106',
      'Line 107',
      'Line 108',
    ],
  },
]

export const DIBUJADO = {
  // Cuánto se pisa el trazado de una línea con el de la siguiente.
  //   0   = una después de la otra, prolijito
  //   0.5 = la siguiente arranca cuando la anterior va por la mitad
  //   0.9 = casi todas juntas
  solape: 0.55,

  // Cómo acelera el lápiz dentro de cada línea.
  suavizado: 'power1.inOut',

  // Grosor de la máscara que revela el trazo, en unidades del dibujo.
  // Tiene que ser mayor que el grosor de la línea más gruesa.
  grosorMascara: 24,
}
