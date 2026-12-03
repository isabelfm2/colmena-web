import { useSyncExternalStore } from 'react'
import { suscribirTema, temaActual } from '../lib/tema'

/** El tema actual ('light' | 'dark'); se actualiza solo cuando cambia. */
export default function useTema() {
  return useSyncExternalStore(suscribirTema, temaActual, () => 'light')
}
