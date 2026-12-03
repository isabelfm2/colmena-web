// ─────────────────────────────────────────────────────────────
//  OPTIMIZAR IMÁGENES
//
//  Toma los PNG originales de  imagenes-originales/  y genera
//  versiones WebP livianas en  public/img/  (que es lo que usa la web).
//
//  Para correrlo:  npm run imagenes
//
//  Si agregás una imagen nueva: guardá el original en
//  imagenes-originales/ y sumalo a la lista de abajo.
// ─────────────────────────────────────────────────────────────
import sharp from 'sharp'
import { mkdir, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

const ORIGINALES = 'imagenes-originales'
const DESTINO = 'public/img'

// ancho máximo de salida, en píxeles.
// Las imágenes se muestran como mucho a 314 px, así que 700 alcanza
// de sobra incluso en pantallas retina (2x).
const ANCHOS = {
  'por-defecto': 700,
}

const CALIDAD = 82 // 0–100. Más alto = más nítido y más pesado.

await mkdir(DESTINO, { recursive: true })
// El logo no pasa por acá: tiene su propio script (npm run logo),
// porque además de achicarlo hay que borrarle el fondo de papel.
const archivos = (await readdir(ORIGINALES)).filter(
  (f) => /\.(png|jpe?g)$/i.test(f) && !f.startsWith('logo-'),
)

let antes = 0
let despues = 0

for (const archivo of archivos) {
  const entrada = join(ORIGINALES, archivo)
  const salida = join(DESTINO, archivo.replace(/\.(png|jpe?g)$/i, '.webp'))
  const ancho = ANCHOS[archivo] ?? ANCHOS['por-defecto']

  await sharp(entrada)
    .resize({ width: ancho, withoutEnlargement: true })
    .webp({ quality: CALIDAD })
    .toFile(salida)

  const a = (await stat(entrada)).size
  const d = (await stat(salida)).size
  antes += a
  despues += d

  const kb = (n) => `${Math.round(n / 1024)} KB`
  console.log(`${archivo}  ${kb(a)}  →  ${kb(d)}`)
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`
console.log(`\nTotal: ${mb(antes)} → ${mb(despues)}`)
