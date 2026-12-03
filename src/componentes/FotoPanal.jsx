import Entra from './ui/Entra'
import Hex from './ui/Hex'
import { FOTO_PANAL } from '../content/fotoPanal'
import { landing } from '../content/landing'
import useMedia from '../hooks/useMedia'
import { urlDeSlot } from '../lib/imagenesLanding'

const ANCHO_SOBRE_ALTO = Math.sqrt(3) / 2
const imagen = urlDeSlot('foto')
// Las celdas son chicas: menos aire adentro para que el texto entre (13 px como mínimo).
const TEXTO_COMPACTO = '!px-[7%] !py-[9%]'

/**
 * FOTO CON PANAL — la foto en blanco y negro a todo el bloque y, encima, una
 * grilla de panal que tapa partes de la imagen. El título y el párrafo van
 * adentro de dos hexágonos macizos, nunca sobre la foto.
 *
 * Qué celdas se usan en cada ancho: src/content/fotoPanal.ts.
 */
export default function FotoPanal() {
  const ancha = useMedia('(min-width: 1024px)')
  const media = useMedia('(min-width: 640px)')
  const { columnas, filas, foco, celdas } = FOTO_PANAL[ancha ? 'escritorio' : media ? 'tablet' : 'celular']
  // Alto del bloque, medido en altos de hexágono: las filas se pisan un cuarto.
  const altos = (filas - 1) * 0.75 + 1

  return (
    <section
      aria-labelledby="foto"
      // Se recorta a los costados (las celdas se salen) pero no abajo: algunas cuelgan.
      className="sobre-foto hex-escala relative w-full bg-ink [overflow-x:clip]"
      style={{ aspectRatio: (columnas * ANCHO_SOBRE_ALTO) / altos, '--celda': `calc(100vw / ${columnas})` }}
    >
      {imagen && (
        <img
          src={imagen}
          alt={landing.foto.descripcion}
          className="absolute inset-0 h-full w-full object-cover grayscale"
          style={{ objectPosition: foco }}
        />
      )}
      {celdas.map(({ fila, col, tipo, sinArista }, i) => (
        <Entra
          key={`${fila},${col}`}
          desde={i % 2 ? 'sube' : 'fade'}
          orden={i % 6}
          className="pointer-events-none absolute p-[2px]"
          style={{
            left: `${((col + (Math.abs(fila) % 2) * 0.5) / columnas) * 100}%`,
            top: `${((fila * 0.75) / altos) * 100}%`,
            width: `${100 / columnas}%`,
            height: `${100 / altos}%`,
          }}
        >
          <Celda tipo={tipo} sinArista={sinArista} />
        </Entra>
      ))}
    </section>
  )
}

function Celda({ tipo, sinArista }) {
  const { titulo, texto } = landing.foto
  switch (tipo) {
    case 'titulo':
      return (
        <Hex tono="ink" construccion alinear="izq" contenidoClassName={TEXTO_COMPACTO}>
          <h2 id="foto" className="m-0 text-nota font-normal leading-[1.25] xl:text-texto xl:leading-[1.3]" style={{ fontFamily: 'var(--font-mono)' }}>
            {titulo}
          </h2>
        </Hex>
      )
    case 'texto':
      return (
        <Hex tono="linea" alinear="izq" contenidoClassName={TEXTO_COMPACTO}>
          <p className="m-0 text-nota leading-[1.25] xl:text-texto xl:leading-[1.3]">{texto}</p>
        </Hex>
      )
    case 'negro':
      return <Hex tono="ink" construccion={false} />
    case 'blanco':
      return <Hex tono="linea" construccion={false} />
    case 'borde':
      return <Hex tono="vacio" className="hex-borde h-full w-full" />
    default:
      return <Hex tono="vacio" sinArista={sinArista} />
  }
}
