import EtiquetaCategoria from '../ui/EtiquetaCategoria'
import { resultado } from '../../content/paginas'

const T = resultado.datosFicha

/** Un bloque de la ficha: rótulo en mono y contenido. */
function Bloque({ titulo, children, className = '' }) {
  return (
    <section className={`break-inside-avoid border-t border-ink pt-3 ${className}`}>
      <h3 className="m-0 mb-3 text-texto font-bold">{titulo}</h3>
      {children}
    </section>
  )
}

/** Panal de contornos, muy tenue: solo decora la esquina de la ficha. */
function Panal() {
  const centros = [[60, 40], [112, 40], [164, 40], [86, 85], [138, 85], [112, 130], [164, 130]]
  return (
    <svg viewBox="0 0 200 170" aria-hidden="true" className="no-imprimir pointer-events-none absolute right-0 top-0 w-40 opacity-20 lg:w-64">
      {centros.map(([x, y]) => (
        <polygon key={`${x}-${y}`} points={`${x},${y - 30} ${x + 26},${y - 15} ${x + 26},${y + 15} ${x},${y + 30} ${x - 26},${y + 15} ${x - 26},${y - 15}`} fill="none" stroke="currentColor" />
      ))}
    </svg>
  )
}

/**
 * La ficha de la experiencia: título, tipo de recuerdo, brief, espacio
 * sugerido, configuraciones y materiales. Los datos los arma
 * services/ficha.ts. La usan /crear/resultado y la versión imprimible
 * (compacta = una sola columna angosta, sin el panal).
 */
export default function FichaExperiencia({ ficha, compacta = false }) {
  const { caso, sala } = ficha
  const columnas = compacta ? 'grid-cols-2' : 'md:grid-cols-2'
  const datosSala = [
    [T.superficie, sala.superficie],
    [T.altura, sala.altura],
    [T.capacidad, sala.capacidad && T.personas(sala.capacidad)],
    [T.pared, sala.paredUtil],
  ].filter(([, v]) => v)

  return (
    <article className={`relative ${compacta ? '' : 'px-margen py-16'}`}>
      {!compacta && <Panal />}
      <header className="mb-8 flex flex-col items-start gap-3">
        <h2 className={`m-0 max-w-[20ch] font-bold [overflow-wrap:anywhere] ${compacta ? 'text-subtitulo' : 'text-titulo'}`}>{ficha.titulo}</h2>
        <EtiquetaCategoria familia={ficha.familia} />
      </header>

      <div className={`grid gap-x-8 gap-y-8 ${columnas}`}>
        <Bloque titulo={T.brief} className="col-span-full">
          <div className="max-w-[68ch] text-texto [overflow-wrap:anywhere]">
            {ficha.concepto && <p className="m-0 whitespace-pre-wrap text-bajada">{ficha.concepto}</p>}
            {ficha.transmitir && (
              <p className="m-0 mt-3 whitespace-pre-wrap">
                <strong>{T.transmitir}</strong> {ficha.transmitir}
              </p>
            )}
            <p className="m-0 mt-5">
              <strong>{T.referencia(caso.tema)}</strong> {caso.propuesta}
            </p>
          </div>
        </Bloque>

        <Bloque titulo={ficha.elegido ? T.espacioElegido : T.espacio}>
          <p className="m-0 text-bajada">
            {ficha.lugar}
          </p>
          <dl className="m-0 mt-3 flex flex-col gap-1 text-nota">
            {datosSala.map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex justify-between gap-4 border-b border-ink/15 pb-1">
                <dt>{etiqueta}</dt>
                <dd className="m-0 text-right">{valor}</dd>
              </div>
            ))}
          </dl>
        </Bloque>

        {(ficha.configuraciones.length > 0 || caso.kitBase) && (
        <Bloque titulo={T.configuraciones}>
          {ficha.configuraciones.length > 0 ? (
            <ul className="m-0 flex list-none flex-col gap-3 p-0 text-texto">
              {ficha.configuraciones.map((c) => (
                <li key={c.codigo}>
                  <strong>{c.nombre}</strong>
                  <span className="block text-nota">{c.piezas.map((p) => `${p.pieza} × ${p.cantidad}`).join(' · ')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-texto">{caso.kitBase}</p>
          )}
        </Bloque>
        )}

        <Bloque titulo={T.materiales}>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-texto">
            {ficha.materiales.map((m) => (
              <li key={m.nombre}>
                {m.nombre}
                {m.detalle && <span className="block text-nota text-ink/60">{m.detalle}</span>}
              </li>
            ))}
          </ul>
        </Bloque>

        <Bloque titulo={T.paleta}>
          <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-nota">
            {ficha.paleta.map((p) => (
              <li key={p.nombre} className="flex items-center gap-2">
                <svg viewBox="0 0 26 30" aria-hidden="true" className="block h-6 aspect-[0.866]">
                  <polygon points="13,1 25,8 25,22 13,29 1,22 1,8" fill={p.hex || 'none'} stroke="var(--ink)" strokeWidth="1" />
                </svg>
                {p.nombre}
              </li>
            ))}
          </ul>
        </Bloque>
      </div>
    </article>
  )
}
