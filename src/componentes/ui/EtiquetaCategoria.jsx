import { tiposMemoria } from '../../content/tiposMemoria'

/**
 * ETIQUETA DE CATEGORÍA — el hexágono en el color del tipo de memoria, con su
 * nombre. Es la forma de decir "esto es de esta categoría".
 *
 *   familia → 'civica' | 'migratoria' | 'artistica'
 */
export default function EtiquetaCategoria({ familia, className = '' }) {
  const t = tiposMemoria.find((x) => x.familia === familia)
  if (!t) return null
  return (
    <span className={`inline-flex items-center gap-2 text-texto font-bold ${className}`}>
      {/* Con contorno fino en tinta: el crema de Migratoria no se vería sobre blanco. */}
      <svg viewBox="0 0 26 30" aria-hidden="true" className="block aspect-[0.866] h-6">
        <polygon points="13,1 25,8 25,22 13,29 1,22 1,8" fill={t.color} stroke="var(--ink)" strokeWidth="1.5" />
      </svg>
      {t.nombre}
    </span>
  )
}
