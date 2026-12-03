import { leerResultado } from './proyectos'
import { salaDeRespuestas } from './formato'
import { generateExperience } from './generator'

/**
 * La última experiencia generada, ya armada: sus respuestas, la sala y
 * lo que devuelve el generador. Lo usan /resultado y la ficha imprimible.
 * Devuelve null si todavía no se generó ninguna.
 */
export function cargarExperienciaActual() {
  const experiencia = leerResultado()
  if (!experiencia) return null
  const sala = salaDeRespuestas(experiencia.respuestas)
  const armada = sala ? generateExperience(experiencia.respuestas, sala) : null
  return { experiencia, sala, armada }
}
