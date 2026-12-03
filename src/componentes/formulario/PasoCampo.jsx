import Campo from '../ui/Campo'

/**
 * Pasos de texto: una línea (tipo "texto") o varias (tipo "textoLargo").
 * La pregunta del paso hace de etiqueta del campo (aria-labelledby).
 */
export default function PasoCampo({ paso, valor, alCambiar, error, idTitulo, idAyuda, idError }) {
  const largo = paso.tipo === 'textoLargo'
  return (
    <Campo
      como={largo ? 'textarea' : 'input'}
      id={`campo-${paso.id}`}
      value={valor}
      onChange={(e) => alCambiar(e.target.value)}
      placeholder={paso.placeholder}
      error={Boolean(error)}
      aria-labelledby={idTitulo}
      aria-describedby={
        [paso.ayuda ? idAyuda : null, error ? idError : null].filter(Boolean).join(' ') || undefined
      }
      {...(largo ? { rows: 7 } : { type: 'text', autoComplete: 'off' })}
    />
  )
}
