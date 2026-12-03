import { useEffect, useRef, useState } from 'react'

/**
 * El avance de un relato por pasos, según el scroll.
 *
 * Devuelve t: el paso que está cruzando la línea de lectura más cuánto de él
 * ya pasó (0 al empezar el primero; 1 al empezar el segundo…). Los elementos
 * que se miden son los que se registran con ref(i), en orden.
 *
 *   linea → función que dice a qué altura de la pantalla (px) se lee
 */
export default function useAvancePasos(linea) {
  const [t, setT] = useState(0)
  const elementos = useRef([])
  const leer = useRef(linea)

  useEffect(() => {
    leer.current = linea
  })

  useEffect(() => {
    const turno = { cuadro: 0 }
    const medir = () => {
      turno.cuadro = 0
      const y = leer.current()
      let valor = 0
      elementos.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        if (y >= r.top) valor = i + Math.min(1, (y - r.top) / r.height)
      })
      setT(Math.round(valor * 100) / 100)
    }
    // Como mucho una medición por cuadro.
    const pedir = () => {
      if (!turno.cuadro) turno.cuadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(turno.cuadro)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [])

  const ref = (i) => (el) => {
    elementos.current[i] = el
  }
  return [t, ref]
}
