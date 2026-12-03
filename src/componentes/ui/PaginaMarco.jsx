import { useEffect } from 'react'
import Entra from './Entra'

/**
 * Página de una sola columna, centrada en la pantalla: el título arriba, a
 * la izquierda, y el contenido debajo (login, registro y Mi cuenta).
 *
 *   ancho → ancho máximo de la columna
 */
export default function PaginaMarco({ titulo, ancho = 'max-w-[440px]', children }) {
  useEffect(() => {
    document.title = `${titulo} · Colmena`
  }, [titulo])

  return (
    <div className="flex min-h-[calc(100svh-var(--alto-nav)-1px)] flex-col justify-center px-margen py-12">
      <Entra desde="sube" className={`mx-auto w-full ${ancho}`}>
        <h1 className="m-0 mb-8 font-display text-[length:clamp(32px,3vw,48px)] font-bold leading-none tracking-[-0.02em]">{titulo}</h1>
        {children}
      </Entra>
    </div>
  )
}
