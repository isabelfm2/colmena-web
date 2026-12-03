import Hexagono from '../ui/Hexagono'
import { resultado } from '../../content/paginas'

/**
 * La lista de piezas: pieza, cantidad y función. Las piezas dominantes
 * del tipo de memoria llevan un hexágono negro.
 */
export default function TablaPiezas({ piezas }) {
  const t = resultado.piezas
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{t.titulo}</caption>
      <thead>
        <tr className="border-b border-ink">
          {Object.values(t.columnas).map((c) => (
            <th key={c} scope="col" className="py-2 pr-4 text-nota font-medium text-ink/70">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {piezas.map((p) => (
          <tr key={p.id} className="border-b border-ink/25 align-top">
            <th scope="row" className="py-3 pr-4 text-left text-texto font-medium">
              <span className="flex items-center gap-2">
                {p.dominante && (
                  <Hexagono fondo="var(--ink)" grosor={1.5} className="w-[16px] shrink-0" />
                )}
                {p.nombre}
              </span>
            </th>
            <td className="py-3 pr-4 text-texto">{p.cantidad}</td>
            <td className="py-3 text-nota">{p.funcion}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
