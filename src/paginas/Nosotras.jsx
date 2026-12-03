import { useEffect } from 'react'
import EncabezadoPagina from '../componentes/ui/EncabezadoPagina'
import BotonColaborar from '../componentes/nosotras/BotonColaborar'
import PasosConGrilla from '../componentes/nosotras/PasosConGrilla'
import PiezasSeccion from '../componentes/nosotras/PiezasSeccion'
import { nosotrasIntro } from '../content/nosotras'

/**
 * /crear — "¿Cómo trabajamos?": los cuatro pasos, con el texto fijo a la izquierda
 * mientras se recorre cada uno, sobre una grilla de líneas que se dibuja con el
 * scroll y se desvanece antes del cierre. Después, el botón para colaborar y la
 * sección Configuraciones.
 */
export default function Nosotras() {
  useEffect(() => {
    document.title = `${nosotrasIntro.pestana} · Colmena`
  }, [])

  return (
    <>
      <EncabezadoPagina titulo={nosotrasIntro.titulo} />

      <PasosConGrilla>
        {/* El cierre: solo el botón. */}
        <div className="px-margen py-20 md:py-28">
          <BotonColaborar />
        </div>
      </PasosConGrilla>

      {/* Al final, las configuraciones 3D. */}
      <PiezasSeccion />
    </>
  )
}
