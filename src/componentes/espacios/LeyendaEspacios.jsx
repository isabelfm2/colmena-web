import { espacios as T } from '../../content/espacios'
import { tiposMemoria } from '../../content/tiposMemoria'

const Hex = ({ color }) => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
    <polygon points="6,0.5 11.5,3.2 11.5,8.8 6,11.5 0.5,8.8 0.5,3.2" style={{ fill: color }} stroke="var(--ink)" strokeWidth="0.8" />
  </svg>
)

/** Una fila: los tres colores de categoría y "Sin activación". */
export default function LeyendaEspacios({ className = '' }) {
  return (
    <ul aria-label={T.leyenda} className={`m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-nota ${className}`}>
      {tiposMemoria.map((t) => (
        <li key={t.id} className="flex items-center gap-2">
          <Hex color={t.color} />
          {t.nombre}
        </li>
      ))}
      <li className="flex items-center gap-2">
        <Hex color="var(--gris-claro)" />
        {T.sinActivacion}
      </li>
    </ul>
  )
}
