import Entra from '../ui/Entra'
import { introPiezas as T } from '../../content/nosotras'

/**
 * "LAS PIEZAS" — la franja entre los cuatro pasos y Configuraciones, en celeste
 * pálido y a todo el ancho. Mide lo que su texto más el aire de arriba y de
 * abajo; el texto entra con un fade suave.
 */
export default function IntroPiezas() {
  return (
    <section aria-labelledby="piezas-intro-titulo" className="bg-celeste-palido px-margen py-[120px] text-negro md:py-[140px]">
      <Entra como="p" className="m-0 font-mono text-nota uppercase tracking-[0.12em]">
        {T.etiqueta}
      </Entra>
      <Entra como="h2" orden={1} id="piezas-intro-titulo" className="m-0 mt-4 max-w-[18ch] font-display text-[length:clamp(40px,6vw,96px)] font-bold leading-[0.95] tracking-[-0.03em]">
        {T.titulo}
      </Entra>
      <Entra como="p" orden={2} className="m-0 mt-6 max-w-[88ch] font-mono text-texto">
        {T.texto}
      </Entra>
    </section>
  )
}
