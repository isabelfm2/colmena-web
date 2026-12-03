/**
 * PROGRESO — una barra de tramos: los hechos van llenos, los que faltan, vacíos.
 * Toma el color del texto del bloque donde está.
 */
export default function Progreso({ total, actual, texto, className = '' }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={actual}
      aria-valuetext={texto}
      className={`flex gap-1 ${className}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-2 flex-1 border-2 border-current ${i < actual ? 'bg-current' : ''}`} />
      ))}
    </div>
  )
}
