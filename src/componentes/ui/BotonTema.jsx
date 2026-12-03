import useTema from '../../hooks/useTema'
import { alternarTema } from '../../lib/tema'

/** BOTÓN CLARO / OSCURO — cambia el tema de todo el sitio. El modo activo va en negrita. */
export default function BotonTema({ className = '' }) {
  const oscuro = useTema() === 'dark'
  return (
    <button
      type="button"
      onClick={alternarTema}
      aria-pressed={oscuro}
      aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={`min-h-[40px] text-nota underline-offset-4 hover:underline ${className}`}
    >
      <span className={oscuro ? '' : 'font-bold'}>Claro</span>
      {' / '}
      <span className={oscuro ? 'font-bold' : ''}>Oscuro</span>
    </button>
  )
}
