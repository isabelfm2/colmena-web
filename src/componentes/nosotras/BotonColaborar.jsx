import { CONTACTO, enlaceContacto } from '../../config/contacto'
import { nosotrasTextos } from '../../content/nosotras'

/**
 * El botón de la pantalla final de Nosotras: negro, con borde fino, y se
 * invierte al pasar el mouse. A dónde lleva: src/config/contacto.js.
 */
export default function BotonColaborar({ className = '', ...resto }) {
  // Un link a otra web se abre aparte; el mail, no.
  const externo = Boolean(CONTACTO.link)
  return (
    <a
      href={enlaceContacto()}
      {...(externo ? { target: '_blank', rel: 'noreferrer' } : {})}
      {...resto}
      className={`inline-flex min-h-[48px] items-center justify-center border border-ink bg-ink px-3 py-2 text-center text-boton font-bold text-paper transition-colors duration-150 hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink ${className}`}
    >
      {nosotrasTextos.colaborar}
    </a>
  )
}
