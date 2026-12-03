/* oxlint-disable react-hooks/rules-of-hooks --
   El hook se llama "usaEncabezado", en español. La regla espera el
   prefijo "use" en inglés. Es solo el nombre. */
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { CANTIDAD, ventanaDe } from '../datos/linea-de-tiempo'
import { TIPEO } from '../datos/textos'

/**
 * El header y los botones de la trama aparecen recién en el último
 * encuadre, que es donde están en Figma. Entran con un fundido y un
 * desplazamiento corto, para que no aparezcan de golpe.
 */
export function usaEncabezado({ nodos }) {
  const aplicar = useRef(() => {})

  useEffect(() => {
    const piezas = nodos.map((n) => n.current).filter(Boolean)
    if (!piezas.length) return
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Dónde cae el último encuadre dentro del scroll.
    const v = ventanaDe(CANTIDAD)
    const desde = v.llegada - v.largoViaje * TIPEO.apareceEn

    let visible = false

    aplicar.current = (avance) => {
      const deberia = avance >= desde
      if (deberia === visible) return
      visible = deberia

      gsap.killTweensOf(piezas)
      if (deberia) {
        gsap.set(piezas, { visibility: 'visible' })
        gsap.fromTo(
          piezas,
          { opacity: 0, y: sinMovimiento ? 0 : -14 },
          {
            opacity: 1,
            y: 0,
            duration: sinMovimiento ? 0 : 0.7,
            ease: 'power2.out',
          },
        )
      } else {
        gsap.to(piezas, {
          opacity: 0,
          y: sinMovimiento ? 0 : -14,
          duration: sinMovimiento ? 0 : 0.35,
          ease: 'power1.in',
          onComplete: () => gsap.set(piezas, { visibility: 'hidden' }),
        })
      }
    }

    aplicar.current(0)

    return () => {
      aplicar.current = () => {}
      gsap.killTweensOf(piezas)
    }
  }, [nodos])

  return aplicar
}
