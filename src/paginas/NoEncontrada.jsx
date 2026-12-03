import Pagina from '../componentes/ui/Pagina'
import Boton from '../componentes/ui/Boton'
import { paginaNoEncontrada } from '../content/generales'

export default function NoEncontrada() {
  return (
    <Pagina titulo={paginaNoEncontrada.titulo} bajada={paginaNoEncontrada.texto}>
      <div className="pb-16">
        <Boton to="/" variante="lleno">
          {paginaNoEncontrada.volver}
        </Boton>
      </div>
    </Pagina>
  )
}
