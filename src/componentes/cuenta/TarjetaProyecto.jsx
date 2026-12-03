import { useEffect, useRef, useState } from 'react'
import { cuenta as T } from '../../content/cuenta'
import { tipoCanonico } from '../../lib/memoria'
import { COLORES } from '../ui/formasHex'

/**
 * Colores de cada tarjeta, por el tema del proyecto (tipoCanonico de
 * respuestas.tipoMemoria), igual que el formulario. Sin tema: negro.
 *   fondo   → el color de la tarjeta
 *   acento  → etiqueta del tema y título (solo texto grande)
 *   texto   → el texto chico, el borde de los botones y el link
 */
const PALETAS = {
  civica: { ...COLORES.civica, texto: 'var(--blanco)', acento: COLORES.civica.texto },
  // Sobre el crema el texto chico es negro fijo (no --ink: en modo oscuro se vuelve claro).
  migratoria: { ...COLORES.migratoria, texto: '#000', acento: COLORES.migratoria.texto },
  artistica: { ...COLORES.artistica, texto: 'var(--blanco)', acento: COLORES.artistica.texto },
  ninguno: { fondo: COLORES.ink.fondo, texto: COLORES.ink.texto, acento: COLORES.ink.texto },
}

/** La esquina de arriba a la izquierda, cortada en diagonal (px). */
const CORTE = 44

const BOTON =
  'inline-flex min-h-[44px] items-center justify-center border-2 border-[color:var(--tarjeta-texto)] bg-transparent px-5 font-display text-[16px] font-bold text-[color:var(--tarjeta-texto)] transition-colors duration-150 hover:bg-[color:var(--tarjeta-texto)] hover:text-[color:var(--tarjeta-fondo)] focus-visible:bg-[color:var(--tarjeta-texto)] focus-visible:text-[color:var(--tarjeta-fondo)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--tarjeta-texto)]'

const fechaLarga = (iso) =>
  new Date(iso).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

/**
 * Una tarjeta de proyecto guardado.
 *   proyecto    → { id, titulo, respuestas, actualizadoEn }
 *   alContinuar → (id) => void
 *   alEliminar  → (id) => void (se llama recién cuando se confirma)
 */
export default function TarjetaProyecto({ proyecto, alContinuar, alEliminar }) {
  const [confirmando, setConfirmando] = useState(false)
  const primerBoton = useRef(null)
  const linkEliminar = useRef(null)
  const volverAlLink = useRef(false)

  const tema = tipoCanonico(proyecto.respuestas?.tipoMemoria) ?? 'ninguno'
  const { fondo, texto, acento } = PALETAS[tema]

  // Al pedir confirmación el foco va al primer botón; al cancelar, vuelve al link.
  useEffect(() => {
    if (confirmando) primerBoton.current?.focus()
    else if (volverAlLink.current) {
      volverAlLink.current = false
      linkEliminar.current?.focus()
    }
  }, [confirmando])

  const cancelar = () => {
    volverAlLink.current = true
    setConfirmando(false)
  }

  return (
    <article
      className="flex min-h-[300px] flex-col p-6"
      style={{
        '--tarjeta-fondo': fondo,
        '--tarjeta-texto': texto,
        background: fondo,
        color: texto,
        clipPath: `polygon(${CORTE}px 0, 100% 0, 100% 100%, 0 100%, 0 ${CORTE}px)`,
      }}
    >
      <p className="m-0 font-mono text-[13px] uppercase tracking-[0.04em]" style={{ color: acento }}>
        {T.temas[tema]}
      </p>
      <h3
        className="m-0 mt-3 break-words font-display text-[30px] font-bold leading-[1.05] tracking-[-0.02em]"
        style={{ color: acento }}
      >
        {proyecto.titulo || T.proyectoSinTitulo}
      </h3>
      <p className="m-0 mt-3 font-mono text-[13px]">{T.guardadoEl(fechaLarga(proyecto.actualizadoEn))}</p>

      {confirmando ? (
        <div
          className="mt-auto flex flex-col gap-3 pt-8"
          onKeyDown={(ev) => {
            if (ev.key === 'Escape') {
              ev.stopPropagation()
              cancelar()
            }
          }}
        >
          <p className="m-0 font-mono text-[14px] font-bold">{T.confirmarEliminar.pregunta}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button ref={primerBoton} type="button" onClick={() => alEliminar(proyecto.id)} className={BOTON}>
              {T.confirmarEliminar.si}
            </button>
            <button type="button" onClick={cancelar} className={BOTON}>
              {T.confirmarEliminar.no}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-8">
          <button type="button" onClick={() => alContinuar(proyecto.id)} className={BOTON}>
            {T.continuarCorto}
          </button>
          <button
            ref={linkEliminar}
            type="button"
            onClick={() => setConfirmando(true)}
            aria-label={`${T.eliminar}: ${proyecto.titulo || T.proyectoSinTitulo}`}
            className="bg-transparent p-1 font-mono text-[14px] text-[color:var(--tarjeta-texto)] underline underline-offset-4 opacity-80 hover:no-underline hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--tarjeta-texto)]"
          >
            {T.eliminar}
          </button>
        </div>
      )}
    </article>
  )
}
