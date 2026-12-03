import { forwardRef } from 'react'

/**
 * Campo del sistema: input, select o textarea. Rectángulo con borde de 2 px;
 * al enfocarlo el borde se engrosa. La etiqueta (label) es para lectores de
 * pantalla; a la vista se ve el placeholder.
 *
 *   <Campo id="mail" etiqueta="Email" type="email" placeholder="Email" />
 *   <Campo como="textarea" id="concepto" etiqueta="Concepto" rows={7} />
 *   <Campo como="select" id="espacio" etiqueta="Espacio">…</Campo>
 */
const Campo = forwardRef(function Campo(
  { id, etiqueta, como: Control = 'input', error = false, className = '', children, ...resto },
  ref,
) {
  return (
    <div className={className}>
      {etiqueta && (
        <label htmlFor={id} className="sr-only">
          {etiqueta}
        </label>
      )}
      <Control
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        className={`block w-full rounded-none border-2 border-ink bg-paper px-4 text-texto text-ink outline-none placeholder:text-gris focus:shadow-[inset_0_0_0_2px_var(--ink)] disabled:cursor-not-allowed disabled:opacity-40 ${
          Control === 'textarea' ? 'resize-none py-3' : 'h-12'
        } ${error ? 'shadow-[inset_0_0_0_4px_var(--ink)]' : ''}`}
        {...resto}
      >
        {children}
      </Control>
    </div>
  )
})

export default Campo
