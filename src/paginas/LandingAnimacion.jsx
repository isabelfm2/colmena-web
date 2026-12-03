import { useCallback, useEffect, useState } from 'react'
import Escena from '../componentes/Escena'
import Final from '../componentes/Final'
import Formulario from '../componentes/Formulario'
import SelectorDeEncuadres from '../componentes/SelectorDeEncuadres'

// Con ?encuadres en la dirección se abre la herramienta para elegir
// encuadres a ojo. No afecta a la web: es solo para trabajar.
const modoEncuadres =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).has('encuadres')

/**
 * La animación de apertura, tal cual estaba: la secuencia atada al
 * scroll, el frame 8 y el modal de iniciar sesión de Figma.
 *
 * Quedó archivada en /animacion. Es exactamente el App.jsx de antes,
 * movido de lugar: nada de adentro cambió.
 */
// La animación de apertura se ve siempre en modo claro, tal como se diseñó.
function useSiempreClaro() {
  useEffect(() => {
    const anterior = document.documentElement.getAttribute('data-theme')
    document.documentElement.setAttribute('data-theme', 'light')
    return () => {
      if (anterior) document.documentElement.setAttribute('data-theme', anterior)
    }
  }, [])
}

export default function LandingAnimacion() {
  useSiempreClaro()
  // El formulario de iniciar sesión se abre desde QUIERO GENERAR MI
  // EXPERIENCIA (header) y desde el hexágono GENERAR EXPERIENCIA.
  const [formulario, setFormulario] = useState(false)
  const abrirFormulario = useCallback(() => setFormulario(true), [])
  const cerrarFormulario = useCallback(() => setFormulario(false), [])

  if (modoEncuadres) return <SelectorDeEncuadres />

  return (
    <>
      {/* "inert" mientras el formulario está abierto: lo de abajo no
          recibe foco ni clicks. */}
      <main className="bg-paper font-display" inert={formulario}>
        <Escena alAbrirFormulario={abrirFormulario} />
        <Final />
      </main>
      {formulario && <Formulario alCerrar={cerrarFormulario} />}
    </>
  )
}
