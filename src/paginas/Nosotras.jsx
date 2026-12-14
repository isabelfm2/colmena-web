import { useEffect } from 'react'
import EncabezadoPagina from '../componentes/ui/EncabezadoPagina'
import IntroPiezas from '../componentes/nosotras/IntroPiezas'
import BotonColaborar from '../componentes/nosotras/BotonColaborar'
import PasosConGrilla from '../componentes/nosotras/PasosConGrilla'
import PiezasSeccion from '../componentes/nosotras/PiezasSeccion'
import { nosotrasIntro } from '../content/nosotras'
import '../styles/crear.css'

/**
 * /crear — "¿Cómo trabajamos?": los cuatro pasos, con el texto fijo a la izquierda
 * mientras se recorre cada uno, sobre una grilla de líneas que se dibuja con el
 * scroll y se desvanece antes del cierre. Después, el botón para colaborar, la
 * pausa "Las piezas" y la sección Configuraciones.
 */
export default function Nosotras() {
  useEffect(() => {
    document.title = `${nosotrasIntro.pestana} · Colmena`
  }, [])

  return (
    <>
      <EncabezadoPagina titulo={nosotrasIntro.titulo} />

      <div className="crear-pasos">
        <PasosConGrilla>
          {/* El cierre: solo el botón. */}
          <div className="crear-cierre px-margen py-20 md:py-28">
            <BotonColaborar />
          </div>
        </PasosConGrilla>
      </div>

      <div className="crear-franja">
        <IntroPiezas />
      </div>

      {/* Al final, las configuraciones 3D. */}
      <PiezasSeccion />
    </>
  )
}
