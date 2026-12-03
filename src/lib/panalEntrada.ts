import { ENTRADA } from '../config/entrada'
import { CX, CY, FINAL, SA, formaFinal } from './aperturaLogo'
import type { FinalApertura } from './aperturaLogo'

// ─────────────────────────────────────────────────────────────
//  LA GRILLA DE LA ENTRADA
//
//  Un panal de hexágonos con la punta arriba, de la misma medida que el
//  hexágono punteado que rodea la "c" del logo y alineado con él: ese
//  hexágono del logo es una celda de la grilla. Se dibuja solo con líneas
//  (cada borde una sola vez). Las líneas vienen ordenadas desde el centro de la
//  pantalla hacia afuera (`demora` crece con la distancia): AperturaLogo las dibuja
//  en ese orden. El logo es el de la apertura (lib/aperturaLogo.ts), terminado.
// ─────────────────────────────────────────────────────────────

const RAIZ3 = Math.sqrt(3)

export interface Linea {
  d: string
  /** Qué tan lejos del centro está (0 a 1): define el orden en que se dibuja. */
  demora: number
}

export interface Plano {
  celular: boolean
  /** Dónde va el logo (px). */
  logo: { left: number; top: number; ancho: number; alto: number }
  /** Dónde empieza la frase (px desde arriba). */
  fraseTop: number
  /** Alto de cada fila de abajo (px). */
  alturaFila: number
  lineas: Linea[]
  /** El viewBox del SVG de la apertura: ubica el logo del escenario de 1600 × 900 en esta pantalla. */
  vista: { x: number; y: number; ancho: number; alto: number }
  /** mask-image: transparente detrás del logo y la frase, opaca hacia los bordes. */
  mascara: string
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export function planoEntrada(W: number, H: number, forma: FinalApertura = FINAL): Plano {
  const celular = W < ENTRADA.celularHasta
  const alturaFila = Math.max(48, Math.round((H * (celular ? ENTRADA.filas.celular : ENTRADA.filas.escritorio)) / 100))

  // ── La frase, arriba de todo, y el logo, centrado entre ella y las filas ──
  const fraseTop = clamp(H * 0.05, 32, 48)
  // El logo se arma con el compacto (ancho entre min y max, vw del ancho de pantalla) y, si termina
  // con la barra, esa caja es más ancha; ambos quedan centrados en el mismo punto.
  const fa = formaFinal('compacto')
  const anchoA = clamp(W * ENTRADA.logo.vw, ENTRADA.logo.min, ENTRADA.logo.max)
  const u = anchoA / fa.ancho // px por unidad del logo compacto
  const altoA = u * fa.alto
  const libre = H - 2 * alturaFila
  const bloque = altoA + 24 + (celular ? 56 : 32)
  // Un poco más abajo (ENTRADA.logo.baja, en % del alto) que el 40 % de lo libre, sin tocar la fila de arriba.
  const topA = Math.min(libre - altoA - 16, Math.max(fraseTop + 40, (libre - bloque) * 0.4 + (H * ENTRADA.logo.baja) / 100))
  const centroY = topA + altoA / 2
  const f = formaFinal(forma)
  const ancho = f.ancho * u * f.escala
  const alto = f.alto * u * f.escala
  const top = centroY - alto / 2
  const left = (W - ancho) / 2

  // ── La grilla, con la medida y la posición del hexágono de la "c" ──
  const R = f.hex.radio * u * f.escala
  const w = RAIZ3 * R
  const ox = left + f.hex.cx * u * f.escala
  const oy = top + f.hex.cy * u * f.escala

  // Los bordes de todos los hexágonos que tocan la pantalla, sin repetir.
  const bordes = new Map<string, [number, number, number, number]>()
  const clave = (x: number, y: number) => `${Math.round(x * 10)},${Math.round(y * 10)}`
  const filaMin = Math.floor((-2 * R - oy) / (1.5 * R))
  const filaMax = Math.ceil((H + 2 * R - oy) / (1.5 * R))
  const colMin = Math.floor((-2 * w - ox) / w) - 1
  const colMax = Math.ceil((W + 2 * w - ox) / w) + 1
  for (let r = filaMin; r <= filaMax; r++) {
    for (let c = colMin; c <= colMax; c++) {
      const cx = ox + w * (c + (((r % 2) + 2) % 2) * 0.5)
      const cy = oy + 1.5 * R * r
      const v = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i - 90)
        return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const
      })
      for (let i = 0; i < 6; i++) {
        const [x1, y1] = v[i]
        const [x2, y2] = v[(i + 1) % 6]
        // Solo los que caen dentro (o apenas afuera) de la pantalla.
        if (Math.max(x1, x2) < -w || Math.min(x1, x2) > W + w || Math.max(y1, y2) < -R || Math.min(y1, y2) > H + R) continue
        const k1 = clave(x1, y1)
        const k2 = clave(x2, y2)
        bordes.set(k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`, [x1, y1, x2, y2])
      }
    }
  }

  // Desde el centro hacia afuera: la demora crece con la distancia al centro de la pantalla.
  const cx0 = W / 2
  const cy0 = H / 2
  const lejos = Math.hypot(cx0, cy0)
  const lineas = [...bordes.values()]
    .map(([x1, y1, x2, y2]) => ({
      d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`,
      demora: clamp(Math.hypot((x1 + x2) / 2 - cx0, (y1 + y2) / 2 - cy0) / lejos, 0, 1),
    }))
    .sort((a, b) => a.demora - b.demora)

  // ── La máscara: centrada en el logo ──
  // Adentro (un óvalo que cubre el logo entero, con margen) no hay grilla; de ahí
  // hacia afuera la opacidad sube hasta la base en una distancia corta: ENTRADA.grilla.desvanece.
  const medioX = W / 2
  const medioY = centroY
  const mitadAncho = (ancho / 2) * 1.15
  const mitadAlto = (alto / 2) * 1.15
  // Un óvalo que pasa por las esquinas del logo (√2), para que el logo entero quede adentro.
  const adentroX = mitadAncho * Math.SQRT2
  const adentroY = mitadAlto * Math.SQRT2
  const largo = Math.min(W, H) * ENTRADA.grilla.desvanece
  const rx = adentroX + largo
  const ry = adentroY + largo
  const hasta = ((adentroX / rx) * 100).toFixed(1)
  const mascara = `radial-gradient(ellipse ${rx.toFixed(0)}px ${ry.toFixed(0)}px at ${medioX.toFixed(0)}px ${medioY.toFixed(0)}px, transparent ${hasta}%, #000 100%)`

  // px por unidad del escenario de la apertura: el logo mide SA * u (compacto) en el escenario.
  const px = u / SA
  const vista = { x: CX - W / 2 / px, y: CY - centroY / px, ancho: W / px, alto: H / px }

  return { celular, mascara, logo: { left, top, ancho, alto }, fraseTop, alturaFila, lineas, vista }
}
