import { useState } from 'react'
import PasoOpciones from './PasoOpciones'
import Campo from '../ui/Campo'
import { CLASE_ETIQUETA } from './campos'
import { personasPorValor } from '../../config/filtros'
import { ESPACIO } from '../../content/formSchema'
import { espaciosDelCatalogo, salaPorId } from '../../services/catalogo'

/**
 * Paso "Espacio": uno del catálogo (primero el espacio y, dentro, la sala) o
 * uno propio. Las salas salen de src/data/catalogo_espacios.json y se filtran
 * por las personas por día (src/config/filtros.ts).
 */
export default function PasoEspacio({ color = 'ink', respuestas, alCambiarEspacio, error, idTitulo, idError }) {
  const e = respuestas.espacio

  const cambiarPropio = (id, valor) =>
    alCambiarEspacio({ ...e, propio: { ...e.propio, [id]: valor } })

  return (
    <div className="flex flex-col gap-8">
      <PasoOpciones
        color={color}
        nombre="espacio-modo"
        opciones={ESPACIO.modos}
        valor={e.modo}
        alCambiar={(modo) => alCambiarEspacio({ ...e, modo })}
        idTitulo={idTitulo}
      />

      {e.modo === 'catalogo' && (
        <SelectorCatalogo
          salaId={e.catalogoId}
          alElegir={(catalogoId) => alCambiarEspacio({ ...e, catalogoId })}
          capacidadMinima={personasPorValor(respuestas.visitantes)?.capacidadMinima ?? 0}
          describe={error ? idError : undefined}
          error={Boolean(error)}
        />
      )}

      {e.modo === 'propio' && (
        <div className="grid gap-6 sm:grid-cols-2">
          {ESPACIO.camposPropios.map((c) => {
            const id = `espacio-${c.id}`
            if (c.tipo === 'opciones') {
              return (
                <div key={c.id} className="sm:col-span-2">
                  <p id={id} className={CLASE_ETIQUETA}>
                    {c.etiqueta}
                  </p>
                  <PasoOpciones
                    color={color}
                    compacto
                    nombre={id}
                    opciones={c.opciones}
                    valor={e.propio[c.id]}
                    alCambiar={(v) => cambiarPropio(c.id, v)}
                    idTitulo={id}
                  />
                </div>
              )
            }
            return (
              <div key={c.id}>
                <p className={CLASE_ETIQUETA}>{c.etiqueta}</p>
                <Campo
                  id={id}
                  etiqueta={c.etiqueta}
                  type="text"
                  // Los números van como texto para poder escribir "3,5".
                  inputMode={c.tipo === 'numero' ? 'decimal' : 'text'}
                  autoComplete="off"
                  value={e.propio[c.id]}
                  onChange={(ev) => cambiarPropio(c.id, ev.target.value)}
                  placeholder={c.placeholder}
                />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SelectorCatalogo({ salaId, alElegir, capacidadMinima, describe, error }) {
  const elegida = salaPorId(salaId)
  const [espacioId, setEspacioId] = useState(elegida?.espacioId ?? '')
  const espacio = espaciosDelCatalogo().find((x) => x.id === espacioId)

  // Una sala sin dato de capacidad no se descarta. La ya elegida tampoco desaparece.
  const entra = (s) => s.capacidad === null || s.capacidad >= capacidadMinima || s.id === salaId
  const salas = espacio?.salas.filter(entra) ?? []
  const ocultas = (espacio?.salas.length ?? 0) - salas.length
  const quedaChica = elegida && elegida.capacidad !== null && elegida.capacidad < capacidadMinima

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <p className={CLASE_ETIQUETA}>{ESPACIO.espacioEtiqueta}</p>
        <Campo
          como="select"
          id="espacio-catalogo"
          etiqueta={ESPACIO.espacioEtiqueta}
          value={espacioId}
          onChange={(ev) => {
            setEspacioId(ev.target.value)
            alElegir('')
          }}
          aria-describedby={describe}
          error={error && !espacioId}
        >
          <option value="">{ESPACIO.elegir}</option>
          {espaciosDelCatalogo().map((x) => (
            <option key={x.id} value={x.id}>
              {x.nombre}
            </option>
          ))}
        </Campo>
      </div>

      <div>
        <p className={CLASE_ETIQUETA}>{ESPACIO.salaEtiqueta}</p>
        <Campo
          como="select"
          id="sala-catalogo"
          etiqueta={ESPACIO.salaEtiqueta}
          value={elegida ? salaId : ''}
          disabled={!espacio}
          onChange={(ev) => alElegir(ev.target.value)}
          aria-describedby={describe}
          error={error && Boolean(espacioId)}
        >
          <option value="">{ESPACIO.elegir}</option>
          {salas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre}
            </option>
          ))}
        </Campo>
        {ocultas > 0 && <p className="m-0 mt-2 text-nota text-ink/70">{ESPACIO.ocultas(ocultas, capacidadMinima)}</p>}
      </div>

      {elegida && (elegida.capacidad !== null || elegida.superficie) && (
        <dl className="m-0 grid grid-cols-2 border-2 border-ink sm:col-span-2">
          {elegida.capacidad !== null && (
            <Dato titulo={ESPACIO.capacidad} valor={ESPACIO.personas(elegida.capacidad)} />
          )}
          {elegida.superficie && <Dato titulo={ESPACIO.superficie} valor={elegida.superficie} />}
        </dl>
      )}
      {quedaChica && (
        <p role="status" className="m-0 text-nota sm:col-span-2">
          {ESPACIO.quedaChica(capacidadMinima)}
        </p>
      )}
    </div>
  )
}

function Dato({ titulo, valor }) {
  return (
    <div className="border-ink p-4 [&+&]:border-l-2">
      <dt className="text-nota text-ink/70">{titulo}</dt>
      <dd className="m-0 mt-1 text-subtitulo font-bold">{valor}</dd>
    </div>
  )
}
