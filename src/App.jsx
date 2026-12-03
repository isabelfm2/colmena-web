import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { REDIRECCIONES, RUTAS } from './config/rutas'
import Layout from './layout/Layout'
import Entrada from './paginas/Entrada'
import Inicio from './paginas/Inicio'
import Espacios from './paginas/Espacios'
import Piezas from './paginas/Piezas'
import Nosotras from './paginas/Nosotras'
import GenerarExperiencia from './paginas/GenerarExperiencia'
import Resultado from './paginas/Resultado'
import FichaImprimible from './paginas/FichaImprimible'
import Registro from './paginas/Registro'
import Login from './paginas/Login'
import Cuenta from './paginas/Cuenta'
import NoEncontrada from './paginas/NoEncontrada'

// Estas dos pesan bastante (la animación trae GSAP y los dibujos; el mapa
// trae d3-geo y los contornos de los barrios), así que se bajan solo cuando hacen falta.
const LandingAnimacion = lazy(() => import('./paginas/LandingAnimacion'))

/** Una ruta vieja que va a la nueva sin perder la búsqueda (?espacio=…) ni el #. */
function Redireccion({ a }) {
  const { search, hash } = useLocation()
  return <Navigate to={{ pathname: a, search, hash }} replace />
}

/**
 * Las rutas de la web (los paths están en src/config/rutas.ts).
 *
 *   /                          entrada: elegir Explorar o Crear (sin nav ni footer)
 *   EXPLORAR  /explorar  landing · /explorar/activaciones · /explorar/espacios
 *   CREAR     /crear  cómo trabajamos · /crear/generar (formulario)
 *             /crear/resultado · /crear/resultado/ficha (A4) · /crear/piezas
 *             /crear/cuenta · /crear/ingresar · /crear/registro
 *   /animacion                 la animación de apertura (archivada, sin nav ni footer)
 *   Las rutas de antes (/mapa, /catalogo, /formulario…) redirigen a las nuevas.
 */
export default function App() {
  return (
    // basename: la carpeta del sitio en GitHub Pages ('/colmena-web'; en desarrollo, la raíz).
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Suspense fallback={null}>
        <Routes>
          {/* La animación va sola, sin el nav ni el footer: es la pieza de antes. */}
          <Route path="/animacion" element={<LandingAnimacion />} />

          {/* La ficha imprimible también va sola: es una hoja A4. */}
          <Route path={RUTAS.ficha} element={<FichaImprimible />} />

          {/* La entrada también va sola: una pantalla, sin nav ni footer. */}
          <Route path={RUTAS.entrada} element={<Entrada />} />

          {/* Activaciones y Espacios son una sola página. */}
          <Route path={RUTAS.activaciones} element={<Redireccion a={RUTAS.espacios} />} />

          {/* Rutas de antes */}
          {Object.entries(REDIRECCIONES).map(([vieja, nueva]) => (
            <Route key={vieja} path={vieja} element={<Redireccion a={nueva} />} />
          ))}

          <Route element={<Layout />}>
            <Route path={RUTAS.explorar} element={<Inicio />} />
            <Route path={RUTAS.espacios} element={<Espacios />} />

            <Route path={RUTAS.crear} element={<Nosotras />} />
            <Route path={RUTAS.generar} element={<GenerarExperiencia />} />
            <Route path={RUTAS.resultado} element={<Resultado />} />
            {/* Piezas expositivas: ya existe; el nav todavía no la linkea. */}
            <Route path={RUTAS.piezas} element={<Piezas />} />
            <Route path={RUTAS.registro} element={<Registro />} />
            <Route path={RUTAS.ingresar} element={<Login />} />
            <Route path={RUTAS.cuenta} element={<Cuenta />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
