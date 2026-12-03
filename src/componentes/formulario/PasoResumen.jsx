import { PASOS, TEXTOS_FORMULARIO } from '../../content/formSchema'
import { describirRespuesta } from '../../services/formato'
import { validarPaso } from '../../services/validacion'

/**
 * El resumen: todas las respuestas, cada una con su botón "Editar" que
 * lleva a ese paso y, al terminar, vuelve acá.
 */
export default function PasoResumen({ respuestas, alEditar }) {
  const pasos = PASOS.filter((p) => p.tipo !== 'resumen')

  return (
    <dl className="m-0 flex flex-col">
      {pasos.map((p, i) => {
        const texto = describirRespuesta(p.id, respuestas)
        const incompleto = validarPaso(p, respuestas) !== null
        return (
          <div
            key={p.id}
            className="grid gap-2 border-t border-ink/30 py-5 sm:grid-cols-[200px_1fr_auto] sm:items-start sm:gap-6"
          >
            <dt className="text-nota text-ink/60">
              {p.etiquetaCorta}
            </dt>
            <dd className={`m-0 whitespace-pre-wrap text-texto ${texto ? '' : 'text-ink/50'}`}>
              {texto || TEXTOS_FORMULARIO.sinRespuesta}
              {incompleto && texto && (
                <span className="ml-2 text-nota text-ink">(revisalo)</span>
              )}
            </dd>
            <dd className="m-0">
              <button
                type="button"
                onClick={() => alEditar(i)}
                className="text-nota underline underline-offset-4 hover:no-underline"
              >
                {TEXTOS_FORMULARIO.editar}
                <span className="sr-only"> {p.etiquetaCorta}</span>
              </button>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
