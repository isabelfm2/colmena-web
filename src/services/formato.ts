// ─────────────────────────────────────────────────────────────
//  FORMATO DE LAS RESPUESTAS Y DE LAS SALAS
//
//  Convierte las respuestas del formulario en texto legible y arma la
//  "sala" (del catálogo o propia) que usan el generador y /resultado.
// ─────────────────────────────────────────────────────────────

import { ESPACIO, PASOS } from '../content/formSchema'
import { medidasDelModelo } from '../config/viewer'
import { salasPorIds } from './catalogo'
import espacios from '../data/espacios.json'
import type { Respuestas } from './proyectos'

/** Una sala DE EJEMPLO del mapa (src/data/espacios.json): el catálogo no trae coordenadas. */
export interface SalaDelMapa {
  id: string
  nombre: string
  barrio: string
  /** Calle y número, opcional. Si está, Google Maps busca por la dirección. */
  direccion: string
  lat: number
  lng: number
  /** Foto opcional. Vacío si todavía no hay. */
  imagen: string
}

/** La sala sobre la que se arma la experiencia, sea del catálogo o propia. */
export interface Sala {
  nombre: string
  /** El espacio del catálogo, o la dirección si es un espacio propio. */
  lugar: string
  tipo: string
  m2: number
  /** true si la superficie es una estimación (el catálogo no la trae). */
  m2Estimado?: boolean
  alturaM: number | null
  modelo: string
  propia: boolean
  /**
   * Medidas reales del interior, en metros, si la sala tiene un modelo 3D
   * conocido (src/config/viewer.ts). Con esto el generador y la planta usan
   * el mismo rectángulo que el visor, en vez de calcularlo desde los m².
   */
  interior?: { ancho: number; fondo: number; alto: number }
}

export const salasDelMapa = (): SalaDelMapa[] => espacios as SalaDelMapa[]

export function etiquetaDeOpcion(pasoId: string, valor: string): string {
  const paso = PASOS.find((p) => p.id === pasoId)
  return paso?.opciones?.find((o) => o.valor === valor)?.etiqueta ?? valor
}

const aNumero = (v: string) => Number(String(v).replace(',', '.'))

/** La sala elegida en el formulario, o null si todavía no hay una. */
export function salaDeRespuestas(r: Respuestas): Sala | null {
  const e = r.espacio
  if (e.modo === 'catalogo') {
    const elegidas = salasPorIds(e.salaIds)
    if (!elegidas.length) return null
    // Varias salas: se suman las superficies y manda la altura más baja.
    // El modelo 3D y sus medidas solo aplican cuando es una sola.
    const unica = elegidas.length === 1 ? elegidas[0] : null
    const medidas = unica?.modelo ? medidasDelModelo(unica.modelo) : null
    return {
      nombre: elegidas.map((x) => x.nombre).join(', '),
      lugar: elegidas[0].espacio,
      tipo: [...new Set(elegidas.flatMap((x) => (x.tipo ? [x.tipo] : [])))].join(', '),
      m2: medidas ? Math.round(medidas.ancho * medidas.fondo) : Math.round(elegidas.reduce((n, x) => n + x.m2, 0)),
      m2Estimado: !medidas && elegidas.some((x) => x.aproximados.superficie),
      alturaM: medidas ? medidas.alto : Math.min(...elegidas.map((x) => x.alturaM)),
      modelo: unica?.modelo ?? '',
      propia: false,
      interior: medidas ? { ancho: medidas.ancho, fondo: medidas.fondo, alto: medidas.alto } : undefined,
    }
  }
  if (e.modo === 'propio') {
    const p = e.propio
    const m2 = aNumero(p.metros2)
    if (!m2 || Number.isNaN(m2)) return null
    const alto = aNumero(p.altura)
    return {
      nombre: ESPACIO.nombrePropio,
      lugar: p.direccion.trim(),
      tipo: p.tipo,
      m2,
      alturaM: alto && !Number.isNaN(alto) ? alto : null,
      modelo: '',
      propia: true,
    }
  }
  return null
}

/** El texto de una respuesta, o '' si todavía no se completó. */
export function describirRespuesta(pasoId: string, r: Respuestas): string {
  if (pasoId === 'tipoMemoria' || pasoId === 'visitantes' || pasoId === 'duracion') {
    const valor = r[pasoId]
    return valor ? etiquetaDeOpcion(pasoId, valor) : ''
  }

  if (pasoId === 'espacio') {
    const e = r.espacio
    if (e.modo === 'catalogo') {
      const s = salaDeRespuestas(r)
      return s ? `${s.nombre} · ${s.lugar}` : ''
    }
    if (e.modo === 'propio') {
      const p = e.propio
      if (!p.tipo && !p.metros2 && !p.altura && !p.direccion) return ''
      const tipo = ESPACIO.camposPropios
        .find((c) => c.id === 'tipo')
        ?.opciones?.find((o) => o.valor === p.tipo)?.etiqueta
      return [
        ESPACIO.nombrePropio,
        tipo ?? p.tipo,
        p.metros2 && `${p.metros2} m²`,
        p.altura && `${p.altura} m de altura`,
        p.direccion,
      ]
        .filter(Boolean)
        .join(' · ')
    }
    return ''
  }

  return String(r[pasoId as keyof Respuestas] ?? '').trim()
}
