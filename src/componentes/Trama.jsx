import { forwardRef } from 'react'
import tramaSvg from '../trama/trama.svg?raw'
import Botones from './Botones'

/**
 * El dibujo completo: 42 líneas con nombre, exportadas de Figma.
 *
 * IMPORTANTE: el SVG ocupa toda la pantalla y el zoom se hace moviendo
 * su viewBox, no con un transform de CSS. Con transform el navegador
 * dibuja el SVG una sola vez a tamaño chico y después estira ese dibujo
 * como si fuera una foto: por eso se veían las líneas pixeladas. Con el
 * viewBox vuelve a dibujar los vectores en cada cuadro y quedan nítidas
 * a cualquier zoom.
 *
 * Es decorativo, así que se oculta a los lectores de pantalla.
 */
const Trama = forwardRef(function Trama({ botones, alAbrirFormulario }, ref) {
  return (
    <svg
      ref={ref}
      className="block h-full w-full text-ink"
      focusable="false"
    >
      <g aria-hidden="true" dangerouslySetInnerHTML={{ __html: tramaSvg }} />
      <Botones ref={botones} alAbrirFormulario={alAbrirFormulario} />
    </svg>
  )
})

export default Trama
