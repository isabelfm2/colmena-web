// ─────────────────────────────────────────────────────────────
//  CATÁLOGO DE ESPACIOS
//
//  Lee src/data/catalogo_espacios.json (sale del Excel, hoja "Catálogo de
//  espacios") y lo deja listo para usar: cada espacio con sus salas, con los
//  nombres exactos del archivo. Para actualizar el catálogo se reemplaza ese
//  archivo; acá no hay ningún dato escrito a mano.
//
//  Superficie, altura y capacidad siempre tienen valor: si el archivo no lo
//  trae, se usa un aproximado y queda marcado en "aproximados".
// ─────────────────────────────────────────────────────────────

import { modeloDeSala } from '../config/viewer'
import { FOTO_POR_SALA } from '../content/fotosSalas'
import { POR_DEFECTO } from '../config/porDefecto'
import datos from '../data/catalogo_espacios.json'
import ubicaciones from '../data/espacios_ubicacion.json'
import { aprox, falta, limpiar } from '../lib/dato'
import type { Dato } from '../lib/dato'
import { sumar } from '../lib/sumar'

export interface SalaCatalogo {
  id: string
  nombre: string
  espacioId: string
  espacio: string
  /** Personas a la vez. */
  capacidad: number
  /** Tal como está en el archivo ("≈750–800 m²"). */
  superficie: string
  /** Metros de pared para colgar, o null si no hay paredes. */
  paredUtil: string | null
  /** Cuáles de los datos son una estimación nuestra y no del catálogo. */
  aproximados: { superficie: boolean; altura: boolean; capacidad: boolean }
  /** Tal como está en el archivo ("Interior", "Semicubierto"…), o null. */
  tipo: string | null
  /** Altura, tal como está en el archivo ("Hasta 4,25 m"). */
  altura: string
  /** Cuánta luz natural entra ("Poca"), o null. */
  luzNatural: string | null
  /** Si se puede oscurecer ("Sí"), o null. */
  oscurecimiento: string | null
  /** Los mismos datos en números, para el generador. */
  m2: number
  alturaM: number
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

/** Lo que trae el archivo, con los campos que se completaron a mano marcados. */
type Fisico = {
  interior_exterior: string | null
  altura: Dato
  capacidad_personas: Dato
  superficie: Dato
  metros_lineales_pared_util: Dato
  aproximados?: string[]
}

const CRUDAS = datos.espacios.flatMap((e) => e.salas.map((s) => s.espacio_fisico as Fisico))
/** ¿Es un dato del catálogo, y no uno completado? */
const real = (f: Fisico, campo: 'superficie' | 'capacidad_personas') => !falta(f[campo]) && !f.aproximados?.includes(campo)
const promedio = (campo: 'superficie' | 'capacidad_personas') => {
  const v = CRUDAS.filter((f) => real(f, campo)).map((f) => valorMedio(String(f[campo]))!)
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length)
}
export const SUPERFICIE_PROMEDIO = promedio('superficie')
export const CAPACIDAD_PROMEDIO = promedio('capacidad_personas')

/** El valor del archivo o, si falta, el de reemplazo; y si es una estimación. */
function completar(f: Fisico, campo: 'superficie' | 'altura' | 'capacidad_personas', reemplazo: string) {
  const vacio = falta(f[campo])
  const estimado = vacio || Boolean(f.aproximados?.includes(campo))
  const valor = vacio ? reemplazo : limpiar(f[campo])
  return { valor, estimado }
}

const ESPACIOS: EspacioCatalogo[] = datos.espacios.map((e) => ({
  id: e.id,
  nombre: e.nombre,
  salas: e.salas.map((s) => {
    const f = s.espacio_fisico as Fisico
    const superficie = completar(f, 'superficie', `≈ ${SUPERFICIE_PROMEDIO} m²`)
    const altura = completar(f, 'altura', `≈ ${POR_DEFECTO.altura} m`)
    const capacidad = completar(f, 'capacidad_personas', String(CAPACIDAD_PROMEDIO))
    return {
      id: s.id,
      nombre: s.nombre,
      espacioId: e.id,
      espacio: e.nombre,
      capacidad: Number(capacidad.valor),
      superficie: superficie.valor,
      paredUtil: falta(f.metros_lineales_pared_util) ? null : limpiar(f.metros_lineales_pared_util),
      aproximados: { superficie: superficie.estimado, altura: altura.estimado, capacidad: capacidad.estimado },
      tipo: s.espacio_fisico.interior_exterior,
      altura: altura.valor,
      luzNatural: s.luz?.luz_natural ?? null,
      oscurecimiento: s.luz?.posibilidad_oscurecimiento ?? null,
      m2: valorMedio(superficie.valor)!,
      alturaM: valorMedio(altura.valor)!,
      modelo: modeloDeSala(s.id),
      imagen: FOTO_POR_SALA[s.id] ?? '',
    }
  }),
}))

const SALAS = ESPACIOS.flatMap((e) => e.salas)

export const espaciosDelCatalogo = (): EspacioCatalogo[] => ESPACIOS
export const salasDelCatalogo = (): SalaCatalogo[] => SALAS
export const salaPorId = (id: string): SalaCatalogo | undefined => SALAS.find((s) => s.id === id)
/** Las salas elegidas que existen, en el orden del catálogo. */
export const salasPorIds = (ids: string[]): SalaCatalogo[] => SALAS.filter((s) => ids.includes(s.id))

/**
 * Los datos de una o más salas juntas, listos para mostrar. "personas" es lo que
 * cargó la persona en el formulario ("201–500"): se usa si alguna sala no
 * informa su capacidad.
 */
export function datosDeSalas(lista: SalaCatalogo[], personas = '') {
  const total = sumar(lista.map((s) => s.superficie))
  const estimada = lista.some((s) => s.aproximados.superficie) || total.startsWith('≈')
  // Con varias salas manda la más baja.
  const baja = [...lista].sort((a, b) => a.alturaM - b.alturaM)[0]
  const sinCapacidad = lista.some((s) => s.aproximados.capacidad)
  const suma = String(lista.reduce((n, s) => n + s.capacidad, 0))
  return {
    superficie: !lista.length ? aprox(`${SUPERFICIE_PROMEDIO} m²`) : estimada ? aprox(total) : total,
    altura: !baja ? aprox(`${POR_DEFECTO.altura} m`) : baja.aproximados.altura ? aprox(baja.altura) : baja.altura.replace(/^(Aprox\.|Hasta)\s*/i, ''),
    capacidad: sinCapacidad || !lista.length ? aprox(personas || String(CAPACIDAD_PROMEDIO)) : suma,
    paredUtil: sumar(lista.flatMap((s) => (s.paredUtil ? [s.paredUtil] : []))),
  }
}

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
