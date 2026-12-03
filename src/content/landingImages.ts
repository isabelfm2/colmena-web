// ─────────────────────────────────────────────────────────────
//  FOTOS DE LA LANDING
//
//  Para cambiar una foto:
//    1. Copiá el archivo a  src/assets/landing/
//    2. Escribí su nombre acá (sin extensión o con ella).
//
//  Con el slot vacío ('') no se dibuja ninguna imagen ni relleno.
// ─────────────────────────────────────────────────────────────

export type SlotLanding = 'foto'

/** slot → nombre del archivo dentro de src/assets/landing/ ('' = sin foto). */
export const IMAGENES_LANDING: Record<SlotLanding, string> = {
  // La foto que va dentro del hexágono grande. Se recorta sola (cover).
  foto: 'que-es-colmena',
}
