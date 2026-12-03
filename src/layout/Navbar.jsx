import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from '../componentes/ui/Logo'
import { ladoDe, RUTAS } from '../config/rutas'
import { lados, menu, navCrear, navExplorar, navTextos } from '../content/generales'
import useSesion from '../services/useSesion'

const claseLink = ({ isActive }) =>
  `border-b-2 pb-1 text-boton transition-colors duration-150 hover:border-ink ${
    isActive ? 'border-ink' : 'border-transparent'
  }`

/** Las rutas que son la home de su lado: ahí el link solo está activo si se está justo ahí. */
const soloExacta = (ruta) => ruta === RUTAS.explorar || ruta === RUTAS.crear

/**
 * NAVBAR — una sola, que cambia según el lado de la web en el que se está:
 * si la ruta empieza con /explorar muestra los links de Explorar y si empieza
 * con /crear, los de Crear (con Ingresar o Mi cuenta a la derecha).
 *
 *   izquierda  el logo y "Inicio" (llevan a la entrada) y el selector Explorar | Crear
 *   derecha    los links del lado
 *
 * Los links están en src/content/generales.ts (navExplorar y navCrear).
 * En el celular el selector queda en la barra y los links se abren con "Menú".
 */
export default function Navbar() {
  const { pathname } = useLocation()
  const lado = ladoDe(pathname)
  const usuario = useSesion()
  const [abierto, setAbierto] = useState(false)

  const links = lado === 'explorar' ? navExplorar : lado === 'crear' ? navCrear : []
  const cuenta =
    lado === 'crear' ? (usuario ? { etiqueta: navTextos.miCuenta, ruta: RUTAS.cuenta } : { etiqueta: navTextos.ingresar, ruta: RUTAS.ingresar }) : null

  // Al cambiar de página el menú se cierra.
  const [ruta, setRuta] = useState(pathname)
  if (ruta !== pathname) {
    setRuta(pathname)
    setAbierto(false)
  }

  // Con el menú abierto la página de abajo no scrollea; Escape lo cierra.
  useEffect(() => {
    if (!abierto) return undefined
    const alTeclear = (e) => e.key === 'Escape' && setAbierto(false)
    // Si la ventana se agranda, el menú del celular deja de tener sentido.
    const ancha = window.matchMedia('(min-width: 768px)')
    const alAgrandar = () => ancha.matches && setAbierto(false)
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', alTeclear)
    ancha.addEventListener('change', alAgrandar)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', alTeclear)
      ancha.removeEventListener('change', alAgrandar)
    }
  }, [abierto])

  return (
    <header className="sticky top-0 z-header border-b border-ink/20 bg-paper">
      <div className="flex h-[var(--alto-nav)] items-center gap-3 px-margen md:gap-8">
        {/* El logo y "Inicio": llevan a la entrada. */}
        <Link to={RUTAS.entrada} className="flex shrink-0 items-center gap-3">
          <Logo enlace={false} className="h-10 md:h-12" />
          <span className="hidden text-boton md:inline">{navTextos.inicio}</span>
        </Link>

        {/* El selector de lado: el activo en negro, el otro en blanco con borde fino. */}
        <nav aria-label={navTextos.lados} className="flex shrink-0">
          {lados.map((l) => (
            <Link
              key={l.id}
              to={l.ruta}
              // Está "activo" en cualquier página de su lado, no solo en la home.
              aria-current={lado === l.id ? 'true' : undefined}
              className={`inline-flex min-h-[48px] items-center border border-ink px-3 text-boton font-bold transition-colors duration-150 first:border-r-0 md:min-h-[40px] md:px-4 ${
                lado === l.id ? 'bg-ink text-paper' : 'bg-paper text-ink hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper'
              }`}
            >
              {l.etiqueta}
            </Link>
          ))}
        </nav>

        <nav aria-label="Principal" className="ml-auto hidden md:block">
          <ul className="m-0 flex list-none gap-8 p-0">
            {links.map((l) => (
              <li key={l.ruta}>
                <NavLink to={l.ruta} end={soloExacta(l.ruta)} className={claseLink}>
                  {l.etiqueta}
                </NavLink>
              </li>
            ))}
            {cuenta && (
              <li>
                <NavLink to={cuenta.ruta} className={claseLink}>
                  {cuenta.etiqueta}
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <button
          type="button"
          aria-expanded={abierto}
          aria-controls="menu-celular"
          onClick={() => setAbierto((a) => !a)}
          className="-mr-2 ml-auto min-h-[48px] px-2 text-boton md:hidden"
        >
          {abierto ? menu.cerrar : menu.abrir}
        </button>
      </div>

      {abierto && (
        <nav
          id="menu-celular"
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 top-[calc(var(--alto-nav)+2px)] overflow-y-auto bg-ink px-margen py-8 text-paper md:hidden"
        >
          <ul className="m-0 flex list-none flex-col p-0">
            {[{ etiqueta: navTextos.inicio, ruta: RUTAS.entrada }, ...links, ...(cuenta ? [cuenta] : [])].map((l) => (
              <li key={l.ruta} className="border-b-2 border-paper">
                <NavLink
                  to={l.ruta}
                  end={soloExacta(l.ruta) || l.ruta === RUTAS.entrada}
                  onClick={() => setAbierto(false)}
                  className="block py-4 font-display text-titulo font-bold leading-none tracking-[-0.04em]"
                >
                  {l.etiqueta}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
