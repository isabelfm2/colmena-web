import { RUTAS } from '../config/rutas'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Boton from '../componentes/ui/Boton'
import Hex from '../componentes/ui/Hex'
import TarjetaProyecto from '../componentes/cuenta/TarjetaProyecto'
import { cuenta as T } from '../content/cuenta'
import { salir } from '../services/auth'
import { abrirProyecto, eliminarProyecto, limpiarBorrador, listarProyectos } from '../services/proyectos'
import useSesion from '../services/useSesion'

/** Primera letra del primer nombre y del último apellido; si no hay nombre, la del mail. */
function iniciales(usuario) {
  const palabras = (usuario.nombre ?? '').trim().split(/\s+/).filter(Boolean)
  const letras =
    palabras.length > 1 ? palabras[0][0] + palabras[palabras.length - 1][0] : (palabras[0]?.[0] ?? usuario.mail?.[0] ?? '')
  return letras.toUpperCase()
}

export default function Cuenta() {
  const usuario = useSesion()
  const navegar = useNavigate()
  const [proyectos, setProyectos] = useState(() => (usuario ? listarProyectos(usuario.id) : []))
  const [aviso, setAviso] = useState('')
  const encabezado = useRef(null)

  useEffect(() => {
    document.title = `${T.titulo} · Colmena`
  }, [])

  if (!usuario) return <Navigate to={RUTAS.ingresar} replace />

  const continuar = (id) => {
    if (abrirProyecto(id)) navegar(RUTAS.generar)
  }

  const eliminar = (id) => {
    eliminarProyecto(id)
    setProyectos(listarProyectos(usuario.id))
    setAviso(T.confirmarEliminar.avisoEliminado)
    // La tarjeta desaparece: el foco pasa al título de la lista.
    encabezado.current?.focus()
  }

  const nuevo = () => {
    limpiarBorrador()
    navegar(RUTAS.generar)
  }

  const datos = ['nombre', 'mail', 'institucion', 'ubicacion'].filter((c) => usuario[c])

  return (
    <div className="px-margen pb-20 pt-10 md:pt-14">
      <h1 className="m-0 font-display text-[length:clamp(40px,4vw,56px)] font-bold leading-none tracking-[-0.02em]">{T.titulo}</h1>

      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-[28%_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        {/* Izquierda: iniciales y datos */}
        <section aria-label={T.titulo}>
          <Hex tono="ink" className="aspect-[0.866] h-[140px]" contenidoClassName="!p-0">
            <span aria-hidden="true" className="font-display text-[44px] font-bold leading-none">
              {iniciales(usuario)}
            </span>
          </Hex>
          <dl className="m-0 mt-8">
            {datos.map((c) => (
              <div key={c} className="border-t border-ink py-3">
                <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-gris">{T.datos[c]}</dt>
                <dd className="m-0 mt-1 break-words font-mono text-[16px] font-bold">{usuario[c]}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Derecha: proyectos */}
        <section aria-labelledby="proyectos" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b-2 border-ink pb-4">
            <div className="flex items-baseline gap-4">
              <h2 id="proyectos" ref={encabezado} tabIndex={-1} className="m-0 font-display text-[32px] font-bold leading-none outline-none">
                {T.proyectosTitulo}
              </h2>
              <span className="font-mono text-[16px] text-gris">{String(proyectos.length).padStart(2, '0')}</span>
            </div>
            <Boton variante="lleno" onClick={nuevo}>
              {T.nuevo}
            </Boton>
          </div>

          <p role="status" className="sr-only">
            {aviso}
          </p>

          {proyectos.length === 0 ? (
            <div className="mt-5 border-2 border-ink bg-paper p-6">
              <p className="m-0 font-mono text-[15px]">{T.vacio}</p>
              <Boton variante="lleno" onClick={nuevo} className="mt-5">
                {T.nuevo}
              </Boton>
            </div>
          ) : (
            <ul className="m-0 mt-5 grid list-none gap-5 p-0 md:grid-cols-2">
              {proyectos.map((p) => (
                <li key={p.id} className="m-0 flex min-w-0 [&>*]:w-full">
                  <TarjetaProyecto proyecto={p} alContinuar={continuar} alEliminar={eliminar} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Al fondo de la columna izquierda (en celular, al final de todo) */}
        <div className="flex flex-col gap-3 lg:col-start-1 lg:row-start-2 lg:self-end">
          <button
            type="button"
            onClick={() => {
              salir()
              navegar('/')
            }}
            className="inline-flex min-h-[48px] items-center justify-center self-start border-2 border-ink bg-paper px-6 font-display text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
          >
            {T.salir}
          </button>
          <p className="m-0 max-w-[32ch] font-mono text-[12px] text-gris">{T.avisoMock}</p>
        </div>
      </div>
    </div>
  )
}
