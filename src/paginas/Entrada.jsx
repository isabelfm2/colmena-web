import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import AperturaLogo from '../componentes/entrada/AperturaLogo'
import FilasEntrada from '../componentes/entrada/FilasEntrada'
import PanalEntrada from '../componentes/entrada/PanalEntrada'
import { entrada } from '../content/entrada'
import { DURACION, avanceBotones } from '../lib/aperturaLogo'
import { planoEntrada } from '../lib/panalEntrada'
import '../styles/entrada.css'

/**
 * La apertura solo corre la primera vez por sesión (sessionStorage). Para verla de
 * nuevo sin cerrar la pestaña: entrar a /?apertura (ignora la marca).
 */
const CLAVE_APERTURA = 'colmena-apertura-vista'
const debeAnimar = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (new URLSearchParams(window.location.search).has('apertura')) return true
  try {
    return !sessionStorage.getItem(CLAVE_APERTURA)
  } catch {
    return true
  }
}

/**
 * "/" — la pantalla de entrada: el logo y la frase sobre una grilla de líneas
 * muy sutiles que sigue la medida de los hexágonos del propio logo. Una sola
 * pantalla, sin nav ni footer, con las dos filas (Explorar y Crear) pegadas
 * abajo. La grilla y la posición de cada cosa salen de src/lib/panalEntrada.ts;
 * las perillas, de src/config/entrada.ts.
 *
 * La primera vez por sesión arranca la apertura del logo (AperturaLogo): el logo
 * se arma, se dibuja la grilla desde el logo hacia afuera y por último aparecen
 * la frase y las filas, que hasta entonces no se pueden clickear ni enfocar. Las
 * veces siguientes (o con "reducir movimiento") aparece todo ya terminado.
 */
export default function Entrada() {
  const marco = useRef(null)
  const [medida, setMedida] = useState(null)
  const [animar] = useState(debeAnimar)
  const [listo, setListo] = useState(!animar)

  // El reloj lo lleva AperturaLogo; la grilla, la frase y las filas se pintan con su tiempo.
  const t = useRef(animar ? 0 : DURACION)
  const pintaPanal = useRef(null)
  const frase = useRef(null)
  const filas = useRef(null)
  const yaListo = useRef(!animar)

  const pintar = useCallback((tiempo) => {
    t.current = tiempo
    pintaPanal.current?.(tiempo)
    const k = avanceBotones(tiempo)
    if (filas.current) {
      filas.current.style.opacity = String(k)
      filas.current.style.transform = k >= 1 ? '' : `translateY(${12 * (1 - k)}px)`
    }
    if (frase.current) frase.current.style.opacity = String(k)
    if (k >= 1 && !yaListo.current) {
      yaListo.current = true
      setListo(true)
    }
  }, [])

  useEffect(() => {
    document.title = 'Colmena'
    if (animar) {
      try {
        sessionStorage.setItem(CLAVE_APERTURA, '1')
      } catch {
        // sin sessionStorage: la apertura corre cada vez
      }
    }
  }, [animar])

  // Se mide la pantalla y se arma la grilla de nuevo cuando cambia.
  useLayoutEffect(() => {
    const medir = () => {
      const r = marco.current.getBoundingClientRect()
      setMedida((m) => (m && m.W === r.width && m.H === r.height ? m : { W: r.width, H: r.height }))
    }
    medir()
    const o = new ResizeObserver(medir)
    o.observe(marco.current)
    return () => o.disconnect()
  }, [])

  const plano = medida ? planoEntrada(medida.W, medida.H) : null

  // Cuando aparecen la frase y las filas (o cambian de lugar) se les da el estado del momento.
  const hayPlano = plano !== null
  useLayoutEffect(() => {
    if (hayPlano) pintar(t.current)
  }, [hayPlano, pintar])

  return (
    <main ref={marco} className="relative h-dvh overflow-hidden bg-paper text-ink">
      {plano && (
        <>
          <PanalEntrada lineas={plano.lineas} ancho={medida.W} alto={medida.H} mascara={plano.mascara} tRef={t} pintaRef={pintaPanal} />

          <AperturaLogo vista={plano.vista} animar={animar} alTiempo={pintar} />

          <h1
            ref={frase}
            className="absolute inset-x-0 m-0 px-margen text-balance text-center font-display text-frase font-normal italic sm:whitespace-nowrap"
            style={{ top: plano.fraseTop }}
          >
            {entrada.frase}
          </h1>

          <FilasEntrada refRaiz={filas} activas={listo} filas={entrada.filas} alto={plano.alturaFila} />
        </>
      )}
    </main>
  )
}
