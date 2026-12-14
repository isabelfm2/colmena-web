/**
 * Lo que muestran la ficha y el resultado cuando falta un dato: nunca un guión
 * ni un campo vacío. La superficie sin dato es el promedio de las salas del
 * catálogo (lo calcula services/ficha.ts).
 */
export const POR_DEFECTO = {
  /** Metros. */
  altura: 5,
  /** Opciones del formulario (content/formSchema.ts). */
  visitantes: '51-200',
  duracion: 'hasta-1-mes',
}
