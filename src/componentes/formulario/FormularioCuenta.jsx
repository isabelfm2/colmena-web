import { useId, useState } from 'react'
import Boton from '../ui/Boton'
import Campo from '../ui/Campo'
import { erroresCuenta } from '../../content/cuenta'

const MAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Formulario de cuenta (registro o login), armado a partir de una lista
 * de campos (src/content/cuenta.ts). Usa los campos y el botón del kit.
 *
 *   campos     → qué campos mostrar
 *   textoBoton → el texto del botón
 *   alEnviar   → async (valores) => código de error de erroresCuenta, o null
 *   pie        → lo que va debajo del botón (links)
 */
export default function FormularioCuenta({ campos, textoBoton, alEnviar, pie }) {
  const base = useId()
  const [valores, setValores] = useState(() => Object.fromEntries(campos.map((c) => [c.id, ''])))
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const validar = () => {
    const e = {}
    for (const c of campos) {
      const v = valores[c.id].trim()
      if (c.requerido && !v) e[c.id] = erroresCuenta.requerido
      else if (c.tipo === 'email' && !MAIL_VALIDO.test(v)) e[c.id] = erroresCuenta.mail
      else if (c.id === 'password' && c.validarLargo && valores[c.id].length < 8) {
        e[c.id] = erroresCuenta.passwordCorta
      }
    }
    return e
  }

  const enviar = async (ev) => {
    ev.preventDefault()
    const e = validar()
    setErrores(e)
    setErrorGeneral(null)
    if (Object.keys(e).length) {
      document.getElementById(`${base}-${campos.find((c) => e[c.id]).id}`)?.focus()
      return
    }
    setEnviando(true)
    const codigo = await alEnviar(valores)
    setEnviando(false)
    if (codigo) setErrorGeneral(erroresCuenta[codigo] ?? codigo)
  }

  return (
    <form onSubmit={enviar} noValidate className="flex w-full flex-col gap-3">
      {campos.map((c) => {
        const id = `${base}-${c.id}`
        return (
          <div key={c.id}>
            <Campo
              id={id}
              etiqueta={c.etiqueta}
              type={c.tipo}
              autoComplete={c.autoComplete}
              value={valores[c.id]}
              onChange={(ev) => setValores((v) => ({ ...v, [c.id]: ev.target.value }))}
              placeholder={c.placeholder ?? c.etiqueta}
              error={Boolean(errores[c.id])}
              aria-describedby={errores[c.id] ? `${id}-error` : undefined}
            />
            {errores[c.id] && (
              <p id={`${id}-error`} className="mb-0 mt-1 px-3 text-nota text-ink">
                {errores[c.id]}
              </p>
            )}
          </div>
        )
      })}

      {errorGeneral && (
        <p role="alert" className="m-0 px-3 text-nota text-ink">
          {errorGeneral}
        </p>
      )}

      <div className="mt-5">
        <Boton type="submit" variante="lleno" disabled={enviando} className="w-full">
          {textoBoton}
        </Boton>
      </div>
      {pie}
    </form>
  )
}
