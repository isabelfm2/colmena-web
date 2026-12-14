import PasoOpciones from './PasoOpciones'
import Campo from '../ui/Campo'
import { CLASE_ETIQUETA } from './campos'
import { personasPorValor } from '../../config/filtros'
import { ESPACIO } from '../../content/formSchema'
import { datosDeSalas, espaciosDelCatalogo, salasPorIds } from '../../services/catalogo'

/**
 * Paso "Espacio": uno del catálogo (primero el espacio y, dentro, una o más salas) o
 * uno propio. Las salas salen de src/data/catalogo_espacios.json.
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
          espacioId={e.espacioId}
          salaIds={e.salaIds}
          alElegir={(espacioId, salaIds) => alCambiarEspacio({ ...e, espacioId, salaIds })}
          personas={personasPorValor(respuestas.visitantes)?.etiqueta}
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

function SelectorCatalogo({ espacioId, salaIds, alElegir, personas, capacidadMinima, describe, error }) {
  const espacio = espaciosDelCatalogo().find((x) => x.id === espacioId)
  const elegidas = salasPorIds(salaIds)
  const alternar = (id) => alElegir(espacioId, salaIds.includes(id) ? salaIds.filter((x) => x !== id) : [...salaIds, id])

  const datos = datosDeSalas(elegidas, personas)
  // Solo se avisa que queda chica con capacidades que informa el catálogo.
  const conDato = elegidas.length > 0 && elegidas.every((s) => !s.aproximados.capacidad)
  const quedaChica = conDato && elegidas.reduce((n, s) => n + s.capacidad, 0) < capacidadMinima

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className={CLASE_ETIQUETA}>{ESPACIO.espacioEtiqueta}</p>
        <Campo
          como="select"
          id="espacio-catalogo"
          etiqueta={ESPACIO.espacioEtiqueta}
          value={espacio ? espacioId : ''}
          onChange={(ev) => alElegir(ev.target.value, [])}
          aria-describedby={describe}
          error={error && !espacio}
        >
          <option value="">{ESPACIO.elegir}</option>
          {espaciosDelCatalogo().map((x) => (
            <option key={x.id} value={x.id}>
              {x.nombre}
            </option>
          ))}
        </Campo>
      </div>

      {espacio && (
        <fieldset className="m-0 border-0 p-0" aria-describedby={describe}>
          <legend className={CLASE_ETIQUETA}>{ESPACIO.salaEtiqueta}</legend>
          <p className="m-0 mb-2 text-nota text-ink/70">{ESPACIO.salaAyuda}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {espacio.salas.map((s) => (
              <label
                key={s.id}
                className={`flex min-h-[48px] cursor-pointer items-center gap-3 border-2 border-ink px-4 py-2 text-texto font-bold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${salaIds.includes(s.id) ? 'bg-ink text-paper' : 'bg-paper'}`}
              >
                <input type="checkbox" checked={salaIds.includes(s.id)} onChange={() => alternar(s.id)} className="h-4 w-4 shrink-0 accent-current" />
                {s.nombre}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {elegidas.length > 0 && (
        <dl className="m-0 grid grid-cols-2 border-2 border-ink">
          <Dato titulo={ESPACIO.capacidad} valor={ESPACIO.personas(datos.capacidad)} />
          <Dato titulo={ESPACIO.superficie} valor={datos.superficie} />
        </dl>
      )}
      {quedaChica && (
        <p role="status" className="m-0 text-nota">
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
