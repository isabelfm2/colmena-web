/** @type {import('tailwindcss').Config} */
// ─────────────────────────────────────────────────────────────
//  TOKENS DE MENTE COLMENA
//  Colores (de src/styles/tokens.css), tipografía y medidas.
// ─────────────────────────────────────────────────────────────
export default {
  // Los .svg también: los botones de la trama usan clases (.boton, .hover)
  // que solo aparecen adentro de esos archivos.
  content: ['./index.html', './src/**/*.{js,jsx,svg}'],
  theme: {
    // --- COLORES ---
    // Todos salen de src/styles/tokens.css (variables CSS). Acá solo se
    // les pone nombre para usarlos como clases: bg-ink, text-paper, border-civica...
    // La versión "-rgb" permite la opacidad (text-ink/70).
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
      paper: 'rgb(var(--paper-rgb) / <alpha-value>)',
      marca: 'rgb(var(--marca-rgb) / <alpha-value>)',
      gris: 'rgb(var(--gris-rgb) / <alpha-value>)',
      'gris-claro': 'rgb(var(--gris-claro-rgb) / <alpha-value>)',
      civica: 'rgb(var(--cat-civico-rgb) / <alpha-value>)',
      'civica-texto': 'rgb(var(--cat-civico-texto-rgb) / <alpha-value>)',
      migratoria: 'rgb(var(--cat-migratoria-rgb) / <alpha-value>)',
      'migratoria-texto': 'rgb(var(--cat-migratoria-texto-rgb) / <alpha-value>)',
      artistica: 'rgb(var(--cat-artistica-rgb) / <alpha-value>)',
      'artistica-texto': 'rgb(var(--cat-artistica-texto-rgb) / <alpha-value>)',
      // Paleta de la identidad (fondos y acentos de sección).
      bordo: 'var(--bordo)',
      naranja: 'var(--naranja)',
      lila: 'var(--lila)',
      celeste: 'var(--celeste)',
      'amarillo-palido': 'var(--amarillo-palido)',
      'celeste-palido': 'var(--celeste-palido)',
      negro: 'var(--negro)',
      blanco: 'var(--blanco)',
    },

    // --- TIPOGRAFÍA ---
    // Las familias y los tamaños salen de src/styles/tipografia.css (ahí están
    // las reglas). Acá solo se les pone nombre.
    fontFamily: {
      display: ['var(--font-display)'],
      mono: ['var(--font-mono)'],
    },
    fontSize: {
      // Mono
      nota: ['var(--t-nota)', { lineHeight: '1.5', letterSpacing: 'normal' }],
      texto: ['var(--t-texto)', { lineHeight: '1.5', letterSpacing: 'normal' }],
      bajada: ['var(--t-bajada)', { lineHeight: '1.5', letterSpacing: 'normal' }],
      // Display
      frase: ['var(--t-frase)', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
      boton: ['var(--t-boton)', { lineHeight: '1.4', letterSpacing: 'normal' }],
      subtitulo: ['var(--t-subtitulo)', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
      titulo: ['var(--t-titulo)', { lineHeight: '0.96', letterSpacing: '-0.04em' }],
      titular: ['var(--t-titular)', { lineHeight: '0.86', letterSpacing: '-0.055em' }],
    },

    // Grilla de 8 px de base: los espacios van de a 8.
    extend: {
      spacing: {
        // Margen lateral fluido, con un mínimo para celular.
        margen: 'max(16px, 4.17vw)', // 60 px cuando la pantalla mide 1440
      },
      zIndex: {
        trama: '0',
        textos: '10',
        header: '20',
        formulario: '40', // el formulario va arriba de todo, header incluido
      },
      // Entrada suave del formulario.
      keyframes: {
        aparecer: { from: { opacity: '0' }, to: { opacity: '1' } },
        // Pasos del formulario: entran desde la derecha al avanzar y desde
        // la izquierda al volver.
        entrarPaso: { from: { opacity: '0', transform: 'translateX(28px)' }, to: { opacity: '1', transform: 'none' } },
        entrarPasoAtras: { from: { opacity: '0', transform: 'translateX(-28px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        aparecer: 'aparecer 220ms ease-out both',
        entrarPaso: 'entrarPaso 280ms ease-out both',
        entrarPasoAtras: 'entrarPasoAtras 280ms ease-out both',
      },
    },
  },
  plugins: [],
}
