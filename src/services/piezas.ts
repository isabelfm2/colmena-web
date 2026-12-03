// ─────────────────────────────────────────────────────────────
//  PIEZAS EXPOSITIVAS (/crear/piezas)
//
//  Las configuraciones del kit viven en src/data/piezas.json. Para poner
//  las reales se reemplaza ese archivo; las imágenes van en public/piezas/
//  (ver public/piezas/LEEME.txt).
// ─────────────────────────────────────────────────────────────

import piezasJson from '../data/piezas.json'

export type TipoParte = 'barra' | 'nexo' | 'base' | 'luz' | 'panel' | 'tela' | 'mesa'

export interface Parte {
  id: string
  nombre: string
  tipo: TipoParte
  codigo: string
  medida: string
  material: string
  cantidad: number
  /** Imagen del mismo tamaño que la de la pieza, con solo esa parte. */
  overlay?: string
  /** Dónde va el punto sobre la imagen, en % del ancho y del alto. */
  hotspot?: { x: number; y: number }
}

export interface Pieza {
  id: string
  nombre: string
  codigo: string
  descripcion: string
  imagen: string
  partes: Parte[]
}

export const piezasExpositivas = (): Pieza[] => piezasJson as Pieza[]
