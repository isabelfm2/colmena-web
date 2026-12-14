/**
 * Lo que se ve en el lugar del visor 3D mientras carga: fondo liso y un
 * hexágono en línea fina. Cuando "listo" pasa a true se desvanece, y así
 * aparece el modelo sin animar el canvas.
 */
export default function EsperaVisor({ texto, listo = false }) {
  return (
    <span
      aria-live="polite"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-paper text-ink motion-safe:transition-opacity motion-safe:duration-500 ${listo ? 'opacity-0' : 'opacity-100'}`}
    >
      <svg viewBox="0 0 26 30" aria-hidden="true" className="h-14 w-auto">
        <polygon points="13,1 25,8 25,22 13,29 1,22 1,8" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      </svg>
      {!listo && <span className="sr-only">{texto}</span>}
    </span>
  )
}
