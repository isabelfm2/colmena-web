import { COLORES } from '../ui/formasHex'

/**
 * Paso de opciones: una entre varias, en celdas con borde. Por adentro son
 * radios (escondidos), así que se usan con mouse, teclado y lector de pantalla.
 *
 * La elegida se rellena con "color" (negro, o el de la memoria elegida).
 * "compacto" las achica, para las listas cortas dentro de otro paso.
 */
export default function PasoOpciones({ color = 'ink', nombre, opciones, valor, alCambiar, idTitulo, compacto = false }) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={idTitulo}
      className={`grid gap-2 ${compacto ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
    >
      {opciones.map((o) => {
        const elegido = valor === o.valor
        return (
          <label
            key={o.valor}
            className={`flex cursor-pointer border-2 border-ink font-bold transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
              compacto ? 'min-h-[48px] items-center px-4 text-texto' : 'min-h-[96px] items-end p-4 text-subtitulo'
            } ${elegido ? '' : 'bg-paper hover:bg-ink hover:text-paper'}`}
            style={elegido ? { background: COLORES[color].fondo, color: COLORES[color].texto } : undefined}
          >
            <input
              type="radio"
              name={nombre}
              value={o.valor}
              checked={elegido}
              onChange={() => alCambiar(o.valor)}
              className="sr-only"
            />
            {o.etiqueta}
          </label>
        )
      })}
    </div>
  )
}
