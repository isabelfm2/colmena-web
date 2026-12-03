import { FORMA_HEX_PUNTA } from './ui/formasHex'
import { espacios as T } from '../content/espacios'
import { tipoMemoriaPorId } from '../content/tiposMemoria'
import { hoyISO } from '../services/activaciones'

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const dos = (n) => String(n).padStart(2, '0')

/**
 * CALENDARIO — un mes, chico. Elegir un día lo deja como fecha de referencia
 * del mapa. Los días en que empieza o termina una activación llevan una marca
 * hexagonal pequeña del color de su categoría.
 *
 *   mes       → { a: año, m: mes de 0 a 11 }
 *   alCambiar → se llama con el mes nuevo al tocar las flechas
 *   fecha     → el día elegido (AAAA-MM-DD)
 *   alElegir  → se llama con el día tocado
 *   marcas    → Map: AAAA-MM-DD → Set de ids de categoría
 */
export default function CalendarioMes({ mes, alCambiar, fecha, alElegir, marcas }) {
  const hoy = hoyISO()
  const primero = new Date(mes.a, mes.m, 1)
  const cantidad = new Date(mes.a, mes.m + 1, 0).getDate()
  const vacios = (primero.getDay() + 6) % 7 // la semana empieza el lunes
  const prefijo = `${mes.a}-${dos(mes.m + 1)}-`
  const nombre = primero.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })

  const mover = (n) => {
    const d = new Date(mes.a, mes.m + n, 1)
    alCambiar({ a: d.getFullYear(), m: d.getMonth() })
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="m-0 text-nota font-bold first-letter:uppercase" aria-live="polite">
          {nombre}
        </h2>
        <div className="flex">
          <Mover etiqueta={T.mesAnterior} signo="←" onClick={() => mover(-1)} />
          <Mover etiqueta={T.mesSiguiente} signo="→" onClick={() => mover(1)} />
        </div>
      </div>

      <ol className="m-0 mt-2 grid list-none grid-cols-7 p-0 text-nota">
        {DIAS.map((d, i) => (
          <li key={i} aria-hidden="true" className="pb-1 text-center text-gris">
            {d}
          </li>
        ))}
        {Array.from({ length: vacios }, (_, i) => (
          <li key={`v${i}`} aria-hidden="true" />
        ))}
        {Array.from({ length: cantidad }, (_, i) => {
          const iso = prefijo + dos(i + 1)
          const cats = [...(marcas.get(iso) ?? [])]
          const elegido = iso === fecha
          return (
            <li key={iso} className="flex justify-center">
              <button
                type="button"
                onClick={() => alElegir(iso)}
                aria-pressed={elegido}
                aria-label={`${i + 1}${cats.length ? ', hay movimiento de activaciones' : ''}`}
                aria-current={iso === hoy ? 'date' : undefined}
                className={`relative flex h-8 w-8 items-center justify-center text-nota transition-colors duration-150 ${
                  elegido ? 'bg-ink font-bold text-paper' : 'hover:bg-ink hover:text-paper'
                } ${iso === hoy && !elegido ? 'underline underline-offset-4' : ''}`}
                style={{ clipPath: FORMA_HEX_PUNTA }}
              >
                {i + 1}
                {/* La marca: hexágonos de 6 px, uno por categoría, abajo del número. */}
                {cats.length > 0 && (
                  <span aria-hidden="true" className="absolute bottom-[2px] left-1/2 flex -translate-x-1/2 gap-[2px]">
                    {cats.map((c) => (
                      <span key={c} className="block h-[6px] w-[5px]" style={{ background: tipoMemoriaPorId(c)?.color, clipPath: FORMA_HEX_PUNTA }} />
                    ))}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Mover({ etiqueta, signo, onClick }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      className="h-8 w-8 text-texto transition-colors duration-150 hover:bg-ink hover:text-paper"
      style={{ clipPath: FORMA_HEX_PUNTA }}
    >
      {signo}
    </button>
  )
}
