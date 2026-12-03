import { useState } from 'react'
import SelectorColor, { Muestras } from './SelectorColor'
import { grupos, materialesPanel, piezas3dTextos as T, terminaciones, tiposTela } from '../../content/piezas3d'

/**
 * EL PANEL "Customizá la pieza": un bloque por grupo, solo los que tiene la
 * pieza actual. La elección vale para toda la sección: al pasar de pieza se
 * mantiene y se aplica a los grupos que existan.
 *
 *   estado    → la personalización actual
 *   alCambiar → (grupo, cambios) se mezcla con lo que había
 *   tiene     → Set con los grupos de la pieza actual (o null si no cargó)
 *   alRestablecer
 */
const ORDEN = ['unica', 'barras', 'nexos', 'paneles', 'telas']

export default function PanelPieza({ estado, alCambiar, tiene, alRestablecer }) {
  const [abierto, setAbierto] = useState(null) // qué grupo tiene el selector de color abierto
  const presentes = tiene ? ORDEN.filter((g) => tiene.has(g)) : []

  return (
    <div className="border-t border-ink pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="m-0 text-texto font-bold">{T.personalizar}</h3>
        <button type="button" onClick={alRestablecer} className="text-nota underline underline-offset-4 hover:no-underline">
          {T.restablecer}
        </button>
      </div>

      {tiene && presentes.length === 0 && <p className="m-0 mt-3 text-nota text-gris">{T.sinPersonalizar}</p>}

      {presentes.map((g) => {
        const e = estado[g]
        const cambiar = (c) => alCambiar(g, c)
        const conTerminacion = g !== 'telas' && (g !== 'paneles' || e.material === 'chapa')
        return (
          <fieldset key={g} className="m-0 mt-5 border-0 p-0">
            <legend className="p-0 text-nota font-bold">{grupos[g].nombre}</legend>

            {g === 'paneles' && (
              <Opciones titulo={T.material} opciones={materialesPanel} valor={e.material} alElegir={(material) => cambiar({ material })} />
            )}
            {g === 'telas' && <Opciones titulo={T.tipo} opciones={tiposTela} valor={e.tipo} alElegir={(tipo) => cambiar({ tipo })} />}
            {conTerminacion && (
              <Opciones titulo={T.terminacion} opciones={terminaciones} valor={e.terminacion} alElegir={(terminacion) => cambiar({ terminacion })} />
            )}

            <p className="m-0 mt-3 text-nota text-gris">{T.color}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Muestras valor={e.color} alCambiar={(color) => cambiar({ color })} />
              <button
                type="button"
                aria-expanded={abierto === g}
                onClick={() => setAbierto((a) => (a === g ? null : g))}
                className="flex h-7 items-center gap-2 border border-ink/40 px-2 text-nota hover:border-ink"
              >
                <span aria-hidden="true" className="h-3.5 w-3.5 border border-ink/40" style={{ background: e.color }} />
                {abierto === g ? T.cerrarColor : T.otroColor}
              </button>
            </div>
            {abierto === g && <SelectorColor valor={e.color} alCambiar={(color) => cambiar({ color })} />}
          </fieldset>
        )
      })}
    </div>
  )
}

/** Botones de una sola elección (material, tipo, terminación). */
function Opciones({ titulo, opciones, valor, alElegir }) {
  return (
    <div className="mt-2">
      <p className="m-0 text-nota text-gris">{titulo}</p>
      <div className="mt-1 flex flex-wrap gap-1.5" role="radiogroup" aria-label={titulo}>
        {opciones.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={valor === o.id}
            onClick={() => alElegir(o.id)}
            className={`min-h-[32px] border border-ink px-2.5 text-nota transition-colors duration-150 ${
              valor === o.id ? 'bg-ink text-paper' : 'bg-paper text-ink hover:bg-gris-claro'
            }`}
          >
            {o.nombre}
          </button>
        ))}
      </div>
    </div>
  )
}
