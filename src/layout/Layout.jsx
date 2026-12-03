import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Pie from './Pie'

/** Cada vez que cambia la página, se vuelve arriba de todo. */
function VolverArriba() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** El marco de todas las páginas: nav arriba, contenido y footer. */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-formulario focus:bg-paper focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <Pie />
      <VolverArriba />
    </div>
  )
}
