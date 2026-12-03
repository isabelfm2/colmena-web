import { useCallback, useEffect, useRef, useState } from 'react'
import Trama from './Trama'
import Textos from './Textos'
import Encabezado from './Encabezado'
import { usaCamara } from '../hooks/usaCamara'
import { usaDibujado } from '../hooks/usaDibujado'
import { usaTextos } from '../hooks/usaTextos'
import { usaEncabezado } from '../hooks/usaEncabezado'
import { CAMARA } from '../datos/encuadres'
import { PANTALLAS } from '../datos/linea-de-tiempo'

const pideMenosMovimiento = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Escena({ alAbrirFormulario }) {
  const seccion = useRef(null)
  const visor = useRef(null)
  const svg = useRef(null)
  const capa = useRef(null)
  const encabezado = useRef(null)
  const botones = useRef(null)
  const indicador = useRef(null)

  // La secuencia se ve UNA vez. Cuando la cámara llega al último
  // encuadre, la secuencia "termina": se saca del medio y la página
  // queda en el frame 8, con scroll normal, sin poder volver atrás.
  // Para verla de nuevo hay que apretar el logo.
  // Quien pidió menos movimiento arranca directamente en el final.
  const [terminada, setTerminada] = useState(pideMenosMovimiento)

  // Dónde hay que dejar el scroll al sacar la secuencia, para que lo
  // que se ve en pantalla no se mueva ni un píxel.
  const salto = useRef(null)

  const alTerminar = useCallback(() => {
    const alto = seccion.current ? seccion.current.offsetHeight : 0
    // Mientras dura la secuencia, la pantalla está fija. Lo que se
    // scrolleó de más después del fin es lo que ya se estaba
    // viendo de la sección de abajo: eso es lo que hay que conservar.
    salto.current = Math.max(0, window.scrollY - (alto - window.innerHeight))
    setTerminada(true)
  }, [])

  const reiniciar = useCallback(() => {
    window.scrollTo(0, 0)
    if (pideMenosMovimiento()) return // sin animación que repetir
    setTerminada(false)
  }, [])

  // Ojo con el orden: el dibujado arma las máscaras y los textos
  // arman sus letras antes de que la cámara pinte el primer cuadro.
  /* oxlint-disable react/refs */
  const alDibujar = usaDibujado({ svg })
  const alEscribir = usaTextos({ capa })
  const nodosFinales = useRef([encabezado, botones]).current
  const alMostrarFinal = usaEncabezado({ nodos: nodosFinales })

  // La lista se arma una sola vez: los tres son refs, no cambian.
  const avisar = useRef([alDibujar, alEscribir, alMostrarFinal]).current

  usaCamara({ seccion, visor, svg, indicador, avisar, terminada, alTerminar })
  /* oxlint-enable react/refs */

  // Esto va DESPUÉS de usaCamara a propósito: primero se desarma el
  // scroll atado a la secuencia, y recién después movemos el scroll.
  useEffect(() => {
    if (terminada && salto.current !== null) {
      window.scrollTo(0, salto.current)
      salto.current = null
    }
  }, [terminada])

  // Atajo para revisar la escena desde la consola del navegador sin
  // tener que scrollear: probarEscena(0.5) salta a la mitad.
  // Solo existe mientras trabajamos; no va a la web publicada.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.probarEscena = (avance, vista) =>
      avisar.forEach((cb) => cb.current?.(avance, vista))
    window.probarFinal = alTerminar
    window.probarReinicio = reiniciar
    return () => {
      delete window.probarEscena
      delete window.probarFinal
      delete window.probarReinicio
    }
  }, [avisar, alTerminar, reiniciar])

  return (
    <section
      ref={seccion}
      // Mientras corre la secuencia ocupa muchas pantallas de scroll
      // (es lo que "gasta" la animación). Ya terminada, una sola.
      style={{ height: terminada ? '100vh' : `${PANTALLAS * 100}vh` }}
      aria-label="Secuencia de apertura"
    >
      {/* El visor es lo que queda fijo mientras dura la secuencia. */}
      <div ref={visor} className="relative h-screen w-screen overflow-hidden bg-paper">
        <Trama ref={svg} botones={botones} alAbrirFormulario={alAbrirFormulario} />

        {/* Los textos van encima de la trama y se mueven con ella. */}
        <div ref={capa} className="pointer-events-none absolute inset-0 z-textos">
          <Textos />
        </div>

        <Encabezado
          ref={encabezado}
          alReiniciar={reiniciar}
          alAbrirFormulario={alAbrirFormulario}
        />

        {/* Cartelito de control. Se apaga en src/datos/encuadres.js */}
        {CAMARA.mostrarIndicador && (
          <p
            ref={indicador}
            className="pointer-events-none absolute bottom-margen left-margen z-header whitespace-pre text-nota text-ink/60"
          />
        )}
      </div>
    </section>
  )
}
