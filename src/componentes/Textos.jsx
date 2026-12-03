import { BLOQUES, TIPEO } from '../datos/textos'
import { ENCUADRES } from '../datos/encuadres'

const PESOS = {
  semibold: 'font-semibold',
  medium: 'font-medium',
  regular: 'font-normal',
}

/**
 * Pasa una medida del frame de Figma (0–1440 × 0–1024) a las
 * coordenadas de la escena, según a qué encuadre pertenece.
 */
function aEscena(enEncuadre) {
  const e = ENCUADRES[enEncuadre - 1]
  const escala = e.ancho / 1440
  return {
    escala,
    punto: (x, y) => ({ x: e.x + x * escala, y: e.y + y * escala }),
  }
}

/**
 * Cuánto mide el texto SIN rotar, a partir de la caja que da Figma.
 *
 * Para un texto rotado, Figma informa la caja derecha (sin rotar)
 * que lo contiene. De ahí se puede despejar el ancho real:
 *   caja.ancho = W·|cos| + H·|sen|
 *   caja.alto  = W·|sen| + H·|cos|
 * Resolviendo el sistema sale W. Con rotación 0 da caja.ancho.
 */
function anchoSinRotar(caja, grados) {
  const r = (grados * Math.PI) / 180
  const c = Math.abs(Math.cos(r))
  const s = Math.abs(Math.sin(r))
  const det = c * c - s * s
  if (Math.abs(det) < 0.01) return caja.alto // rotado 45°: indefinido
  return (c * caja.ancho - s * caja.alto) / det
}

/** Parte el texto en letras: cada una entra por separado. */
function Letras({ texto }) {
  return texto.split('\n').map((linea, i) => (
    <span key={i} className="block">
      {[...linea].map((letra, j) => (
        <span key={j} className="letra inline-block">
          {letra === ' ' ? ' ' : letra}
        </span>
      ))}
    </span>
  ))
}

/**
 * Una pieza de texto: un título, una bajada o una palabra suelta.
 *
 * No lleva posición puesta acá: guarda en atributos su lugar y su
 * tamaño en coordenadas de la escena, y el hook los convierte a
 * píxeles en cada cuadro. Lo hacemos así, y no escalando la capa
 * entera con CSS, porque al escalar un texto el navegador lo dibuja
 * una vez y lo estira: se vería borroso, igual que pasaba con la
 * trama.
 *
 * La caja es la de las LETRAS, así que alcanza con centrar la pieza
 * en su centro y rotarla: cae exactamente donde está en Figma.
 */
function Pieza({ indice, pieza, rotacion, escala, punto }) {
  const { caja, tamano, peso, texto } = pieza
  const centro = punto(caja.x + caja.ancho / 2, caja.y + caja.alto / 2)

  return (
    <div
      data-pieza={indice}
      data-cx={centro.x}
      data-cy={centro.y}
      data-cuerpo={tamano * escala * TIPEO.escala}
      data-ancho={anchoSinRotar(caja, rotacion) * escala}
      // El translate y la rotación van juntos en el mismo transform:
      // así la pieza queda centrada en su punto y gira alrededor de
      // ese centro.
      className="absolute left-0 top-0"
      style={{ transform: `translate(-50%, -50%) rotate(${rotacion}deg)` }}
    >
      <p
        className={`m-0 whitespace-nowrap font-display uppercase leading-[1.25] text-ink ${
          PESOS[peso] ?? 'font-normal'
        }`}
      >
        {/* El texto de verdad, para quien usa lector de pantalla. */}
        <span className="sr-only">{texto.replace(/\n/g, ' ')}</span>
        <span aria-hidden="true">
          <Letras texto={texto} />
        </span>
      </p>
    </div>
  )
}

/**
 * Los textos de cada encuadre, en una capa arriba de la trama.
 * Quién aparece y cuándo lo maneja el hook usaTextos.
 */
export default function Textos() {
  return (
    <>
      {BLOQUES.map((b) => {
        const { escala, punto } = aEscena(b.enEncuadre)
        return (
          <div
            key={b.id}
            data-bloque={b.id}
            className="pointer-events-none absolute inset-0"
            style={{ visibility: 'hidden', opacity: 0 }}
          >
            {b.piezas.map((pieza, i) => (
              <Pieza
                key={i}
                indice={i}
                pieza={pieza}
                rotacion={b.rotacion}
                escala={escala}
                punto={punto}
              />
            ))}
          </div>
        )
      })}
    </>
  )
}
