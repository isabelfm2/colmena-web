import { Link, useLocation } from 'react-router-dom'
import BotonTema from '../componentes/ui/BotonTema'
import Logo from '../componentes/ui/Logo'
import { footer, PAGINAS_QUE_TERMINAN_OSCURAS } from '../content/generales'

/**
 * El footer, en dos filas: arriba el logo y, a la derecha, las dos columnas de
 * links y el botón de tema; abajo, una línea fina y el ©.
 *
 * Su color es el contrario al de la última sección de la página: negro cuando
 * la página termina en blanco (o en un color), y blanco con una línea fina
 * cuando termina en negro. Qué páginas terminan en negro se anota en
 * src/content/generales.ts. El logo toma el color del texto.
 */
export default function Pie() {
  const { pathname } = useLocation()
  const trasOscuro = PAGINAS_QUE_TERMINAN_OSCURAS.includes(pathname.replace(/(.)\/$/, '$1'))

  return (
    <footer
      // La línea de arriba separa también cuando solo una parte de la página termina en negro.
      className={`border-t px-margen ${trasOscuro ? 'border-ink bg-paper text-ink' : 'border-paper/40 bg-ink text-paper'}`}
    >
      <div className="flex flex-col gap-6 py-6 md:flex-row md:items-start md:justify-between">
        <Logo className="h-16" />
        <div className="flex flex-wrap items-start gap-x-16 gap-y-4">
          {footer.columnas.map((c) => (
            <nav key={c.titulo} aria-label={c.titulo}>
              <ul className="m-0 list-none p-0">
                {c.links.map((l) => (
                  <li key={l.ruta}>
                    <Link to={l.ruta} className="inline-block py-[3px] text-nota underline-offset-4 hover:underline">
                      {l.etiqueta}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          {/* Alineado con el primer renglón de las columnas. */}
          <BotonTema className="-mt-2" />
        </div>
      </div>
      <p className={`m-0 border-t py-3 text-nota ${trasOscuro ? 'border-ink/30' : 'border-paper/30'}`}>{footer.derechos}</p>
    </footer>
  )
}
