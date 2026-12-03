// ─────────────────────────────────────────────────────────────
//  TIPOS DE MEMORIA
//
//  Los usan el formulario (paso 3, los hexágonos) y el mapa (filtro y
//  color de los pines). Se definen una sola vez, acá.
//
//  "familia" es el nombre del tipo en el sistema de color (civica,
//  migratoria, artistica). "color" es el principal (el fondo) y "texto" el color que va encima:
//  salen de getMemoriaColors (src/lib/memoria.ts) y de tokens.css, nunca
//  se escriben a mano. "trazo" es el contorno de los hexágonos (el
//  mismo principal).
// ─────────────────────────────────────────────────────────────

import { getMemoriaColors, type TipoMemoria as Familia } from '../lib/memoria'

export interface TipoMemoria {
  id: string
  /** Nombre en el sistema de color: civica | migratoria | artistica. */
  familia: Familia
  nombre: string
  descripcion: string
  /** Color principal (referencia a una variable de tokens.css). */
  color: string
  /** Color del texto sobre el principal. */
  texto: string
  trazo: string
}

const tipo = (
  id: string,
  familia: Familia,
  nombre: string,
  descripcion: string,
): TipoMemoria => {
  const c = getMemoriaColors(familia)
  return { id, familia, nombre, descripcion, color: c.principal, texto: c.texto, trazo: c.principal }
}

export const tiposMemoria: TipoMemoria[] = [
  tipo('civico-politica', 'civica', 'Cívico-política', '[placeholder] Memoria ligada a hechos y luchas de la vida pública.'),
  tipo('migratoria', 'migratoria', 'Migratoria', '[placeholder] Memoria de los desplazamientos y las llegadas.'),
  tipo('artistica', 'artistica', 'Artística', '[placeholder] Memoria que se cuenta a través de obras y expresiones.'),
]

export const tipoMemoriaPorId = (id: string): TipoMemoria | undefined =>
  tiposMemoria.find((t) => t.id === id)
