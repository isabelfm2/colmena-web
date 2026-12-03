import { RUTAS } from '../config/rutas'
import { Navigate, useNavigate } from 'react-router-dom'
import PaginaMarco from '../componentes/ui/PaginaMarco'
import FormularioAcceso from '../componentes/formulario/FormularioAcceso'
import { registro as T } from '../content/cuenta'
import useSesion from '../services/useSesion'

export default function Registro() {
  const navegar = useNavigate()
  const usuario = useSesion()
  if (usuario) return <Navigate to={RUTAS.cuenta} replace />

  return (
    <PaginaMarco titulo={T.titulo}>
      <FormularioAcceso modo="registro" alExito={() => navegar(RUTAS.cuenta)} />
    </PaginaMarco>
  )
}
