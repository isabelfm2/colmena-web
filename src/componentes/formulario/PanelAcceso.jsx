import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { panelAcceso as T } from '../../content/cuenta'
import FormularioAcceso from './FormularioAcceso'

const MODOS = ['ingresar', 'registro']
const FOCALIZABLES = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'

/**
 * EL PANEL DE ACCESO — un diálogo modal con "Ingresar" y "Crear cuenta".
 *
 * Se abre encima del formulario, sin cambiar de página. Cierra con el botón,
 * con Esc o con un click afuera; el foco queda atrapado adentro mientras
 * está abierto y lo devuelve quien lo abrió (GenerarExperiencia).
 *
 *   accion    → 'generar' | 'guardar' (cambia el título)
 *   alExito   → se entró bien: quien lo abrió cierra el panel y sigue
 *   alCerrar  → se cerró sin entrar
 *
 * Va en un portal (no adentro del <form> del formulario): los eventos de
 * React suben por los portales y el "enviar" de acá dispararía el de allá.
 */
export default function PanelAcceso({ accion, alExito, alCerrar }) {
  const [modo, setModo] = useState('ingresar')
  const caja = useRef(null)
  const id = useId()

  // Foco adentro al abrir; scroll de la página bloqueado mientras está abierto.
  useEffect(() => {
    caja.current?.querySelector('[role="tab"][aria-selected="true"]')?.focus()
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previo
    }
  }, [])

  const alTeclear = (ev) => {
    if (ev.key === 'Escape') {
      ev.stopPropagation()
      alCerrar()
      return
    }
    if (ev.key !== 'Tab') return
    // Foco atrapado: Tab da la vuelta dentro del diálogo.
    const items = [...caja.current.querySelectorAll(FOCALIZABLES)].filter((el) => el.offsetParent !== null)
    if (!items.length) return
    const primero = items[0]
    const ultimo = items[items.length - 1]
    if (ev.shiftKey && document.activeElement === primero) {
      ev.preventDefault()
      ultimo.focus()
    } else if (!ev.shiftKey && document.activeElement === ultimo) {
      ev.preventDefault()
      primero.focus()
    }
  }

  const flechasDePestanas = (ev) => {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return
    ev.preventDefault()
    const siguiente = MODOS[(MODOS.indexOf(modo) + 1) % MODOS.length]
    setModo(siguiente)
    requestAnimationFrame(() => caja.current?.querySelector('[role="tab"][aria-selected="true"]')?.focus())
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgb(0_0_0/0.6)] p-4"
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) alCerrar()
      }}
    >
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-titulo`}
        aria-describedby={`${id}-bajada`}
        onKeyDown={alTeclear}
        className="max-h-full w-full max-w-[480px] overflow-y-auto border-2 border-ink bg-paper p-6 text-ink"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-titulo`} className="m-0 text-subtitulo font-bold">
            {accion === 'guardar' ? T.tituloGuardar : T.tituloGenerar}
          </h2>
          <button
            type="button"
            onClick={alCerrar}
            aria-label={T.cerrar}
            className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center bg-transparent text-titulo leading-none hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <p id={`${id}-bajada`} className="m-0 mt-3 font-mono text-[14px] leading-[1.5]">
          {T.bajada}
        </p>

        <div role="tablist" aria-label="Acceso" className="mt-6 grid grid-cols-2 border-2 border-ink">
          {MODOS.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              id={`${id}-tab-${m}`}
              aria-selected={modo === m}
              aria-controls={`${id}-panel`}
              tabIndex={modo === m ? 0 : -1}
              onClick={() => setModo(m)}
              onKeyDown={flechasDePestanas}
              className={`min-h-[44px] px-3 text-boton font-bold ${
                modo === m ? 'bg-ink text-paper' : 'bg-paper text-ink hover:bg-ink/10'
              } ${m === 'registro' ? 'border-l-2 border-ink' : ''}`}
            >
              {T.pestanas[m]}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${modo}`} className="mt-5">
          <FormularioAcceso key={modo} modo={modo} alExito={alExito} alCambiarModo={setModo} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
