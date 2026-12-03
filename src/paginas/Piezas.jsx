import { useCallback, useEffect, useRef, useState } from 'react'
import CapaPartes from '../componentes/piezas/CapaPartes'
import Ruleta from '../componentes/piezas/Ruleta'
import EncabezadoPagina from '../componentes/ui/EncabezadoPagina'
import Entra from '../componentes/ui/Entra'
import { piezasTextos } from '../content/paginas'
import { piezasExpositivas } from '../services/piezas'

/**
 * /crear/piezas — la ruleta con las configuraciones del kit y, debajo, los
 * datos de la que está al frente y las partes que usa. Una parte se destaca al
 * pasar el mouse (o tocar) en la lista o en su punto de la imagen.
 */
export default function Piezas() {
  const piezas = piezasExpositivas()
  const [vuelta, setVuelta] = useState(0)
  // Lo que está bajo el mouse o con foco, y lo que quedó elegido con un click.
  const [encima, setEncima] = useState(null)
  const [fija, setFija] = useState(null)
  const escena = useRef(null)
  const toque = useRef({ tactil: false })
  const pieza = piezas[((vuelta % piezas.length) + piezas.length) % piezas.length]
  const activa = encima ?? fija

  useEffect(() => {
    document.title = `${piezasTextos.titulo} · Colmena`
  }, [])

  // Al girar no queda ninguna parte elegida.
  const girar = useCallback((pasos) => {
    if (!pasos) return
    setVuelta((v) => v + pasos)
    setEncima(null)
    setFija(null)
  }, [])

  // Escape suelta la parte elegida.
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key !== 'Escape') return
      setEncima(null)
      setFija(null)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

  const partes = {
    // Con el dedo no hay "pasar por arriba": ahí manda el toque.
    alEntrar: (id, e) => e.pointerType === 'mouse' && setEncima(id),
    alSalir: () => setEncima(null),
    alEnfocar: (id, e) => e.target.matches(':focus-visible') && setEncima(id),
    alApoyar: (e) => (toque.current.tactil = e.pointerType !== 'mouse'),
    alTocar: (id) => {
      const soltar = fija === id
      setFija(soltar ? null : id)
      if (soltar) setEncima(null)
    },
  }

  /** Desde la lista: si la imagen quedó fuera de la pantalla, se la trae. */
  const tocarEnLista = (id) => {
    partes.alTocar(id)
    const r = escena.current.getBoundingClientRect()
    const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 72)
    if (fija === id || visible >= r.height * 0.6) return
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    escena.current.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' })
  }

  return (
    <>
      <EncabezadoPagina titulo={piezasTextos.titulo} bajada={piezasTextos.bajada} />

      <Entra desde="fade" orden={2}>
        <div ref={escena} className="scroll-mt-[calc(var(--alto-nav)+8px)]">
          <Ruleta piezas={piezas} vuelta={vuelta} alGirar={girar}>
            <CapaPartes pieza={pieza} activa={activa} puntos={partes} />
          </Ruleta>
        </div>
      </Entra>

      <Entra desde="sube" className="mx-auto grid max-w-[1040px] gap-8 px-margen py-16 md:grid-cols-[2fr_3fr] md:gap-16">
        <section aria-live="polite" aria-atomic="true">
          <h2 className="m-0 text-subtitulo font-bold">{pieza.nombre}</h2>
          <p className="m-0 mt-2 text-nota text-gris">
            {piezasTextos.codigo} {pieza.codigo}
          </p>
          <p className="m-0 mt-4 max-w-[44ch] text-texto">{pieza.descripcion}</p>
        </section>

        <section aria-labelledby="partes">
          <h2 id="partes" className="m-0 border-b-2 border-ink pb-2 text-subtitulo font-bold">
            {piezasTextos.partes}
          </h2>
          <ul className="m-0 list-none p-0">
            {pieza.partes.map((p) => (
              <li key={p.id} className="border-b border-ink/20">
                <button
                  type="button"
                  aria-pressed={p.id === activa}
                  onPointerEnter={(e) => partes.alEntrar(p.id, e)}
                  onPointerLeave={partes.alSalir}
                  onPointerDown={partes.alApoyar}
                  onFocus={(e) => partes.alEnfocar(p.id, e)}
                  onBlur={partes.alSalir}
                  onClick={() => tocarEnLista(p.id)}
                  className={`flex w-full items-baseline justify-between gap-4 px-2 py-3 text-left transition-colors duration-150 ${
                    p.id === activa ? 'bg-ink text-paper' : ''
                  }`}
                >
                  <span>
                    <span className="block text-texto">{p.nombre}</span>
                    <span className="block text-nota opacity-70">
                      {/* El tipo solo se aclara si el nombre no lo dice ya. */}
                      {piezasTextos.tipos[p.tipo] !== p.nombre && `${piezasTextos.tipos[p.tipo] ?? p.tipo} · `}
                      {p.codigo}
                    </span>
                  </span>
                  <span className="shrink-0 text-texto" aria-label={piezasTextos.cantidad(p.cantidad)}>
                    × {p.cantidad}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </Entra>
    </>
  )
}
