import { RUTAS } from '../config/rutas'
import { useEffect, useState } from 'react'
import Pagina from '../componentes/ui/Pagina'
import Boton from '../componentes/ui/Boton'
import EtiquetaCategoria from '../componentes/ui/EtiquetaCategoria'
import DatosExperiencia from '../componentes/resultado/DatosExperiencia'
import SalaViewer from '../componentes/resultado/SalaViewer'
import PlantaSala from '../componentes/resultado/PlantaSala'
import TablaPiezas from '../componentes/resultado/TablaPiezas'
import { resultado as T } from '../content/paginas'
import { cargarExperienciaActual } from '../services/experienciaActual'

/**
 * /resultado — lo que devuelve el formulario, armado por generateExperience
 * (src/services/generator.ts).
 *
 * Bloques a todo el ancho: el recorrido 3D ocupa casi toda la pantalla y
 * debajo van los datos (negro), las piezas, la planta y la ficha.
 */
export default function Resultado() {
  const [actual] = useState(() => cargarExperienciaActual())

  useEffect(() => {
    document.title = `${T.titulo} · Colmena`
  }, [])

  if (!actual || !actual.armada) {
    return (
      <Pagina titulo={T.titulo}>
        <p className="m-0 text-bajada">{T.vacio}</p>
        <div className="pb-16 pt-8">
          <Boton to={RUTAS.generar} variante="lleno">
            {T.irAlFormulario}
          </Boton>
        </div>
      </Pagina>
    )
  }

  const { experiencia, sala, armada } = actual
  const fecha = new Date(experiencia.generadaEn).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <>
      {/* Cabecera: en blanco y negro, con la etiqueta de la categoría */}
      <header className="page-header flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <h1 className="page-title">{T.titulo}</h1>
          <EtiquetaCategoria familia={armada.color.tipo} />
        </div>
        <p className="m-0 text-nota">{T.generadaEl(fecha)}</p>
      </header>

      {/* a) Recorrido 3D: casi toda la pantalla */}
      <section
        aria-labelledby="bloque-recorrido"
        className="h-[60vh] min-h-[420px] w-full lg:h-[max(560px,calc(100svh-var(--alto-nav)-200px))]"
      >
        <h2 id="bloque-recorrido" className="sr-only">
          {T.recorrido.titulo}
        </h2>
        <SalaViewer modelUrl={sala.modelo} layout={armada.layout}>
          <DatosExperiencia respuestas={experiencia.respuestas} variante="panel" />
        </SalaViewer>
      </section>

      {/* Tus datos: bloque negro */}
      <section aria-labelledby="tus-datos" className="bg-ink px-margen py-16 text-paper">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 id="tus-datos" className="m-0 text-titulo font-bold">
            {T.tusDatos}
          </h2>
          <Boton to={RUTAS.generar}>{T.editar}</Boton>
        </div>
        <DatosExperiencia respuestas={experiencia.respuestas} variante="franja" />
        {armada.textoSala && (
          <figure className="m-0 mt-16">
            <figcaption className="text-nota text-paper/70">
              {T.ficha.textoSala}
            </figcaption>
            {/* El texto del formulario, tal cual, sin interpretarlo. */}
            <blockquote className="m-0 mt-4 max-w-[40ch] whitespace-pre-wrap text-bajada [overflow-wrap:anywhere]">
              {armada.textoSala}
            </blockquote>
          </figure>
        )}
      </section>

      {/* b) y c): piezas y planta lado a lado en pantallas grandes */}
      <div className="grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section aria-labelledby="bloque-piezas" className="bg-paper px-margen py-16">
          <h2 id="bloque-piezas" className="m-0 mb-8 text-titulo font-bold">
            {T.piezas.titulo}
          </h2>
          <TablaPiezas piezas={armada.piezas} />
          <p className="m-0 mt-4 text-nota">{T.piezas.nota}</p>
          {armada.advertencias.map((a) => (
            <p key={a} role="status" className="m-0 mt-2 text-nota font-bold">
              {a}
            </p>
          ))}
        </section>

        <section
          aria-labelledby="bloque-planta"
          className="bg-gris-claro px-margen py-16"
        >
          <h2 id="bloque-planta" className="m-0 mb-8 text-titulo font-bold">
            {T.planta.titulo}
          </h2>
          <div className="border-2 border-ink bg-paper p-4">
            <PlantaSala layout={armada.layout} />
          </div>
          <p className="m-0 mt-4 text-nota">{T.planta.nota}</p>
        </section>
      </div>

      {/* d) Ficha descargable */}
      <section
        aria-labelledby="bloque-ficha"
        className="flex flex-wrap items-center justify-between gap-8 px-margen py-16"
      >
        <div>
          <h2 id="bloque-ficha" className="m-0 text-titulo font-bold">
            {T.ficha.titulo}
          </h2>
          <p className="m-0 mt-4 max-w-[60ch] text-texto">{T.ficha.texto}</p>
        </div>
        <Boton to={RUTAS.ficha}>{T.ficha.boton}</Boton>
      </section>
    </>
  )
}
