/**
 * El contorno del piso de cada sala, en metros y en las coordenadas de los .glb
 * livianos: [x, z]. Con esto el visor dibuja el piso y levanta las paredes
 * (los modelos no los traen). Se sacó de las exportaciones completas de Rhino.
 */
export type Perimetro = [number, number][]

/** PROA: las paredes de la capa "Default" de proa-exhibicion-liviano.glb. */
export const PERIMETRO_PROA: Perimetro = [[12.83, -11.61], [21.42, -1.29], [19.57, 0.2], [20.29, 1.06], [17.8, 2.96], [17.13, 2.24], [15.77, 3.55], [8.39, -5.18], [6.81, -3.92], [17.89, 8.85], [18.44, 8.44], [20.79, 11.15], [20.75, 11.61], [-0.48, 11.61], [-1.29, 8.12], [-5.55, 9.23], [-9.8, 10.34], [-15.64, 2.69], [-24.51, -3.73], [-22.47, -6.63], [-10.71, -3.87], [-2.97, 6.58], [5.54, -5.45]]

export const PERIMETRO_CRONOPIOS: Perimetro = [[-6.3, -13.1], [6.3, -13.1], [7.7, -12.8], [14.4, -8.7], [15.6, -8.5], [15.6, 3.4], [7.3, 3.4], [7.3, 21.8], [-7.3, 21.8], [-7.3, 3.4], [-15.6, 3.4], [-15.6, -7.6], [-15.4, -8.5], [-14.6, -8.7], [-7.8, -12.7]]
