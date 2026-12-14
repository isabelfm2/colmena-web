import { EXHIBICIONES, EXHIBICION_POR_DEFECTO, EXHIBICION_POR_RECUERDO } from '../config/exhibiciones'
import type { Exhibicion } from '../config/exhibiciones'
import type { Respuestas } from './proyectos'

/**
 * LA regla: qué sala con exhibición corresponde a un resultado del formulario.
 * Depende solo del tipo de recuerdo, así que las mismas respuestas dan siempre
 * la misma sala, y siempre devuelve una de las dos.
 */
export const elegirExhibicion = (r: Pick<Respuestas, 'tipoMemoria'>): Exhibicion =>
  EXHIBICIONES[EXHIBICION_POR_RECUERDO[r.tipoMemoria] ?? EXHIBICION_POR_DEFECTO]
