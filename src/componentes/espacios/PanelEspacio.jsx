import { Link } from 'react-router-dom'
import LeyendaEspacios from './LeyendaEspacios'
import { RUTAS } from '../../config/rutas'
import { espacios as T } from '../../content/espacios'
import { tipoMemoriaPorId } from '../../content/tiposMemoria'
import { agendaDeEspacio, fechaCorta } from '../../services/activaciones'
import { espaciosDelCatalogo, ubicacionDeEspacio } from '../../services/catalogo'

/**
 * EL PANEL DE LA DERECHA — siempre a la vista. Sin espacio elegido es la
 * introducción (título, bajada, cuántos espacios, leyenda); al elegir uno pasa
 * a su ficha, con un fade corto. En celular lo aloja una hoja desde abajo.
 *
 * El color de fondo lo pone el contenedor (Espacios.jsx, con estiloPanel); acá
 * adentro los títulos, las etiquetas y las fechas usan var(--panel-texto) y el
 * resto hereda el color de los textos corridos.
 *
 *   espacioId → id del espacio elegido (o null)
 *   fecha/modo → la referencia de fechas de la página, para saber qué está vigente
 *   cerrarRef → ref del botón "Cerrar" (la hoja del celular le pasa el foco)
 */
export default function PanelEspacio({ espacioId, fecha, modo, alCerrar, cerrarRef, introduccion = true }) {
  const espacio = espacioId ? espaciosDelCatalogo().find((e) => e.id === espacioId) : null
  return (
    // La clave reinicia el fade al cambiar de espacio; aria-live anuncia el cambio.
    <div key={espacio?.id ?? 'inicio'} aria-live="polite" className="panel-fade flex min-h-full flex-col">
      {espacio ? (
        <Ficha espacio={espacio} fecha={fecha} modo={modo} alCerrar={alCerrar} cerrarRef={cerrarRef} />
      ) : (
        introduccion && <Inicio />
      )}
    </div>
  )
}

function Inicio() {
  return (
    <div className="px-6 pb-8 pt-8">
      <h2 className="m-0 font-display text-[length:clamp(40px,4vw,64px)] font-bold leading-none tracking-[-0.03em]">{T.titulo}</h2>
      <p className="m-0 mt-5 max-w-[34ch] text-texto">{T.bajada}</p>
      <p className="m-0 mt-6 text-nota font-bold">{T.cantidad(espaciosDelCatalogo().length)}</p>
      <LeyendaEspacios className="mt-3 flex-col !gap-y-2" />
      <p className="m-0 mt-8 border-t border-ink/20 pt-4 text-nota text-gris">{T.elegi}</p>
    </div>
  )
}

const BOTON_COLOR =
  'border-[color:var(--panel-texto)] bg-transparent text-[color:var(--panel-texto)] hover:bg-[color:var(--panel-texto)] hover:text-[color:var(--panel-fondo)] focus-visible:bg-[color:var(--panel-texto)] focus-visible:text-[color:var(--panel-fondo)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--panel-texto)]'
const BOTON_NEGRO = 'border-ink bg-ink text-paper hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink'

function Ficha({ espacio, fecha, modo, alCerrar, cerrarRef }) {
  const lugar = ubicacionDeEspacio(espacio.id)
  const { vigentes } = agendaDeEspacio(espacio.id, fecha, modo)
  // Un chip por categoría con algo vigente, en el orden en que empiezan. La primera
  // es la dominante: la que pinta el panel y se ve invertida; las otras, con su color.
  const categorias = [...new Set(vigentes.map((a) => a.categoria))].map((c) => tipoMemoriaPorId(c)).filter(Boolean)
  const color = categorias.length > 0

  return (
    <>
      <div className="flex-1 px-6 pb-8 pt-4">
        <div className="flex justify-end">
          <button
            ref={cerrarRef}
            type="button"
            onClick={alCerrar}
            className="inline-flex min-h-[44px] items-center gap-2 px-2 text-nota font-bold text-[color:var(--panel-texto)] underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--panel-texto)]"
          >
            <span aria-hidden="true" className="text-[18px] leading-none no-underline">
              ×
            </span>
            {T.cerrar}
          </button>
        </div>

        <h2 className="m-0 mt-2 font-display text-[length:clamp(32px,3.4vw,52px)] font-bold leading-[0.95] tracking-[-0.03em] text-[color:var(--panel-texto)]">{espacio.nombre}</h2>

        <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
          {!color ? (
            <li className="inline-flex min-h-[28px] items-center border border-ink px-3 text-nota" style={{ background: 'var(--gris-claro)' }}>
              {T.sinActivacion}
            </li>
          ) : (
            categorias.map((t, i) => (
              <li
                key={t.id}
                className="inline-flex min-h-[28px] items-center px-3 text-nota font-bold"
                // El de la propia categoría se invierte para que se vea sobre su color.
                style={i === 0 ? { background: t.texto, color: t.color } : { background: t.color, color: t.texto }}
              >
                {t.nombre}
              </li>
            ))
          )}
        </ul>

        {lugar && (
          <p className={`m-0 mt-4 font-mono text-nota ${color ? '' : 'text-gris'}`}>
            {lugar.barrio}
            <br />
            {lugar.direccion}
          </p>
        )}

        {/* Las etiquetas y las fechas, en el color de texto de la categoría: a 19 px en negrita cuentan como texto grande para el contraste. */}
        <h3 className="m-0 mt-8 text-[19px] font-bold text-[color:var(--panel-texto)]">{T.vigentes}</h3>
        {vigentes.length === 0 ? (
          <p className="m-0 mt-2 text-texto">{T.sinVigentes}</p>
        ) : (
          <ul className="m-0 mt-3 list-none p-0">
            {vigentes.map((a) => (
              <li key={a.id} className="mb-5 text-[color:var(--panel-texto)]">
                <span className="block font-display text-[24px] font-bold leading-[1.1] tracking-[-0.02em]">{a.titulo}</span>
                <span className="mt-1 block text-[19px] font-bold">{T.fechasDe(fechaCorta(a.desde), fechaCorta(a.hasta))}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* El botón queda abajo aunque se scrollee */}
      <div className="sticky bottom-0 shrink-0 border-t border-[color:var(--panel-texto)] bg-[color:var(--panel-fondo)] p-4">
        <Link
          to={`${RUTAS.generar}?espacio=${espacio.id}`}
          className={`flex min-h-[48px] items-center justify-center border px-6 py-2 text-center text-boton font-bold transition-colors duration-150 ${color ? BOTON_COLOR : BOTON_NEGRO}`}
        >
          {T.crearAca}
        </Link>
      </div>
    </>
  )
}
