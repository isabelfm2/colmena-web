// ─────────────────────────────────────────────────────────────
//  ACTIVACIONES (MOCK)
//
//  Lee src/data/activaciones.json: cada activación apunta a un espacio del
//  catálogo (espacioId) y, si quiere, a una de sus salas (salaId). Cuando haya
//  backend, esta función pasa a pedirlas a la API y el resto de la web no cambia.
//
//  "Vigente" quiere decir que la fecha de referencia (por defecto, hoy) está
//  entre "desde" y "hasta", los dos días incluidos.
// ─────────────────────────────────────────────────────────────

import datos from '../data/activaciones.json'

export interface Activacion {
  id: string
  titulo: string
  /** Id de un tipo de memoria: civico-politica | migratoria | artistica. */
  categoria: string
  /** Id de un espacio de src/data/catalogo_espacios.json. */
  espacioId: string
  /** Id de una sala de ese espacio, si es en una en particular. */
  salaId?: string
  /** AAAA-MM-DD */
  desde: string
  /** AAAA-MM-DD */
  hasta: string
  ejemplo?: boolean
}

/** Las dos formas de mirar las fechas: la de un día o todas juntas. */
export type ModoFechas = 'activas' | 'todas'

/** La fecha de hoy como AAAA-MM-DD, en hora local (no UTC). */
export function hoyISO(fecha: Date = new Date()): string {
  const a = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${a}-${m}-${d}`
}

/** "24/11/2026" a partir de "2026-11-24". */
export function fechaCorta(iso: string): string {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}

export function todasLasActivaciones(): Activacion[] {
  return datos as Activacion[]
}

const porInicio = (a: Activacion, b: Activacion) => a.desde.localeCompare(b.desde)

/** ¿Está abierta en esa fecha? */
export const estaVigente = (a: Activacion, fecha: string): boolean => a.desde <= fecha && fecha <= a.hasta

/**
 * Lo que pasa en un espacio. Con modo 'activas' las vigentes son las abiertas
 * ese día; con 'todas', cualquier fecha cuenta como vigente. Siempre vienen
 * ordenadas por fecha de inicio.
 */
export function agendaDeEspacio(espacioId: string, fecha: string, modo: ModoFechas) {
  const suyas = todasLasActivaciones()
    .filter((a) => a.espacioId === espacioId)
    .sort(porInicio)
  const vigentes = suyas.filter((a) => modo === 'todas' || estaVigente(a, fecha))
  const resto = suyas.filter((a) => !vigentes.includes(a))
  return {
    vigentes,
    proximas: resto.filter((a) => a.desde > fecha),
    pasadas: resto.filter((a) => a.hasta < fecha),
  }
}

/** Las que están vigentes en la fecha dada (por defecto, hoy). */
export function activacionesActivas(fecha: string = hoyISO()): Activacion[] {
  return todasLasActivaciones().filter((a) => estaVigente(a, fecha))
}

/** Los días en que algo empieza o termina, con las categorías que lo hacen (para marcar el calendario). */
export function diasConMovimiento(): Map<string, Set<string>> {
  const dias = new Map<string, Set<string>>()
  for (const a of todasLasActivaciones()) {
    for (const dia of [a.desde, a.hasta]) {
      if (!dias.has(dia)) dias.set(dia, new Set())
      dias.get(dia)?.add(a.categoria)
    }
  }
  return dias
}
