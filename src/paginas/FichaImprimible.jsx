import { RUTAS } from '../config/rutas'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PlantaSala from '../componentes/resultado/PlantaSala'
import TablaPiezas from '../componentes/resultado/TablaPiezas'
import EtiquetaCategoria from '../componentes/ui/EtiquetaCategoria'
import { marca } from '../content/generales'
import { resultado as T } from '../content/paginas'
import { cargarExperienciaActual } from '../services/experienciaActual'
import { describirRespuesta } from '../services/formato'

/**
 * /resultado/ficha — la ficha imprimible (A4).
 *
 * Es una hoja sin nav ni footer. El botón de arriba abre el cuadro de
 * impresión del navegador (elegir "Guardar como PDF"); los estilos de
 * @media print están en src/index.css (clase "hoja-a4" y "no-imprimir").
 * No usa librerías de PDF.
 */
export default function FichaImprimible() {
  const [actual] = useState(() => cargarExperienciaActual())

  useEffect(() => {
    document.title = `${T.ficha.tituloPagina} · Colmena`
  }, [])

  if (!actual || !actual.armada) {
    return (
      <div className="px-margen py-16">
        <p className="text-texto">{T.vacio}</p>
        <Link to={RUTAS.generar} className="text-nota underline underline-offset-4">
          {T.irAlFormulario}
        </Link>
      </div>
    )
  }

  const { experiencia, sala, armada } = actual

  return (
    <div className="min-h-screen bg-gris-claro py-6 print:bg-transparent print:py-0">
      {/* Barra de acciones: no se imprime. */}
      <div className="no-imprimir mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4">
        <Link to={RUTAS.resultado} className="text-nota underline underline-offset-4">
          {T.ficha.volver}
        </Link>
        <span className="text-nota text-ink/70">{T.ficha.ayuda}</span>
        <button
          type="button"
          onClick={() => window.print()}
          className="bg-ink px-5 py-3 text-nota text-paper"
        >
          {T.ficha.imprimir}
        </button>
      </div>

      <article className="hoja-a4 mx-auto bg-paper px-[14mm] py-[14mm] text-ink">
        <header className="flex items-start justify-between gap-6 border-b border-ink pb-4">
          <div>
            <p className="m-0 text-nota">{marca.nombre}</p>
            <h1 className="mb-0 mt-1 text-subtitulo font-medium leading-tight">{T.ficha.tituloPagina}</h1>
            <p className="m-0 mt-1 text-nota">
              {sala.nombre} · {sala.lugar}
            </p>
          </div>
          <EtiquetaCategoria familia={armada.color.tipo} className="shrink-0" />
        </header>

        <section className="mt-4">
          <h2 className="m-0 font-mono text-nota">{T.tusDatos}</h2>
          <dl className="m-0 mt-2 grid grid-cols-2 gap-x-6 gap-y-2">
            {Object.entries(T.datos).map(([id, etiqueta]) => (
              <div key={id} className={id === 'concepto' || id === 'transmitir' ? 'col-span-2' : ''}>
                <dt className="text-nota text-ink/60">{etiqueta}</dt>
                <dd className="m-0 whitespace-pre-wrap text-nota">
                  {describirRespuesta(id, experiencia.respuestas) || '—'}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-5 break-inside-avoid">
          <h2 className="m-0 mb-2 font-mono text-nota">{T.piezas.titulo}</h2>
          <TablaPiezas piezas={armada.piezas} />
        </section>

        <section className="mt-5 break-inside-avoid">
          <h2 className="m-0 mb-2 font-mono text-nota">{T.planta.titulo}</h2>
          <div className="mx-auto max-w-[150mm]">
            <PlantaSala layout={armada.layout} />
          </div>
        </section>
      </article>
    </div>
  )
}
