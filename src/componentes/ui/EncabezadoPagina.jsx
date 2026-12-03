import Entra from './Entra'

/**
 * La cabecera de todas las páginas: el titular y, si hay, su bajada debajo.
 * El tamaño y los márgenes están en src/index.css (.page-header, .page-title
 * y .page-subtitle).
 */
export default function EncabezadoPagina({ titulo, bajada }) {
  return (
    <header className="page-header">
      <Entra como="h1" desde="izq" className="page-title">
        {titulo}
      </Entra>
      {bajada && (
        <Entra como="p" desde="izq" orden={1} className="page-subtitle">
          {bajada}
        </Entra>
      )}
    </header>
  )
}
