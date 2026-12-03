import { useEffect } from 'react'
import FotoPanal from '../componentes/FotoPanal'
import Boton from '../componentes/ui/Boton'
import Entra from '../componentes/ui/Entra'
import Hex from '../componentes/ui/Hex'
import { RUTAS } from '../config/rutas'
import { DATOS_PANAL, FOTO_PANAL } from '../content/fotoPanal'
import { landing } from '../content/landing'
import useMedia from '../hooks/useMedia'
import { espaciosDelCatalogo, salasDelCatalogo } from '../services/catalogo'

const { hero, datos } = landing

const ANCHO_SOBRE_ALTO = Math.sqrt(3) / 2

/**
 * Dónde caen los dos hexágonos de datos en escritorio, en la grilla de la
 * foto (FOTO_PANAL.escritorio). Todo en altos de celda, con origen en el
 * comienzo de la sección (el borde de abajo de la foto): la fila 0 de la
 * foto empieza `altosFoto` más arriba.
 */
const ESCRITORIO = FOTO_PANAL.escritorio
const ALTOS_FOTO = (ESCRITORIO.filas - 1) * 0.75 + 1
const posicion = ({ fila, col }) => ({
  left: (col + (Math.abs(fila) % 2) * 0.5) / ESCRITORIO.columnas,
  top: fila * 0.75 - ALTOS_FOTO,
})
const SIETE = posicion(DATOS_PANAL.siete)
const VEINTICINCO = posicion(DATOS_PANAL.veinticinco)
/** Alto de la zona de los hexágonos (de la sección hacia abajo) y lo que se pasa por arriba. */
const ALTO_ZONA = VEINTICINCO.top + 1
const POR_ARRIBA = Math.min(SIETE.top, 0)

/**
 * Las tres franjas: fondo = el color principal de la categoría, texto = su
 * par de texto, el de la MISMA categoría (tokens.css). Las tres juntas e iguales = "Colmena en general".
 */
const FRANJA = {
  civica: 'bg-civica text-civica-texto',
  migratoria: 'bg-migratoria text-migratoria-texto',
  artistica: 'bg-artistica text-artistica-texto',
}

/**
 * La landing: el hero (todo en --ink, en tres filas: el texto, el rótulo y las
 * tres franjas de categoría), la foto con su panal y, para cerrar, qué hace
 * Colmena junto a sus dos datos.
 */
export default function Inicio() {
  const ancha = useMedia('(min-width: 1024px)')
  useEffect(() => {
    document.title = 'Colmena'
  }, [])

  return (
    <>
      {/* ── 1. Hero: toda la pantalla menos la barra; crece si el contenido lo pide ── */}
      <section className="grid min-h-[max(560px,calc(100svh-var(--alto-nav)-1px))] grid-rows-[1fr_auto_auto] bg-ink text-paper">
        {/* Fila 1: el título y el texto, a la izquierda y centrados a lo alto */}
        <div className="flex flex-col justify-center px-margen py-16">
          <Entra como="h1" desde="sube-rapido" orden={0} className="m-0 max-w-[24ch] font-display text-[length:clamp(28px,2.6vw,44px)] font-bold leading-[1.1] tracking-[-0.02em]">
            {hero.titulo}
          </Entra>
          <Entra como="p" desde="sube-rapido" orden={1} className="m-0 mt-8 max-w-[52ch] text-[15px] leading-normal min-[1600px]:text-[18px]">
            {hero.texto}
          </Entra>
        </div>

        {/* Fila 2: el rótulo, a la derecha, bajo una línea blanca de 1 px */}
        <div className="flex h-11 items-center justify-end border-t border-paper px-margen">
          <Entra como="p" desde="sube-rapido" orden={2} className="m-0 font-display text-[18px] font-bold leading-none">
            {hero.rotulo}
          </Entra>
        </div>

        {/* Fila 3: tres franjas apiladas, del mismo alto, sin espacios */}
        <ul className="m-0 list-none p-0">
          {hero.categorias.map((c, i) => (
            <Entra como="li" desde="sube-rapido" orden={3 + i} key={c.id} className={`flex h-[clamp(52px,8svh,80px)] items-center px-margen ${FRANJA[c.id]}`}>
              <span className="font-display text-[length:clamp(24px,2.4vw,36px)] font-bold leading-none">{c.titulo}</span>
            </Entra>
          ))}
        </ul>
      </section>

      {/* ── 2. La foto, tapada en partes por un panal, con su frase adentro ── */}
      <FotoPanal />

      {/* ── 3. Qué hace Colmena y con qué: la frase con sus dos acciones y los dos datos ── */}
      {ancha ? (
        <SeccionDatosPanal />
      ) : (
        <section aria-label={datos.titulo} className="grid items-center gap-16 px-margen py-24 md:grid-cols-2">
          <Frase />
          <dl className="m-0 grid grid-cols-2 gap-4">
            <Dato numero={espaciosDelCatalogo().length} texto={datos.espacios} />
            <Dato numero={salasDelCatalogo().length} texto={datos.salas} orden={2} />
          </dl>
        </section>
      )}
    </>
  )
}

/** Un número enorme dentro de un hexágono de contorno fino. */
function Dato({ numero, texto, orden = 0 }) {
  return (
    <Entra desde="der" orden={orden}>
      <Hex tono="vacio" className="hex-borde aspect-[0.866] w-full">
        {/* El nombre va primero para el lector de pantalla; a la vista, debajo del número. */}
        <div className="flex flex-col-reverse items-center">
          <dt className="text-nota md:text-texto">{texto}</dt>
          <dd className="m-0 text-titular font-bold max-md:my-3 max-md:scale-150">{numero}</dd>
        </div>
      </Hex>
    </Entra>
  )
}

function Frase({ className = '' }) {
  return (
    <Entra desde="izq" className={className}>
      <p className="m-0 max-w-[46ch] font-mono text-[length:clamp(15px,0.95vw,18px)] leading-[1.6]">{datos.frase}</p>
      <div className="mt-8">
        <Boton to={RUTAS.espacios} variante="lleno">
          {datos.verEspacios}
        </Boton>
      </div>
    </Entra>
  )
}

/**
 * Escritorio: los dos hexágonos siguen el panal de la foto. El de 7 ocupa el
 * hueco de la foto (su punta queda sobre el borde de abajo, relleno blanco) y
 * el de 25 es su vecino de abajo a la derecha. Medidas: las de la foto
 * (FOTO_PANAL.escritorio.columnas), así que si cambia la composición siguen
 * alineados.
 */
function SeccionDatosPanal() {
  const celda = (p) => ({
    left: `${p.left * 100}%`,
    top: `${(p.top / ALTO_ZONA) * 100}%`,
    width: `${100 / ESCRITORIO.columnas}%`,
    height: `${100 / ALTO_ZONA}%`,
  })
  return (
    <section aria-label={datos.titulo} className="pb-24">
      <div
        className="hex-escala relative z-10 w-full"
        style={{ aspectRatio: (ESCRITORIO.columnas * ANCHO_SOBRE_ALTO) / ALTO_ZONA, '--celda': `calc(100vw / ${ESCRITORIO.columnas})` }}
      >
        {/* El texto: a la izquierda, centrado a lo alto respecto de los hexágonos, sin pasar de la mitad */}
        <div
          className="absolute left-0 z-20 flex w-1/2 items-center pl-margen pr-8"
          style={{ top: `${(POR_ARRIBA / ALTO_ZONA) * 100}%`, height: `${((ALTO_ZONA - POR_ARRIBA) / ALTO_ZONA) * 100}%` }}
        >
          <Frase />
        </div>
        <dl className="pointer-events-none absolute inset-0 m-0">
          <DatoPanal numero={espaciosDelCatalogo().length} texto={datos.espacios} estilo={celda(SIETE)} relleno />
          <DatoPanal numero={salasDelCatalogo().length} texto={datos.salas} estilo={celda(VEINTICINCO)} orden={2} sinArista={5} />
        </dl>
      </div>
    </section>
  )
}

/**
 * Un dato en su celda del panal, a tamaño completo y sin padding: así los dos
 * hexágonos se tocan en las mismas coordenadas. La arista que comparten la
 * dibuja solo el de 7; el de 25 omite la suya (sinArista) y sus dos cruces.
 */
function DatoPanal({ numero, texto, estilo, orden = 0, relleno = false, sinArista = null }) {
  return (
    <Entra desde="der" orden={orden} className="absolute" style={estilo}>
      <Hex tono={relleno ? 'linea' : 'vacio'} className="hex-borde h-full w-full" contenidoClassName="!px-[6%]" sinArista={sinArista}>
        <div className="flex flex-col-reverse items-center">
          {/* El número y la etiqueta crecen con la celda, no con la pantalla. */}
          <dt className="text-nota leading-tight min-[1440px]:text-texto">{texto}</dt>
          <dd className="m-0 font-display font-bold leading-none" style={{ fontSize: 'calc(var(--celda) * 0.5)' }}>
            {numero}
          </dd>
        </div>
      </Hex>
    </Entra>
  )
}
