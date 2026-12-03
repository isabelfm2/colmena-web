import { resultado as T } from '../../content/paginas'
import { describirRespuesta } from '../../services/formato'

/**
 * Los datos que cargó la persona en el formulario.
 *
 *   variante="panel"  → lista compacta (para el panel que se superpone en el visor)
 *   variante="franja" → columnas, para la franja horizontal debajo del visor
 *
 * Los dos van sobre fondo negro: etiquetas en gris claro y valores en blanco.
 */
export default function DatosExperiencia({ respuestas, variante = 'franja' }) {
  const entradas = Object.entries(T.datos)

  if (variante === 'panel') {
    return (
      <dl className="m-0 flex flex-col gap-3">
        {entradas.map(([id, etiqueta]) => (
          <div key={id}>
            <dt className="text-nota text-paper/70">{etiqueta}</dt>
            <dd className="m-0 mt-0.5 whitespace-pre-wrap text-nota">
              {describirRespuesta(id, respuestas) || '—'}
            </dd>
          </div>
        ))}
      </dl>
    )
  }

  return (
    <dl className="m-0 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {entradas.map(([id, etiqueta]) => (
        <div key={id} className="border-t border-paper/30 pt-3">
          <dt className="text-nota text-paper/70">{etiqueta}</dt>
          <dd className="m-0 mt-1 line-clamp-4 whitespace-pre-wrap text-texto">
            {describirRespuesta(id, respuestas) || '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
