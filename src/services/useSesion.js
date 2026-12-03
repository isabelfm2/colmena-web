import { useSyncExternalStore } from 'react'
import { suscribir, usuarioActual } from './auth'

/** El usuario que tiene la sesión abierta (o null). Se actualiza solo. */
export default function useSesion() {
  return useSyncExternalStore(suscribir, usuarioActual, () => null)
}
