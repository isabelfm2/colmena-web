import Hexagono from '../ui/Hexagono'

/** Estado de carga del visor: un hexágono que late y el texto. */
export default function CargandoSala() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 text-center">
      <Hexagono
        fondo="var(--ink)"
        grosor={2}
        className="w-[64px] animate-pulse motion-reduce:animate-none"
      />
      <p className="m-0 whitespace-nowrap text-nota text-ink">
        Cargando sala
      </p>
    </div>
  )
}
