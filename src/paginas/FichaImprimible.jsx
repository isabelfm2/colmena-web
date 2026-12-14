import { RUTAS } from '../config/rutas'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HojaFicha from '../componentes/ficha/HojaFicha'
import { resultado as T } from '../content/paginas'
import { armarFicha } from '../services/ficha'
import { leerResultado } from '../services/proyectos'

/**
 * /resultado/ficha — la ficha imprimible (A4).
 *
 * Es una hoja sin nav ni footer (el dibujo está en componentes/ficha). El botón de arriba abre el cuadro de
 * impresión del navegador (elegir "Guardar como PDF"); los estilos de
 * @media print están en src/index.css (clase "hoja-a4" y "no-imprimir").
 * No usa librerías de PDF.
 */
export default function FichaImprimible() {
  const [experiencia] = useState(() => leerResultado())

  const [ficha] = useState(() => (experiencia ? armarFicha(experiencia.respuestas) : null))
  const [planta, setPlanta] = useState(null)
  const [fuentes, setFuentes] = useState(false)

  useEffect(() => {
    // El navegador propone este nombre al guardar el PDF.
    document.title = ficha ? `${T.ficha.tituloPagina} - ${ficha.titulo} · Colmena` : `${T.ficha.tituloPagina} · Colmena`
  }, [ficha])

  // La hoja mide los textos: hay que esperar las tipografías.
  useEffect(() => {
    Promise.all([document.fonts.load('400 10px "IBM Plex Mono"'), document.fonts.load('700 10px "IBM Plex Mono"')])
      .catch(() => {})
      .then(() => setFuentes(true))
  }, [])

  // La planta se dibuja desde el mismo .glb que usa el visor.
  useEffect(() => {
    const exhibicion = ficha?.exhibicion
    if (!exhibicion?.modelo) return
    let vigente = true
    import('../componentes/ficha/planta')
      .then((m) => m.cargarPlanta(`${import.meta.env.BASE_URL}models/${exhibicion.modelo}`, exhibicion.medidas))
      .then((p) => vigente && setPlanta(p))
    return () => {
      vigente = false
    }
  }, [ficha])

  if (!experiencia) {
    return (
      <div className="px-margen py-16">
        <p className="text-texto">{T.vacio}</p>
        <Link to={RUTAS.generar} className="text-nota underline underline-offset-4">
          {T.irAlFormulario}
        </Link>
      </div>
    )
  }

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
          disabled={!planta}
          className="bg-ink px-5 py-3 text-nota text-paper disabled:opacity-40"
        >
          {T.ficha.imprimir}
        </button>
      </div>

      <div className="hoja-a4 mx-auto bg-paper">
        {fuentes && (
          <HojaFicha
            ficha={ficha}
            respuestas={experiencia.respuestas}
            planta={planta}
            fecha={new Date(experiencia.generadaEn).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
          />
        )}
      </div>
    </div>
  )
}
