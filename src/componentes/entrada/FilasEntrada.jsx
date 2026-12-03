import { Link } from 'react-router-dom'

/**
 * Las dos filas de abajo, como una lista tipográfica: pegadas al borde de la
 * pantalla, de ancho completo, con una línea fina arriba (la de abajo también
 * cierra la última). Toda la fila es el link. Con el mouse, el teclado o el
 * dedo, la fila se rellena de negro y la banda crece un poco hacia arriba y
 * hacia abajo, por encima de la vecina (estilos en styles/entrada.css).
 *
 * Mientras no están activas (la apertura del logo todavía no las mostró) no se
 * pueden clickear ni enfocar ni las lee un lector de pantalla.
 *
 *   activas → false: sin clicks, sin foco y aria-hidden
 *   refRaiz → ref del <nav>, para que la apertura lo haga aparecer
 */
export default function FilasEntrada({ filas, alto, activas = true, refRaiz }) {
  return (
    <nav
      ref={refRaiz}
      aria-label="Elegir un lado"
      aria-hidden={activas ? undefined : true}
      inert={!activas}
      className={`absolute inset-x-0 bottom-0 flex flex-col ${activas ? "" : "pointer-events-none"}`}
    >
      {filas.map((f) => (
        <Link key={f.id} to={f.ruta} tabIndex={activas ? undefined : -1} className="entrada-fila" style={{ height: alto }}>
          <span className="entrada-fila-fondo" aria-hidden="true" />
          <span className="entrada-fila-titulo">{f.palabra}</span>
          <span className="entrada-fila-texto">{f.linea}</span>
        </Link>
      ))}
    </nav>
  )
}
