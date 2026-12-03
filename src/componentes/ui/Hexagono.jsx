import { FORMA_HEX } from './formasHex'

/**
 * Un hexágono con contorno, hecho con dos capas recortadas (clip-path):
 * la de afuera es el contorno y la de adentro el relleno.
 *
 * Es plano a propósito: sin sombras ni degradés.
 *
 *   fondo → color de adentro      trazo → color del contorno
 *   grosor → ancho del contorno en px
 */
export default function Hexagono({
  fondo = 'transparent',
  trazo = 'var(--ink)',
  grosor = 2,
  className = '',
  style,
  children,
}) {
  return (
    <div
      className={`relative aspect-[1.1547/1] ${className}`}
      style={{ clipPath: FORMA_HEX, background: trazo, ...style }}
    >
      <div
        className="absolute flex items-center justify-center"
        style={{ inset: grosor, clipPath: FORMA_HEX, background: fondo }}
      >
        {children}
      </div>
    </div>
  )
}
