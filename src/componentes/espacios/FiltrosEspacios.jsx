import Chip from '../ui/Chip'
import { espacios as T } from '../../content/espacios'
import { tiposMemoria } from '../../content/tiposMemoria'

// Compactos en todos los tamaños: tapan poco mapa.
const COMPACTA = 'min-h-[32px] px-2'

/** Hexágono chico del color de la categoría (blanco cuando el chip está elegido). */
const Punto = ({ color }) => (
  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
    <polygon points="6,0 12,3 12,9 6,12 0,9 0,3" style={{ fill: color }} />
  </svg>
)

/** Filtro por categoría (Todas / las tres) y por fechas (Activas ahora / Todas las fechas). `grupos` elige cuáles se muestran. */
export default function FiltrosEspacios({ filtro, alFiltrar, modo, alCambiarModo, className = 'flex flex-col items-start gap-2', grupos = ['tipo', 'fechas'] }) {
  return (
    <div className={className}>
      {grupos.includes('tipo') && (
      <div role="group" aria-label={T.filtroTitulo} className="flex flex-wrap gap-2">
        <Chip activo={filtro === 'todas'} color="ink" className={COMPACTA} onClick={() => alFiltrar('todas')}>
          {T.filtroTodas}
        </Chip>
        {tiposMemoria.map((t) => (
          <Chip key={t.id} activo={filtro === t.id} color={t.familia} className={COMPACTA} onClick={() => alFiltrar(t.id)}>
            <Punto color={filtro === t.id ? 'var(--paper)' : t.color} />
            {t.nombre}
          </Chip>
        ))}
      </div>
      )}
      {grupos.includes('fechas') && (
      <div role="group" aria-label={T.fechasTitulo} className="flex flex-wrap gap-2">
        {['activas', 'todas'].map((valor) => (
          <Chip key={valor} activo={modo === valor} color="ink" className={COMPACTA} onClick={() => alCambiarModo(valor)}>
            {T.fechas[valor]}
          </Chip>
        ))}
      </div>
      )}
    </div>
  )
}
