import { useEffect } from 'react'
import EncabezadoPagina from './EncabezadoPagina'

/**
 * El marco común de las páginas: la cabecera y, debajo, el contenido. También
 * le pone el título a la pestaña del navegador.
 */
export default function Pagina({ titulo, bajada, tituloPestana, children }) {
  useEffect(() => {
    document.title = `${tituloPestana ?? titulo} · Colmena`
  }, [titulo, tituloPestana])

  return (
    <>
      <EncabezadoPagina titulo={titulo} bajada={bajada} />
      <div className="px-margen">{children}</div>
    </>
  )
}
