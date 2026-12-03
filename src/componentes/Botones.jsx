import { forwardRef } from 'react'
import botonesSvg from '../figma/botones.svg?raw'

/**
 * Los cuatro botones hexagonales que aparecen sobre la trama en el
 * último encuadre: GENERAR EXPERIENCIA, ESPACIOS, CATÁLOGO y
 * NOSOTRAS.
 *
 * Son el export de Figma tal cual, con las dos variantes del
 * componente: el hexágono vacío y el hexágono relleno. Al pasar el
 * mouse (o al llegar con el teclado) se cambia uno por otro: lo que
 * cambia es el botón entero, no solo el texto.
 *
 * Los estilos y los colores de cada uno están en src/index.css, y
 * los colores en tailwind.config.js.
 *
 * GENERAR EXPERIENCIA abre el formulario de iniciar sesión. Los otros
 * tres todavía no llevan a ningún lado.
 *
 * Arranca escondido y entra junto con el header.
 */
const Botones = forwardRef(function Botones({ alAbrirFormulario }, ref) {
  return (
    <g
      ref={ref}
      opacity="0"
      style={{ visibility: 'hidden' }}
      // Los botones son HTML de Figma adentro de un string: el click se
      // atiende acá, mirando cuál de los cuatro fue.
      onClick={(e) => {
        const boton = e.target.closest?.('.boton')
        if (!boton) return
        e.preventDefault()
        if (boton.dataset.color === 'generar') alAbrirFormulario?.()
      }}
      dangerouslySetInnerHTML={{ __html: botonesSvg }}
    />
  )
})

export default Botones
