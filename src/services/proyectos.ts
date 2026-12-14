// ─────────────────────────────────────────────────────────────
//  PROYECTOS Y BORRADOR (MOCK)
//
//  - Borrador: lo que se va escribiendo en el formulario. Se guarda
//    solo, paso a paso, para no perder nada si se cierra la pestaña.
//  - Proyectos guardados: los que se guardan con "Guardar proyecto".
//    Son de la cuenta que esté ingresada, o "de invitado" si no hay
//    ninguna (y pasan a la cuenta cuando se registra o ingresa).
//  - Resultado: la última experiencia generada.
//
//  Todo en localStorage. Cuando haya backend se reemplaza este
//  archivo manteniendo estas funciones.
// ─────────────────────────────────────────────────────────────

import { PERSONAS_ANTERIORES, SALAS_ANTERIORES } from '../config/filtros'
import { salaPorId } from './catalogo'
import { borrar, escribir, leer, nuevoId } from './storage'

export interface EspacioRespuesta {
  modo: 'catalogo' | 'propio' | ''
  /** El espacio del catálogo y las salas elegidas dentro de él (una o más). */
  espacioId: string
  salaIds: string[]
  propio: { tipo: string; metros2: string; altura: string; direccion: string }
}

export interface Respuestas {
  tema: string
  concepto: string
  tipoMemoria: string
  transmitir: string
  duracion: string
  visitantes: string
  espacio: EspacioRespuesta
}

export const respuestasVacias = (): Respuestas => ({
  tema: '',
  concepto: '',
  tipoMemoria: '',
  transmitir: '',
  duracion: '',
  visitantes: '',
  espacio: {
    modo: '',
    espacioId: '',
    salaIds: [],
    propio: { tipo: '', metros2: '', altura: '', direccion: '' },
  },
})

export interface Borrador {
  respuestas: Respuestas
  /** Posición del paso donde se quedó. */
  paso: number
  /** Si ya se guardó como proyecto, cuál: así no se duplica. */
  proyectoId: string | null
}

export interface Proyecto {
  id: string
  titulo: string
  respuestas: Respuestas
  paso: number
  /** Id del usuario dueño, o null si se armó sin cuenta. */
  propietario: string | null
  creadoEn: string
  actualizadoEn: string
}

export interface ExperienciaGenerada {
  id: string
  respuestas: Respuestas
  generadaEn: string
}

const CLAVE_BORRADOR = 'borrador'
const CLAVE_PROYECTOS = 'proyectos'
const CLAVE_RESULTADO = 'resultado'
const CLAVE_SESION = 'sesion'

const ahora = () => new Date().toISOString()
const usuarioId = () => leer<string | null>(CLAVE_SESION, null)

// ── Borrador ────────────────────────────────────────────────

export function leerBorrador(): Borrador | null {
  const b = leer<Borrador | null>(CLAVE_BORRADOR, null)
  if (!b || !b.respuestas) return null
  return {
    paso: typeof b.paso === 'number' ? b.paso : 0,
    proyectoId: b.proyectoId ?? null,
    respuestas: actualizarRespuestas(b.respuestas),
  }
}

/** Completa lo que falte y traduce ids viejos, si el esquema cambió desde que se guardó. */
function actualizarRespuestas(r: Partial<Respuestas>): Respuestas {
  const base = respuestasVacias()
  const { catalogoId, ...espacio } = { ...base.espacio, ...r.espacio } as EspacioRespuesta & { catalogoId?: string }
  // Lo guardado antes de poder elegir varias salas traía una sola, en "catalogoId".
  const salaIds = (espacio.salaIds.length ? espacio.salaIds : catalogoId ? [catalogoId] : []).map((id) => SALAS_ANTERIORES[id] ?? id)
  return {
    ...base,
    ...r,
    visitantes: PERSONAS_ANTERIORES[r.visitantes ?? ''] ?? r.visitantes ?? '',
    espacio: {
      ...espacio,
      salaIds,
      espacioId: espacio.espacioId || salaPorId(salaIds[0])?.espacioId || '',
      propio: { ...base.espacio.propio, ...r.espacio?.propio },
    },
  }
}

export const guardarBorrador = (b: Borrador) => escribir(CLAVE_BORRADOR, b)
export const limpiarBorrador = () => borrar(CLAVE_BORRADOR)

/** ¿Hay algo escrito en el borrador? */
export function borradorTieneContenido(r: Respuestas): boolean {
  return Boolean(
    r.tema || r.concepto || r.tipoMemoria || r.transmitir || r.duracion || r.visitantes || r.espacio.modo,
  )
}

// ── Proyectos guardados ─────────────────────────────────────

const todos = () => leer<Proyecto[]>(CLAVE_PROYECTOS, [])

/** Guarda (o actualiza, si el borrador ya era un proyecto). */
export function guardarProyecto(borrador: Borrador): Proyecto {
  const lista = todos()
  const existente = lista.find((p) => p.id === borrador.proyectoId)
  const proyecto: Proyecto = {
    id: existente?.id ?? nuevoId('proy'),
    titulo: borrador.respuestas.tema.trim(),
    respuestas: borrador.respuestas,
    paso: borrador.paso,
    propietario: existente?.propietario ?? usuarioId(),
    creadoEn: existente?.creadoEn ?? ahora(),
    actualizadoEn: ahora(),
  }
  escribir(
    CLAVE_PROYECTOS,
    existente ? lista.map((p) => (p.id === proyecto.id ? proyecto : p)) : [...lista, proyecto],
  )
  return proyecto
}

/** Los proyectos de una cuenta (o los de invitado si no hay cuenta). */
export function listarProyectos(propietario: string | null): Proyecto[] {
  return todos()
    .filter((p) => p.propietario === propietario)
    .sort((a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn))
}

export function eliminarProyecto(id: string): void {
  escribir(CLAVE_PROYECTOS, todos().filter((p) => p.id !== id))
  const b = leerBorrador()
  if (b?.proyectoId === id) guardarBorrador({ ...b, proyectoId: null })
}

/** Deja un proyecto guardado como borrador, para seguir editándolo. */
export function abrirProyecto(id: string): boolean {
  const p = todos().find((x) => x.id === id)
  if (!p) return false
  guardarBorrador({ respuestas: p.respuestas, paso: p.paso, proyectoId: p.id })
  return true
}

/** Lo armado sin cuenta pasa a la cuenta que acaba de ingresar. */
export function adoptarProyectosDeInvitado(id: string): void {
  const lista = todos()
  if (!lista.some((p) => p.propietario === null)) return
  escribir(
    CLAVE_PROYECTOS,
    lista.map((p) => (p.propietario === null ? { ...p, propietario: id } : p)),
  )
}

// ── Resultado ───────────────────────────────────────────────

export function generarExperiencia(respuestas: Respuestas): ExperienciaGenerada {
  // Acá, con backend, se pediría la generación. Por ahora solo se
  // guarda lo que se cargó.
  const experiencia: ExperienciaGenerada = {
    id: nuevoId('exp'),
    respuestas,
    generadaEn: ahora(),
  }
  escribir(CLAVE_RESULTADO, experiencia)
  limpiarBorrador()
  return experiencia
}

export function leerResultado(): ExperienciaGenerada | null {
  const e = leer<ExperienciaGenerada | null>(CLAVE_RESULTADO, null)
  return e ? { ...e, respuestas: actualizarRespuestas(e.respuestas) } : null
}
