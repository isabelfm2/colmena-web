// ─────────────────────────────────────────────────────────────
//  CATÁLOGO DE ESPACIOS
//
//  Lee src/data/catalogo_espacios.json (sale del Excel, hoja "Catálogo de
//  espacios") y lo deja listo para usar: cada espacio con sus salas, con los
//  nombres exactos del archivo. Para actualizar el catálogo se reemplaza ese
//  archivo; acá no hay ningún dato escrito a mano.
//
//  Los null del archivo quedan como null: la interfaz los oculta.
// ─────────────────────────────────────────────────────────────

import { modeloDeSala } from '../config/viewer'
import { FOTO_POR_SALA } from '../content/fotosSalas'
import datos from '../data/catalogo_espacios.json'
import ubicaciones from '../data/espacios_ubicacion.json'

export interface SalaCatalogo {
  id: string
  nombre: string
  espacioId: string
  espacio: string
  /** Personas a la vez, o null. */
  capacidad: number | null
  /** Tal como está en el archivo ("≈750–800 m²"), o null. */
  superficie: string | null
  /** Tal como está en el archivo ("Interior", "Semicubierto"…), o null. */
  tipo: string | null
  /** Altura, tal como está en el archivo ("Hasta 4,25 m"), o null. */
  altura: string | null
  /** Cuánta luz natural entra ("Poca"), o null. */
  luzNatural: string | null
  /** Si se puede oscurecer ("Sí"), o null. */
  oscurecimiento: string | null
  /** Los mismos datos en números, para el generador. Null si no hay. */
  m2: number | null
  alturaM: number | null
  /** Modelo 3D (src/config/viewer.ts), o '' si no hay. */
  modelo: string
  /** Foto (src/content/fotosSalas.ts), o '' si no hay. */
  imagen: string
}

export interface EspacioCatalogo {
  id: string
  nombre: string
  salas: SalaCatalogo[]
}

/** Los números de un texto: "≈3,5–4 m" → [3.5, 4]. */
const numeros = (texto: string) => [...texto.matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')))

/** El número que representa un texto: el promedio si es un rango; null si no hay ninguno. */
export function valorMedio(texto: string | null): number | null {
  const n = texto ? numeros(texto.replace(/m²/g, '')) : []
  return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null
}

const ESPACIOS: EspacioCatalogo[] = datos.espacios.map((e) => ({
  id: e.id,
  nombre: e.nombre,
  salas: e.salas.map((s) => ({
    id: s.id,
    nombre: s.nombre,
    espacioId: e.id,
    espacio: e.nombre,
    capacidad: s.espacio_fisico.capacidad_personas,
    superficie: s.espacio_fisico.superficie,
    tipo: s.espacio_fisico.interior_exterior,
    altura: s.espacio_fisico.altura ?? null,
    luzNatural: s.luz?.luz_natural ?? null,
    oscurecimiento: s.luz?.posibilidad_oscurecimiento ?? null,
    m2: valorMedio(s.espacio_fisico.superficie),
    alturaM: valorMedio(s.espacio_fisico.altura),
    modelo: modeloDeSala(s.id),
    imagen: FOTO_POR_SALA[s.id] ?? '',
  })),
}))

const SALAS = ESPACIOS.flatMap((e) => e.salas)

export const espaciosDelCatalogo = (): EspacioCatalogo[] => ESPACIOS
export const salasDelCatalogo = (): SalaCatalogo[] => SALAS
export const salaPorId = (id: string): SalaCatalogo | undefined => SALAS.find((s) => s.id === id)

/** Dónde está un espacio (src/data/espacios_ubicacion.json): coordenadas, barrio y dirección. */
export interface UbicacionEspacio {
  id: string
  lat: number
  lng: number
  barrio: string
  direccion: string
}
export const ubicacionDeEspacio = (id: string): UbicacionEspacio | undefined => ubicaciones.espacios.find((u) => u.id === id)
/** Los barrios que se rotulan sobre el suelo del mapa. */
export const barriosDelMapa = (): { nombre: string; lat: number; lng: number }[] => ubicaciones.barrios
