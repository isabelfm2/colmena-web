import { useState } from 'react'
import { piezasTextos } from '../../content/paginas'

/**
 * CAPA DE PARTES — va encima de la pieza del frente: los puntos de cada parte,
 * el resaltado de la elegida (su imagen overlay o, si no tiene, un círculo) y
 * el cartelito con sus datos.
 *
 *   activa → la parte destacada (o null)
 *   puntos → lo que hacen los puntos: { alEntrar, alSalir, alEnfocar, alTocar, alApoyar }
 */
export default function CapaPartes({ pieza, activa, puntos }) {
  // Overlays que no se pudieron cargar: esas partes usan el círculo.
  const [rotos, setRotos] = useState([])
  const conOverlay = (p) => p.overlay && !rotos.includes(p.overlay)
  const parte = pieza.partes.find((p) => p.id === activa)

  return (
    <>
      {pieza.partes.filter(conOverlay).map((p) => (
        <img
          key={p.id}
          src={p.overlay}
          alt=""
          draggable="false"
          onError={() => setRotos((r) => [...r, p.overlay])}
          className="ruleta-overlay"
          data-visible={p.id === activa || undefined}
        />
      ))}

      {pieza.partes.map((p) =>
        p.hotspot ? (
          <button
            key={p.id}
            type="button"
            className="ruleta-punto"
            style={{ left: `${p.hotspot.x}%`, top: `${p.hotspot.y}%` }}
            data-activo={p.id === activa || undefined}
            data-overlay={conOverlay(p) || undefined}
            aria-label={piezasTextos.punto(p.nombre)}
            aria-pressed={p.id === activa}
            onPointerEnter={(e) => puntos.alEntrar(p.id, e)}
            onPointerLeave={puntos.alSalir}
            onPointerDown={puntos.alApoyar}
            onFocus={(e) => puntos.alEnfocar(p.id, e)}
            onBlur={puntos.alSalir}
            onClick={() => puntos.alTocar(p.id)}
          />
        ) : null,
      )}

      {parte && <Cartel key={parte.id} parte={parte} />}
    </>
  )
}

/** El cartelito: al lado del punto, hacia el lado donde hay más lugar. */
function Cartel({ parte }) {
  const { x, y } = parte.hotspot ?? { x: 50, y: 100 }
  return (
    <div
      role="status"
      className="ruleta-cartel"
      data-lado={x > 50 ? 'izquierda' : 'derecha'}
      data-alto={y > 55 ? 'arriba' : 'abajo'}
      style={{ '--x': `${x}%`, '--y': `${y}%` }}
    >
      <p className="m-0 text-texto font-bold">{parte.nombre}</p>
      <dl className="m-0 mt-1 text-nota">
        {[
          [piezasTextos.codigo, parte.codigo],
          [piezasTextos.medida, parte.medida],
          [piezasTextos.material, parte.material],
        ].map(([nombre, valor]) => (
          <div key={nombre} className="flex gap-2">
            <dt className="text-gris">{nombre}</dt>
            <dd className="m-0">{valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
