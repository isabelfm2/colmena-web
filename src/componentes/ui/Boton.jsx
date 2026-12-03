import { Link } from 'react-router-dom'

/**
 * El botón de las páginas: rectángulo plano con borde de 2 px. Al pasar el
 * mouse o enfocarlo se invierte.
 *
 *   <Boton to={RUTAS.generar} variante="lleno">…</Boton>   → link
 *   <Boton onClick={...}>Guardar</Boton>                 → botón
 *
 * variante: 'lleno' (negro) o 'contorno' (blanco).
 */
const VARIANTES = {
  lleno: 'bg-ink text-paper enabled:hover:bg-paper enabled:hover:text-ink focus-visible:bg-paper focus-visible:text-ink',
  contorno: 'bg-paper text-ink enabled:hover:bg-ink enabled:hover:text-paper focus-visible:bg-ink focus-visible:text-paper',
}
// Los links no tienen estado "enabled": usan el hover común.
const VARIANTES_LINK = Object.fromEntries(Object.entries(VARIANTES).map(([k, v]) => [k, v.replaceAll('enabled:hover', 'hover')]))

export default function Boton({ to, variante = 'contorno', className = '', children, ...resto }) {
  const Etiqueta = to ? Link : 'button'
  const propios = to ? { to } : { type: 'button' }
  return (
    <Etiqueta
      {...propios}
      {...resto}
      className={`inline-flex min-h-[48px] items-center justify-center border-2 border-ink px-6 py-2 text-center text-boton font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${
        (to ? VARIANTES_LINK : VARIANTES)[variante]
      } ${className}`}
    >
      {children}
    </Etiqueta>
  )
}
