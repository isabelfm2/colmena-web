// ─────────────────────────────────────────────────────────────
//  VALIDACIÓN DEL FORMULARIO
//
//  Cada función devuelve el texto del error, o null si está todo bien.
//  Las reglas salen del esquema (src/content/formSchema.ts): acá no
//  hay nada escrito paso por paso.
// ─────────────────────────────────────────────────────────────

import { ESPACIO, PASOS, TEXTOS_FORMULARIO, type Paso } from '../content/formSchema'
import { salasPorIds } from './catalogo'
import type { Respuestas } from './proyectos'

const { errores } = TEXTOS_FORMULARIO

function validarTexto(valor: string, paso: Paso): string | null {
  const v = paso.validacion
  if (!v) return null
  const limpio = valor.trim()
  if (v.requerido && !limpio) return v.mensaje ?? errores.requerido
  if (v.minCaracteres && limpio.length < v.minCaracteres) {
    return v.mensaje ?? errores.minCaracteres(v.minCaracteres)
  }
  return null
}

export function validarEspacio(r: Respuestas): string | null {
  const e = r.espacio
  if (!e.modo) return ESPACIO.modoVacio
  if (e.modo === 'catalogo') return salasPorIds(e.salaIds).length ? null : ESPACIO.catalogoVacio

  for (const campo of ESPACIO.camposPropios) {
    const valor = e.propio[campo.id]
    if (campo.tipo === 'numero') {
      const n = Number(String(valor).replace(',', '.'))
      if (!valor || Number.isNaN(n) || n < (campo.min ?? 0)) return `${campo.etiqueta}: ${errores.numero}`
    } else if (!String(valor).trim()) {
      return `${campo.etiqueta}: ${errores.requerido}`
    }
  }
  return null
}

/** Error del paso (null si está bien). El resumen no tiene reglas propias. */
export function validarPaso(paso: Paso, r: Respuestas): string | null {
  switch (paso.tipo) {
    case 'espacio':
      return validarEspacio(r)
    case 'resumen':
      return null
    default:
      return validarTexto(String(r[paso.id as keyof Respuestas] ?? ''), paso)
  }
}

/** Posición del primer paso incompleto, o -1 si no falta nada. */
export function primerPasoIncompleto(r: Respuestas): number {
  return PASOS.findIndex((p) => validarPaso(p, r) !== null)
}
