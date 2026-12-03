// ─────────────────────────────────────────────────────────────
//  OPTIMIZAR LOS DIBUJOS
//
//  Las líneas salen de Figma como contornos rugosos con miles de
//  puntos cada una: la trama sola pesaba 609 KB. Este script achica
//  todos los dibujos que genera armar-trama.mjs sin tocar lo que se
//  ve ni los nombres de las capas (que después usamos para animar
//  las líneas y los botones).
//
//  Se corre solo al final de:  npm run armar-trama
//  O por separado:             npm run trama
// ─────────────────────────────────────────────────────────────
import { optimize } from 'svgo'
import { readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const ARCHIVOS = [
  'src/trama/trama.svg',
  'src/figma/botones.svg',
  'src/figma/cola.svg',
]

// Decimales que se guardan de cada coordenada.
// Con 1 alcanza: la trama se ve como mucho a 3,8 aumentos, así que
// una décima de unidad sigue siendo mucho más chica que un píxel.
const DECIMALES = 1

const kb = (n) => (n / 1024).toFixed(0) + ' KB'

for (const archivo of ARCHIVOS) {
  const original = await readFile(archivo, 'utf8')

  const { data } = optimize(`<svg xmlns="http://www.w3.org/2000/svg">${original}</svg>`, {
    multipass: true,
    js2svg: { indent: 0, pretty: false },
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            // NO tocar los id ni los grupos: los id son los nombres
            // de las líneas y los botones, y el CSS se engancha de
            // las clases.
            cleanupIds: false,
            collapseGroups: false,
            removeHiddenElems: false,
            removeEmptyContainers: false,
            removeViewBox: false,
            convertPathData: {
              floatPrecision: DECIMALES,
              transformPrecision: DECIMALES,
            },
          },
        },
      },
    ],
  })

  const limpio = data.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
  await writeFile(archivo, limpio)

  console.log(
    `${archivo.padEnd(24)} ${kb(Buffer.byteLength(original)).padStart(7)} -> ` +
      `${kb(Buffer.byteLength(limpio)).padStart(6)}   ` +
      `(comprimido ${kb(gzipSync(Buffer.from(limpio)).length)})`,
  )
}
