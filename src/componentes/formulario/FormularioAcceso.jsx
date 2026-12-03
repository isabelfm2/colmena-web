import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RUTAS } from '../../config/rutas'
import { CAMPOS_REGISTRO, login as TL, registro as TR } from '../../content/cuenta'
import { ingresar, registrar } from '../../services/auth'
import FormularioCuenta from './FormularioCuenta'

// El login pide solo mail y contraseña, con los textos del frame de Figma.
const CAMPOS_LOGIN = CAMPOS_REGISTRO.filter((c) => c.id === 'mail' || c.id === 'password').map((c) =>
  c.id === 'password' ? { ...c, autoComplete: 'current-password' } : { ...c, placeholder: 'Email' },
)
// La contraseña del registro tiene largo mínimo; la del login no se revisa.
const CAMPOS_ALTA = CAMPOS_REGISTRO.map((c) => (c.id === 'password' ? { ...c, validarLargo: true } : c))

const ENLACE = 'underline underline-offset-4 hover:no-underline'

/**
 * El formulario de ingreso o de registro, con sus campos, validaciones y
 * links. Lo usan las páginas /ingresar y /registro y el panel de acceso del
 * formulario de "Generar una activación".
 *
 *   modo         → 'ingresar' | 'registro'
 *   alExito      → se llama con el usuario cuando se entró bien
 *   alCambiarModo → si se pasa, el link de abajo es un botón que alterna
 *                   entre los dos formularios (en el panel); si no, es un
 *                   link a la otra página
 */
export default function FormularioAcceso({ modo, alExito, alCambiarModo }) {
  const [aviso, setAviso] = useState(false)

  if (modo === 'registro') {
    const enviar = async (valores) => {
      const r = await registrar(valores)
      if (!r.ok) return r.error
      alExito?.(r.usuario)
      return null
    }
    return (
      <FormularioCuenta
        campos={CAMPOS_ALTA}
        textoBoton={TR.boton}
        alEnviar={enviar}
        pie={
          <p className="mb-0 mt-3 text-nota">
            {TR.yaTenesCuenta}{' '}
            {alCambiarModo ? (
              <button type="button" onClick={() => alCambiarModo('ingresar')} className={`bg-transparent p-0 ${ENLACE}`}>
                {TR.irALogin}
              </button>
            ) : (
              <Link to={RUTAS.ingresar} className={ENLACE}>
                {TR.irALogin}
              </Link>
            )}
          </p>
        }
      />
    )
  }

  const enviar = async ({ mail, password }) => {
    const r = await ingresar(mail, password)
    if (!r.ok) return r.error
    alExito?.(r.usuario)
    return null
  }
  return (
    <FormularioCuenta
      campos={CAMPOS_LOGIN}
      textoBoton={TL.boton}
      alEnviar={enviar}
      pie={
        <div className="mt-3 flex flex-col items-start gap-4">
          <div>
            <button
              type="button"
              onClick={() => setAviso(true)}
              className="bg-transparent p-0 text-nota underline-offset-4 hover:underline"
            >
              {TL.olvidaste}
            </button>
            {aviso && (
              <p role="status" className="mb-0 mt-2 text-nota text-ink/70">
                {TL.olvidasteAviso}
              </p>
            )}
          </div>
          <p className="m-0 text-nota">
            {TL.noTenesCuenta}{' '}
            {alCambiarModo ? (
              <button type="button" onClick={() => alCambiarModo('registro')} className={`bg-transparent p-0 ${ENLACE}`}>
                {TL.irARegistro}
              </button>
            ) : (
              <Link to={RUTAS.registro} className={ENLACE}>
                {TL.irARegistro}
              </Link>
            )}
          </p>
        </div>
      }
    />
  )
}
