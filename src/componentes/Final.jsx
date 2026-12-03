import colaSvg from '../figma/cola.svg?raw'
import postalSvg from '../figma/postal.svg?raw'

// El frame LANDING 8 mide 1440 × 2566. La secuencia termina
// mostrando sus primeros 1024; esto es todo lo que viene abajo.
const DESDE = 1024
const HASTA = 2566
const ALTO = HASTA - DESDE

// Dónde cae la postal dentro de ese pedazo, en porcentaje.
const POSTAL = {
  arriba: ((1730 - DESDE) / ALTO) * 100,
  alto: (775 / ALTO) * 100,
}

/**
 * Lo que se ve al seguir scrolleando después de la secuencia.
 *
 * Acá la página scrollea normal: la pantalla ya no está fija. El
 * ancho es el mismo que tiene el encuadre final, así que el dibujo
 * sigue sin saltos desde donde lo dejó la cámara.
 */
export default function Final() {
  return (
    <section
      aria-label="Mapa de experiencias"
      className="relative mx-auto bg-paper"
      // El mismo ancho que ocupa el encuadre final en pantalla:
      // la pantalla entera, salvo que sea muy ancha, donde manda
      // el alto (1440 / 1024 = 1,40625).
      style={{ width: 'min(100vw, 140.625vh)' }}
    >
      <svg
        viewBox={`0 ${DESDE} 1440 ${ALTO}`}
        className="block h-auto w-full text-ink"
        aria-hidden="true"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: colaSvg + postalSvg }}
      />

      {/* Lo que después va a ser el mapa interactivo. */}
      <div
        className="absolute left-0 flex w-full items-center justify-center"
        style={{ top: `${POSTAL.arriba}%`, height: `${POSTAL.alto}%` }}
      >
        <p className="text-nota uppercase tracking-[0.25em] text-ink/45">
          Mapa interactivo
        </p>
      </div>
    </section>
  )
}
