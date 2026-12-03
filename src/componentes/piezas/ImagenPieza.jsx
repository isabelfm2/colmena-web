import { useState } from 'react'

/**
 * El render de una pieza (fondo transparente). Si el archivo todavía no está,
 * un recuadro gris con el nombre.
 */
export default function ImagenPieza({ pieza }) {
  const [falta, setFalta] = useState(false)

  if (falta) {
    return (
      <span className="ruleta-falta">
        <span className="text-subtitulo font-bold">{pieza.nombre}</span>
        <span className="mt-2 text-nota">{pieza.codigo}</span>
      </span>
    )
  }
  return <img src={pieza.imagen} alt="" draggable="false" onError={() => setFalta(true)} className="h-full w-full object-contain" />
}
