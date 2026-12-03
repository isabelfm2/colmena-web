// ─────────────────────────────────────────────────────────────
//  TEXTOS DE LA PANTALLA DE ENTRADA ("/")
// ─────────────────────────────────────────────────────────────

import { RUTAS } from '../config/rutas'

export const entrada = {
  frase: 'Un sistema para activar la memoria en los espacios culturales.',
  /** Las dos filas de abajo: la palabra grande, su descripción y a dónde lleva. */
  filas: [
    {
      id: 'explorar',
      palabra: 'Explorar',
      linea: 'Qué se está activando en la ciudad y en qué espacios.',
      ruta: RUTAS.explorar,
    },
    {
      id: 'crear',
      palabra: 'Crear',
      linea: 'Cómo trabajamos, qué piezas usamos y cómo armar la tuya.',
      ruta: RUTAS.crear,
    },
  ],
}
