import { tipoMemoriaPorId } from '../../content/tiposMemoria'
import { FORMA_HEX } from '../ui/formasHex'

/**
 * Paso del tipo de memoria: un bloque por tipo, en su color, con un hexágono
 * grande recortado por el borde. El elegido va en el color de su memoria, con su texto; los demás, en blanco.
 *
 * Por adentro son radios de verdad (escondidos): mouse, teclado y lectores.
 */
export default function PasoHexagonos({ paso, valor, alCambiar, idTitulo }) {
  return (
    <div role="radiogroup" aria-labelledby={idTitulo} className="grid gap-2">
      {paso.opciones.map((o) => {
        const tipo = tipoMemoriaPorId(o.valor)
        const elegido = valor === o.valor
        return (
          <label
            key={o.valor}
            className="relative flex min-h-[144px] cursor-pointer flex-col justify-between gap-4 overflow-hidden border-2 border-ink p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
            style={{ background: elegido ? tipo?.color : 'var(--paper)', color: elegido ? tipo?.texto : 'var(--ink)' }}
          >
            <input
              type="radio"
              name={paso.id}
              value={o.valor}
              checked={elegido}
              onChange={() => alCambiar(o.valor)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="absolute -right-12 -top-8 aspect-[1.1547/1] w-[256px]"
              style={{ clipPath: FORMA_HEX, background: elegido ? tipo?.texto : tipo?.color }}
            />
            <span className="relative max-w-[50%] text-subtitulo font-bold">{o.etiqueta}</span>
            {o.descripcion && <span className="relative max-w-[50%] text-nota">{o.descripcion}</span>}
          </label>
        )
      })}
    </div>
  )
}
