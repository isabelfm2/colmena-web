import { useCallback, useSyncExternalStore } from 'react'

/** true mientras se cumpla la media query (por ejemplo '(min-width: 768px)'). */
export default function useMedia(consulta) {
  const suscribir = useCallback(
    (avisar) => {
      const mq = window.matchMedia(consulta)
      mq.addEventListener('change', avisar)
      return () => mq.removeEventListener('change', avisar)
    },
    [consulta],
  )
  return useSyncExternalStore(suscribir, () => window.matchMedia(consulta).matches)
}
