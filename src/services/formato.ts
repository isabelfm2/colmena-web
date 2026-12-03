// ─────────────────────────────────────────────────────────────
//  FORMATO DE LAS RESPUESTAS Y DE LAS SALAS
//
//  Convierte las respuestas del formulario en texto legible y arma la
//  "sala" (del catálogo o propia) que usan el generador y /resultado.
// ─────────────────────────────────────────────────────────────

import { ESPACIO, PASOS } from '../content/formSchema'
import { M2_SIN_DATO } from '../config/filtros'
import { medidasDelModelo } from '../config/viewer'
import { salaPorId } from './catalogo'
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
  /** true si el catálogo no trae la superficie y se usó M2_SIN_DATO. */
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
    const s = salaPorId(e.catalogoId)
    if (!s) return null
    const medidas = s.modelo ? medidasDelModelo(s.modelo) : null
    return {
      nombre: s.nombre,
      lugar: s.espacio,
      tipo: s.tipo ?? '',
      m2: medidas ? Math.round(medidas.ancho * medidas.fondo) : (s.m2 ?? M2_SIN_DATO),
      m2Estimado: !medidas && s.m2 === null,
      alturaM: medidas ? medidas.alto : s.alturaM,
      modelo: s.modelo,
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
