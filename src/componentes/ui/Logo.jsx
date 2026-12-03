import { Link } from 'react-router-dom'
import { RUTAS } from '../../config/rutas'
import { marca } from '../../content/generales'

/**
 * EL LOGO — public/brand/logo-colmena.svg, en un solo lugar.
 *
 * Se usa como máscara para que tome el color del texto (currentColor): así
 * el mismo archivo se lee sobre blanco, negro o color, y en modo oscuro.
 * El alto se da con la clase (por ejemplo "h-12"); el ancho sale solo.
 */
// BASE_URL: la carpeta donde vive el sitio ('/' en desarrollo, '/colmena-web/' en GitHub Pages).
const MASCARA = `url(${import.meta.env.BASE_URL}brand/logo-colmena.svg) center / contain no-repeat`

export default function Logo({ className = 'h-12', enlace = true }) {
  const dibujo = (
    <span
      aria-hidden="true"
      className={`block aspect-[2660/1300] bg-current ${className}`}
      style={{ WebkitMask: MASCARA, mask: MASCARA }}
    />
  )
  if (!enlace) return dibujo
  return (
    <Link to={RUTAS.entrada} aria-label={`${marca.nombre}, ir al inicio`} className="block">
      {dibujo}
    </Link>
  )
}
