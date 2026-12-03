import { COLORES } from './formasHex'

/**
 * CHIP — filtro o etiqueta chica, rectangular. Con onClick es un botón
 * (aria-pressed). Activo se rellena con su color (ink por defecto).
 */
export default function Chip({ activo = false, color = 'ink', onClick, children, className = '' }) {
  const c = COLORES[color]
  const Etiqueta = onClick ? 'button' : 'span'
  return (
    <Etiqueta
      {...(onClick ? { type: 'button', onClick, 'aria-pressed': activo } : {})}
      className={`inline-flex min-h-[40px] items-center gap-2 border-2 border-ink px-4 text-nota font-bold transition-colors duration-150 ${
        activo ? '' : `bg-paper text-ink ${onClick ? 'hover:bg-ink hover:text-paper' : ''}`
      } ${className}`}
      style={activo ? { background: c.fondo, color: c.texto } : undefined}
    >
      {children}
    </Etiqueta>
  )
}
