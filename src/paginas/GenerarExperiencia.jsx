import { RUTAS } from '../config/rutas'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Boton from '../componentes/ui/Boton'
import Progreso from '../componentes/ui/Progreso'
import { tipoCanonico } from '../lib/memoria'
import { COLORES } from '../componentes/ui/formasHex'
import PasoCampo from '../componentes/formulario/PasoCampo'
import PasoHexagonos from '../componentes/formulario/PasoHexagonos'
import PasoOpciones from '../componentes/formulario/PasoOpciones'
import PasoEspacio from '../componentes/formulario/PasoEspacio'
import PasoResumen from '../componentes/formulario/PasoResumen'
import PanelAcceso from '../componentes/formulario/PanelAcceso'
import { PASOS, TEXTOS_FORMULARIO as T } from '../content/formSchema'
import {
  borradorTieneContenido,
  generarExperiencia,
  guardarBorrador,
  guardarProyecto,
  leerBorrador,
  limpiarBorrador,
  respuestasVacias,
} from '../services/proyectos'
import { usuarioActual } from '../services/auth'
import { primerPasoIncompleto, validarPaso } from '../services/validacion'

const ULTIMO = PASOS.length - 1
const PASO_RESUMEN = PASOS.findIndex((p) => p.tipo === 'resumen')

/**
 * /formulario — una pregunta por pantalla.
 *
 * Todo sale de PASOS (src/content/formSchema.ts). El borrador se guarda
 * solo en localStorage. "Generar" y "Guardar proyecto" piden tener cuenta:
 * sin sesión abren el panel de acceso encima del formulario y, cuando la
 * persona entra, hacen solos lo que había pedido.
 */
export default function GenerarExperiencia() {
  const navegar = useNavigate()
  const [params] = useSearchParams()

  // Estado inicial: el borrador guardado (si hay) + el espacio que venga
  // elegido desde el catálogo (?espacio=<id>).
  const [inicial] = useState(() => {
    const guardado = leerBorrador()
    const base = guardado ?? { respuestas: respuestasVacias(), paso: 0, proyectoId: null }
    const espacioId = params.get('espacio')
    if (espacioId) {
      return {
        recuperado: false,
        borrador: {
          ...base,
          respuestas: {
            ...base.respuestas,
            espacio: {
              ...base.respuestas.espacio,
              modo: 'catalogo',
              espacioId,
              salaIds: base.respuestas.espacio.espacioId === espacioId ? base.respuestas.espacio.salaIds : [],
            },
          },
        },
      }
    }
    return {
      recuperado: Boolean(guardado && borradorTieneContenido(guardado.respuestas)),
      borrador: base,
    }
  })

  const [respuestas, setRespuestas] = useState(inicial.borrador.respuestas)
  const [paso, setPaso] = useState(Math.min(inicial.borrador.paso, ULTIMO))
  const [proyectoId, setProyectoId] = useState(inicial.borrador.proyectoId)
  const [direccion, setDireccion] = useState('adelante')
  const [error, setError] = useState(null)
  const [avisoRecuperado, setAvisoRecuperado] = useState(inicial.recuperado)
  const [guardado, setGuardado] = useState(false)
  const [volverAlResumen, setVolverAlResumen] = useState(false)
  // Qué se pidió sin tener cuenta ('generar' | 'guardar'), mientras el panel de acceso está abierto.
  const [acceso, setAcceso] = useState(null)
  const quienAbrio = useRef(null)

  const titulo = useRef(null)
  const primerRender = useRef(true)

  const actual = PASOS[paso]
  // Desde que se elige el tipo de memoria (paso 3), el resto del formulario adopta su color.
  const memoria = tipoCanonico(respuestas.tipoMemoria)
  const idTitulo = `titulo-${actual.id}`
  const idAyuda = `ayuda-${actual.id}`
  const idError = `error-${actual.id}`

  useEffect(() => {
    document.title = `${T.tituloPagina} · Colmena`
  }, [])

  // Borrador autoguardado (con una pausa para no escribir en cada tecla).
  useEffect(() => {
    const t = setTimeout(() => guardarBorrador({ respuestas, paso, proyectoId }), 300)
    return () => clearTimeout(t)
  }, [respuestas, paso, proyectoId])

  // Al cambiar de paso, el foco va a la pregunta (para teclado y lectores).
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false
      return
    }
    titulo.current?.focus({ preventScroll: true })
  }, [paso])

  // El aviso de "Guardado" se apaga solo.
  useEffect(() => {
    if (!guardado) return undefined
    const t = setTimeout(() => setGuardado(false), 2500)
    return () => clearTimeout(t)
  }, [guardado])

  const cambiar = useCallback((clave, valor) => {
    setRespuestas((r) => ({ ...r, [clave]: valor }))
    setError(null)
  }, [])

  const irA = (n, dir) => {
    setDireccion(dir)
    setError(null)
    setPaso(n)
  }

  const siguiente = () => {
    const e = validarPaso(actual, respuestas)
    if (e) {
      setError(e)
      return
    }
    // Si se vino a editar desde el resumen, se vuelve al resumen.
    if (volverAlResumen) {
      setVolverAlResumen(false)
      irA(PASO_RESUMEN, 'adelante')
      return
    }
    irA(Math.min(paso + 1, ULTIMO), 'adelante')
  }

  const atras = () => {
    if (paso === 0) return
    if (volverAlResumen) setVolverAlResumen(false)
    irA(paso - 1, 'atras')
  }

  const editarDesdeResumen = (n) => {
    setVolverAlResumen(true)
    irA(n, 'atras')
  }

  // Sin cuenta no se hace nada todavía: se guarda el borrador ya (sin esperar
  // la pausa del autoguardado) y se abre el panel. Devuelve true si hay que esperar.
  const pedirAcceso = (accion) => {
    if (usuarioActual()) return false
    guardarBorrador({ respuestas, paso, proyectoId })
    quienAbrio.current = document.activeElement
    setAcceso(accion)
    return true
  }

  const devolverFoco = () => {
    // El foco vuelve al botón que abrió el panel.
    const el = quienAbrio.current
    requestAnimationFrame(() => el?.isConnected && el.focus())
  }

  const cerrarAcceso = () => {
    setAcceso(null)
    devolverFoco()
  }

  // Entró bien: se cierra el panel y se sigue con lo que se había pedido.
  const accesoExitoso = () => {
    const accion = acceso
    setAcceso(null)
    if (accion === 'guardar') {
      guardar()
      devolverFoco()
    } else generar()
  }

  const guardar = () => {
    if (pedirAcceso('guardar')) return
    const p = guardarProyecto({ respuestas, paso, proyectoId })
    setProyectoId(p.id)
    setGuardado(true)
  }

  const generar = () => {
    const faltante = primerPasoIncompleto(respuestas)
    if (faltante !== -1) {
      setVolverAlResumen(true)
      irA(faltante, 'atras')
      setError(validarPaso(PASOS[faltante], respuestas) ?? T.errores.pasosIncompletos)
      return
    }
    if (pedirAcceso('generar')) return
    generarExperiencia(respuestas)
    navegar(RUTAS.resultado)
  }

  const empezarDeNuevo = () => {
    limpiarBorrador()
    setRespuestas(respuestasVacias())
    setProyectoId(null)
    setVolverAlResumen(false)
    setAvisoRecuperado(false)
    irA(0, 'atras')
  }

  const enviar = (ev) => {
    ev.preventDefault()
    if (actual.tipo === 'resumen') generar()
    else siguiente()
  }

  const animacion =
    direccion === 'adelante'
      ? 'animate-entrarPaso motion-reduce:animate-none'
      : 'animate-entrarPasoAtras motion-reduce:animate-none'

  const bloque = COLORES[memoria ?? 'ink']

  return (
    <>
    <form onSubmit={enviar} noValidate className="grid lg:min-h-[calc(100svh-var(--alto-nav)-2px)] lg:grid-cols-2">
      {/* La pregunta: bloque de color (negro hasta elegir la memoria), con el número del paso recortado abajo. */}
      <div
        className="relative flex flex-col overflow-hidden border-b-2 border-ink px-margen pb-8 pt-8 transition-colors duration-150 lg:border-b-0 lg:border-r-2 lg:pb-0"
        style={{ background: bloque.fondo, color: bloque.texto }}
      >
        <p className="m-0 mb-2 text-nota">{T.progreso(paso + 1, PASOS.length)}</p>
        <Progreso total={PASOS.length} actual={paso + 1} texto={T.progreso(paso + 1, PASOS.length)} />
        <div key={actual.id} className={`mt-12 ${animacion}`}>
          <h1 id={idTitulo} ref={titulo} tabIndex={-1} className="m-0 max-w-[14ch] text-titulo font-bold outline-none">
            {actual.titulo}
          </h1>
          {actual.ayuda && (
            <p id={idAyuda} className="m-0 mt-6 max-w-[40ch] text-texto">
              {actual.ayuda}
            </p>
          )}
        </div>
        <span aria-hidden="true" className="-mb-[0.1em] mt-auto hidden pt-16 text-titular font-bold lg:block">
          {String(paso + 1).padStart(2, '0')}
        </span>
      </div>

      {/* La respuesta */}
      <div className="flex min-h-[60svh] flex-col bg-paper px-margen py-8">
        <div className="flex items-center justify-between gap-4">
          <Boton onClick={atras} disabled={paso === 0} aria-label={T.volver} className="w-12 !px-0">
            ←
          </Boton>
          <div className="flex items-center gap-4">
            <span role="status" className="text-nota">
              {guardado ? T.proyectoGuardado : ''}
            </span>
            <Boton onClick={guardar} disabled={!borradorTieneContenido(respuestas)}>
              {T.guardarProyecto}
            </Boton>
          </div>
        </div>

        {avisoRecuperado && (
          <p className="m-0 mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-nota">
            {T.borradorRecuperado}
            <button type="button" onClick={empezarDeNuevo} className="underline underline-offset-4 hover:no-underline">
              {T.empezarDeNuevo}
            </button>
          </p>
        )}

        <div key={actual.id} className={`flex-1 py-12 ${animacion}`}>
          {(actual.tipo === 'texto' || actual.tipo === 'textoLargo') && (
            <PasoCampo
              paso={actual}
              valor={respuestas[actual.id]}
              alCambiar={(v) => cambiar(actual.id, v)}
              error={error}
              idTitulo={idTitulo}
              idAyuda={idAyuda}
              idError={idError}
            />
          )}
          {actual.tipo === 'hexagonos' && (
            <PasoHexagonos
              paso={actual}
              valor={respuestas[actual.id]}
              alCambiar={(v) => cambiar(actual.id, v)}
              idTitulo={idTitulo}
            />
          )}
          {actual.tipo === 'opciones' && (
            <PasoOpciones
              color={memoria ?? 'ink'}
              nombre={actual.id}
              opciones={actual.opciones}
              valor={respuestas[actual.id]}
              alCambiar={(v) => cambiar(actual.id, v)}
              idTitulo={idTitulo}
            />
          )}
          {actual.tipo === 'espacio' && (
            <PasoEspacio
              respuestas={respuestas}
              color={memoria ?? 'ink'}
              alCambiarEspacio={(e) => cambiar('espacio', e)}
              error={error}
              idTitulo={idTitulo}
              idError={idError}
            />
          )}
          {actual.tipo === 'resumen' && (
            <PasoResumen respuestas={respuestas} alEditar={editarDesdeResumen} />
          )}

          {error && (
            <p id={idError} role="alert" className="m-0 mt-4 text-texto font-bold">
              {error}
            </p>
          )}
        </div>

        <Boton type="submit" variante="lleno" className="w-full">
          {actual.tipo === 'resumen' ? T.generar : volverAlResumen ? 'Volver al resumen' : T.siguiente}
        </Boton>
      </div>
    </form>
    {acceso && <PanelAcceso accion={acceso} alExito={accesoExitoso} alCerrar={cerrarAcceso} />}
    </>
  )
}
