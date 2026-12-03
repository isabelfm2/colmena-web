// ─────────────────────────────────────────────────────────────
//  ARMAR LA TRAMA
//
//  Ahora Figma tiene UN SOLO dibujo: el grupo "Group 838", que se usa
//  igual en los frames LANDING 3, 4, 5, 6 y 7. Los frames 4, 5 y 6 son
//  el mismo grupo agrandado 3,79 veces y corrido; el 3 y el 7 lo
//  muestran entero.
//
//  Así que acá no hay nada que empalmar ni que aproximar: se exporta
//  el grupo una vez y los encuadres salen de dónde está parado el
//  grupo en cada frame. Son exactos.
//
//  LANDING 8 usa el mismo grupo, en la misma posición, más 15 líneas
//  sueltas por fuera (la "cola" que baja): esas se dibujan recién en
//  el tramo 7 → 8. Como el frame de LANDING 8 arranca en el mismo
//  lugar, la cola entra sin ninguna transformación.
//
//  Los originales están en src/trama/fuente/
//  Para correrlo:  npm run armar-trama && npm run trama
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile } from 'node:fs/promises'

// El sistema de coordenadas de la escena es el del frame LANDING 3
// (y LANDING 7, que es igual): 1440 × 1024.
const LIENZO = { ancho: 1440, alto: 1024 }

// Dónde está parado el grupo en el frame LANDING 3 / LANDING 7,
// y cuánto mide ahí. Sale de la metadata de Figma.
const BASE = { x: 91, y: 122, ancho: 1244.0517578125 }

// El export viene recortado al borde del dibujo; este es el
// corrimiento que lo devuelve a las coordenadas del frame.
const CORRIMIENTO = { x: 91, y: 119.647 }

// Dónde está parado el grupo en cada uno de los otros frames.
const EN_FRAMES = {
  4: { x: -828, y: 102, ancho: 4708.9853515625 },
  5: { x: -1863, y: -1015, ancho: 4708.9853515625 },
  6: { x: 453, y: -1494, ancho: 4708.9853515625 },
}

/**
 * Pasa la ventana visible de un frame (siempre 1440 × 1024) a las
 * coordenadas de la escena.
 */
function encuadreDe(pos) {
  const escala = pos.ancho / BASE.ancho
  return {
    x: +(BASE.x + (0 - pos.x) / escala).toFixed(1),
    y: +(BASE.y + (0 - pos.y) / escala).toFixed(1),
    ancho: +(LIENZO.ancho / escala).toFixed(1),
    alto: +(LIENZO.alto / escala).toFixed(1),
  }
}

// Las líneas sueltas de LANDING 8: la cola que baja.
const COLA = ['Line 91', 'Line 93', 'Line 94', 'Line 95', 'Line 97', 'Line 99',
  'Line 92', 'Line 100', 'Line 98', 'Line 102', 'Line 103', 'Line 104',
  'Line 106', 'Line 107', 'Line 108']

// ── Armamos el SVG ──
let svg = await readFile('src/trama/fuente/grupo-838.svg', 'utf8')
const l8 = await readFile('src/trama/fuente/landing-8.svg', 'utf8')

svg = svg.replace(/<rect[^>]*fill="#(F5F5F5|FCFAF2)"[^>]*\/>\s*/g, '')
svg = svg.replace(/^[\s\S]*?<svg[^>]*>\s*/, '').replace(/<\/svg>\s*$/, '')
svg = svg.replace(/<g id="LANDING 7">\s*/, '').replace(/<\/g>\s*$/, '')
svg = svg.replace(/fill="black"/g, 'fill="currentColor"')
svg = svg.replace(/id="Group 838"/, 'id="trama"')

// La cola sale del export de LANDING 8, que ya viene en las mismas
// coordenadas que la escena: no hay que moverla.
const cola = []
for (const nombre of COLA) {
  const m = l8.match(new RegExp(`<path id="${nombre}"[\\s\\S]*?\\/>`))
  if (!m) {
    console.warn('no encontré', nombre)
    continue
  }
  cola.push(m[0].replace(/fill="black"/, 'fill="currentColor"'))
}

const salida =
  `<g transform="translate(${CORRIMIENTO.x} ${CORRIMIENTO.y})" fill="currentColor">\n` +
  svg.trim() + '\n</g>\n' +
  '<g id="cola" fill="currentColor">\n' + cola.join('\n') + '\n</g>\n'

await writeFile('src/trama/trama.svg', salida)

const nombres = [...svg.matchAll(/id="(Line [^"]+)"/g)].map((m) => m[1])
console.log('líneas del grupo:', nombres.length, '+ cola:', cola.length)

// ── Piezas sueltas de LANDING 8 ──
// La cola sola, para la parte que se ve scrolleando después de la
// secuencia; los cuatro botones hexagonales; y la postal de abajo.
const trozo = (texto, id, etiqueta) => {
  const abre = texto.indexOf(`<g id="${id}"`)
  if (abre === -1) {
    console.warn('no encontré', etiqueta ?? id)
    return ''
  }
  // Buscamos el </g> que cierra ESTE grupo, contando los de adentro.
  let i = abre
  let nivel = 0
  while (i < texto.length) {
    const sig = texto.indexOf('<g', i + 1)
    const cierra = texto.indexOf('</g>', i + 1)
    if (cierra === -1) break
    if (sig !== -1 && sig < cierra) {
      nivel++
      i = sig
    } else {
      if (nivel === 0) return texto.slice(abre, cierra + 4)
      nivel--
      i = cierra
    }
  }
  return ''
}

const SALTO = String.fromCharCode(10)

await writeFile(
  'src/figma/cola.svg',
  ['<g fill="currentColor">', ...cola, '</g>'].join(SALTO),
)

// ── Los cuatro botones hexagonales de la trama ──
//
// En Figma cada botón es un componente con dos variantes:
//   Default  → el hexágono vacío, solo contorno y etiqueta.
//   Variant2 → el hexágono ENTERO relleno de un color, con el
//              contorno y la etiqueta de otro color.
// Al pasar el mouse no cambia solo el texto: cambia el botón entero.
//
// Por eso cada botón lleva las dos variantes, una encima de la otra,
// y el CSS hace el cambio. Los colores no quedan escritos en el SVG:
// van como variables (--fondo y --trazo) y se definen en index.css,
// con los colores de tailwind.config.js. Así se cambian sin
// reexportar nada.
//
// "etiquetas" son las capas de Figma que forman el texto de cada
// hexágono, para poder alinear la variante hover con el botón.
const BOTONES = [
  { id: 'Component 4', nombre: 'Generar experiencia', clave: 'generar', hover: 'generar', etiquetas: ['GENERAR'] },
  { id: 'Component 1', nombre: 'Espacios', clave: 'espacios', hover: 'espacios', etiquetas: ['ESPACIOS'] },
  { id: 'Component 2', nombre: 'Catálogo', clave: 'catalogo', hover: 'catalogo', etiquetas: ['CAT&#195;&#129;LOGO'] },
  { id: 'Component 3', nombre: 'Nosotras', clave: 'nosotras', hover: 'nosotras', etiquetas: ['NOSOTRAS'] },
]

/** Caja que ocupan los puntos de un path (todas las coordenadas absolutas de Figma). */
function cajaDe(d) {
  const xs = []
  const ys = []
  const re = /([MLCHVZ])([^MLCHVZ]*)/g
  let m
  while ((m = re.exec(d))) {
    const n = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number)
    if (m[1] === 'H') xs.push(...n)
    else if (m[1] === 'V') ys.push(...n)
    else if ('MLC'.includes(m[1])) {
      for (let i = 0; i + 1 < n.length; i += 2) {
        xs.push(n[i])
        ys.push(n[i + 1])
      }
    }
  }
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  const x2 = Math.max(...xs)
  const y2 = Math.max(...ys)
  return { cx: (x + x2) / 2, cy: (y + y2) / 2 }
}

const dDe = (texto, id) => texto.match(new RegExp(`<path id="${id}"[^>]*? d="([^"]+)"`))?.[1]

const botones = []
for (const b of BOTONES) {
  const reposo = trozo(l8, b.id)
  if (!reposo) continue

  const hoverCrudo = await readFile(`src/trama/fuente/hover/${b.hover}.svg`, 'utf8')

  // La variante exportada viene sola en su propio lienzo: hay que
  // correrla hasta que su etiqueta caiga sobre la del botón en
  // reposo. La etiqueta es idéntica en las dos, así que sirve de
  // referencia exacta.
  const a = cajaDe(dDe(reposo, b.etiquetas[0]))
  const h = cajaDe(dDe(hoverCrudo, b.etiquetas[0]))
  const dx = +(a.cx - h.cx).toFixed(2)
  const dy = +(a.cy - h.cy).toFixed(2)

  // Nos quedamos solo con el contenido de la variante: fuera el fondo
  // gris del export y el recuadro punteado violeta del componente.
  let variante = hoverCrudo.match(/<g id="Property 1=Variant2">([\s\S]*?)<\/g>\s*<\/g>/)?.[1] ?? ''
  if (!variante) {
    console.warn('no pude leer la variante hover de', b.nombre)
    continue
  }

  // Los dos colores de la variante: el del hexágono (fondo) y el del
  // contorno y la etiqueta (trazo). El fondo es el del primer path.
  const fondoHex = variante.match(/<path[^>]*fill="(#[0-9A-Fa-f]{6})"/)?.[1]
  variante = variante.replace(/(fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (todo, atributo, hex) =>
    `${atributo}="var(${hex.toLowerCase() === fondoHex.toLowerCase() ? '--fondo' : '--trazo'})"`,
  )

  // El reposo viene en negro puro; lo pasamos al negro de la marca.
  const reposoTinta = reposo.replace(/fill="black"/g, 'fill="#1A1818"')

  botones.push(
    [
      `<a class="boton" data-color="${b.clave}" href="#" aria-label="${b.nombre}">`,
      `<g class="reposo">${reposoTinta}</g>`,
      `<g class="hover" transform="translate(${dx} ${dy})">${variante}</g>`,
      '</a>',
    ].join(SALTO),
  )
  console.log(`  ${b.nombre.padEnd(20)} hover corrido ${dx}, ${dy}  (fondo ${fondoHex})`)
}

await writeFile('src/figma/botones.svg', botones.join(SALTO))

const postal = [trozo(l8, 'Layer 1'), l8.match(/<path id="Vector 11"[\s\S]*?\/>/)?.[0] ?? '']
  .filter(Boolean)
  .join(SALTO)
await writeFile('src/figma/postal.svg', postal)

console.log('botones:', botones.length, '| postal:', postal.length > 0 ? 'ok' : 'FALTA')

// ── Encuadres ──
console.log('')
console.log('── PEGAR EN src/datos/encuadres.js ──')
console.log('TRAMA:', JSON.stringify({ ancho: 1440, alto: 2566 }))
console.log('encuadres 1, 2, 3 y 7:', JSON.stringify({ x: 0, y: 0, ...LIENZO }))
for (const n of [4, 5, 6]) {
  console.log(`encuadre ${n}:`, JSON.stringify(encuadreDe(EN_FRAMES[n])))
}

// ── Orden de dibujado ──
// Qué líneas tiene cada frame, leído de Figma. LANDING 2 trae una
// línea doble de ancho que acá son dos (la 57 y la 63).
const EN_1 = ['Line 56', 'Line 59']
const EN_2 = ['Line 57', 'Line 63', 'Line 66', 'Line 64', 'Line 61',
  'Line 65', 'Line 68', 'Line 62', 'Line 69', 'Line 70']
const EN_3 = nombres.filter((n) => !EN_1.includes(n) && !EN_2.includes(n))

// Posición de cada línea, para ordenarlas por cercanía al "<" del
// logo y que el dibujo crezca desde ahí.
const POS = {
  'Line 56': [91, 474.7], 'Line 57': [157.5, 588], 'Line 63': [285.5, 588],
  'Line 66': [478, 477], 'Line 64': [275.5, 567], 'Line 61': [483.3, 474.7],
  'Line 65': [472.8, 453.2], 'Line 59': [91, 698.9], 'Line 68': [106.1, 719.8],
  'Line 62': [483.3, 699.5], 'Line 69': [174.4, 830.4], 'Line 70': [676.2, 585.9],
  'Line 31': [406, 343.4], 'Line 35': [670.7, 361.4], 'Line 44': [213, 236],
  'Line 42': [883, 475], 'Line 36': [862, 250.8], 'Line 33': [868.6, 247.6],
  'Line 39': [870.9, 271], 'Line 32': [605, 471.8], 'Line 41': [816.7, 584.6],
  'Line 34': [868.6, 471.8], 'Line 43': [1080.2, 584.8], 'Line 40': [888.7, 471.4],
  'Line 37': [1059.1, 357.6], 'Line 56_2': [751, 694], 'Line 57_2': [818, 807.8],
  'Line 63_2': [946, 807.8], 'Line 66_2': [1137, 697.5], 'Line 64_2': [936, 786.8],
  'Line 61_2': [1143.8, 694.4], 'Line 65_2': [1133.4, 673], 'Line 48': [627, 698],
  'Line 59_2': [751, 914.6], 'Line 68_2': [761, 928.6], 'Line 62_2': [1146.1, 917.6],
  'Line 67': [1335.1, 805.6], 'Line 49': [823.6, 584.3], 'Line 45': [411.3, 122],
  'Line 51': [415, 142], 'Line 71': [643, 122], 'Line 46': [407.5, 348],
  'Line 52': [423.7, 330.2],
}
const ORIGEN = [124, 588]
const cerca = (n) => (POS[n] ? Math.hypot(POS[n][0] - ORIGEN[0], POS[n][1] - ORIGEN[1]) : 9999)
const lista = (arr) => arr.map((n) => `      '${n}',`).join('\n')
const faltan = nombres.filter((n) => !POS[n])
if (faltan.length) console.warn('sin posición (van al final):', faltan.join(', '))

console.log('')
console.log('── PEGAR EN src/datos/dibujado.js ──')
console.log(`PASO 1 (${EN_1.length}):`)
console.log(lista(EN_1))
console.log(`PASO 2 (${EN_2.length}):`)
console.log(lista([...EN_2].sort((a, b) => cerca(a) - cerca(b))))
console.log(`PASO 3 (${EN_3.length}):`)
console.log(lista([...EN_3].sort((a, b) => cerca(a) - cerca(b))))
console.log(`PASO 8 (${COLA.length}) — la cola de LANDING 8:`)
console.log(lista(COLA))
