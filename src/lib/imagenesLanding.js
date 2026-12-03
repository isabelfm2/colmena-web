import { IMAGENES_LANDING } from '../content/landingImages'

// Las imágenes que haya en src/assets/landing/ (si no hay ninguna, queda vacío).
const ARCHIVOS = import.meta.glob('../assets/landing/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

/**
 * La URL de la imagen de un slot de src/content/landingImages.ts, o null si
 * el slot está vacío o el archivo no existe (en ese caso no se dibuja nada).
 * El valor del slot puede ser el nombre con extensión ("foto.jpg") o sin ella
 * ("que-es-colmena": se toma el primer archivo con ese nombre).
 */
export function urlDeSlot(slot) {
  const nombre = IMAGENES_LANDING[slot]
  if (!nombre) return null
  const clave = Object.keys(ARCHIVOS).find((k) => {
    const archivo = k.split('/').pop()
    return archivo === nombre || archivo.replace(/.[^.]+$/, '') === nombre
  })
  return clave ? ARCHIVOS[clave] : null
}
