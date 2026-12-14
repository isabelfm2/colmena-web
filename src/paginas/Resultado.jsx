import { useEffect, useState } from 'react'
import Pagina from '../componentes/ui/Pagina'
import Boton from '../componentes/ui/Boton'
import FichaExperiencia from '../componentes/resultado/FichaExperiencia'
import SalaViewer from '../componentes/resultado/SalaViewer'
import { RUTAS } from '../config/rutas'
import { resultado as T } from '../content/paginas'
import { armarFicha } from '../services/ficha'
import { PASOS } from '../content/formSchema'
import { guardarBorrador, leerResultado } from '../services/proyectos'

/**
 * /crear/resultado — "Tu experiencia": el recorrido 3D de la sala que
 * corresponde (services/exhibicion.ts) y debajo la ficha (services/ficha.ts).
 */
export default function Resultado() {
  const [experiencia] = useState(() => leerResultado())

  useEffect(() => {
    document.title = `${T.titulo} · Colmena`
  }, [])

  if (!experiencia) {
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

  const ficha = armarFicha(experiencia.respuestas)
  const { exhibicion } = ficha
  // La exhibición si ya está modelada; si no, la sala vacía; si no, el aviso.
  const archivo = exhibicion.modelo || exhibicion.salaVacia
  const modelUrl = archivo ? `${import.meta.env.BASE_URL}models/${archivo}` : ''
  const fecha = new Date(experiencia.generadaEn).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

  // Al generar se borra el borrador: para editar se vuelve a armar con estas respuestas, en el resumen.
  const editar = () => guardarBorrador({ respuestas: experiencia.respuestas, paso: PASOS.findIndex((p) => p.tipo === 'resumen'), proyectoId: null })

  return (
    <>
      <header className="page-header flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h1 className="page-title">{T.titulo}</h1>
        <div className="flex flex-wrap items-center gap-4">
          <p className="m-0 text-nota">{T.generadaEl(fecha)}</p>
          <Boton to={RUTAS.generar} onClick={editar}>
            {T.editar}
          </Boton>
        </div>
      </header>

      <section aria-labelledby="bloque-recorrido" className="h-[60vh] min-h-[420px] w-full border-y border-ink">
        <h2 id="bloque-recorrido" className="sr-only">
          {T.recorrido.titulo}
        </h2>
        <SalaViewer modelUrl={modelUrl} layout={exhibicion.medidas} aviso={exhibicion.modelo ? '' : T.recorrido.soloSala} rotulo={T.salaDeEjemplo(exhibicion.nombreCorto)} />
      </section>

      <FichaExperiencia ficha={ficha} />

      <section aria-labelledby="bloque-ficha" className="flex flex-wrap items-center justify-between gap-8 border-t border-ink px-margen py-12">
        <div>
          <h2 id="bloque-ficha" className="m-0 text-subtitulo font-bold">
            {T.ficha.titulo}
          </h2>
          <p className="m-0 mt-3 max-w-[60ch] text-texto">{T.ficha.texto}</p>
        </div>
        <Boton to={RUTAS.ficha}>{T.ficha.boton}</Boton>
      </section>
    </>
  )
}
