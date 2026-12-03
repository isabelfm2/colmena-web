import { PANEL_ESPACIO as P } from '../config/mapaEspacios'
import { tipoMemoriaPorId } from '../content/tiposMemoria'

/** La categoría que da el color al panel: la de la primera activación vigente (la capa principal del prisma). */
export const categoriaDominante = (vigentes) => (vigentes.length ? tipoMemoriaPorId(vigentes[0].categoria) ?? null : null)

/**
 * El estilo del contenedor del panel (la columna de la derecha o la hoja del celular):
 * fondo y texto de la categoría, la esquina cortada y la transición. Sin categoría
 * es el estado de siempre: blanco, con borde y sin esquina cortada.
 */
export function estiloPanel(tipo, borde = 'borderLeftColor') {
  const c = P.corte
  const t = `${P.transicion}ms ease-out`
  return {
    '--panel-fondo': tipo ? tipo.color : 'var(--paper)',
    '--panel-texto': tipo ? tipo.texto : 'var(--ink)',
    '--panel-cuerpo': tipo ? P.cuerpo[tipo.familia] : 'var(--ink)',
    background: 'var(--panel-fondo)',
    color: 'var(--panel-cuerpo)',
    [borde]: tipo ? 'transparent' : 'var(--ink)',
    // Siempre un polígono de cinco puntos, para que el corte se anime.
    clipPath: `polygon(${tipo ? c : 0}px 0, 100% 0, 100% 100%, 0 100%, 0 ${tipo ? c : 0}px)`,
    transition: `background-color ${t}, color ${t}, border-color ${t}, clip-path ${t}`,
  }
}
