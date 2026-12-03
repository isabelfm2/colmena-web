import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// En GitHub Pages el sitio vive en https://isabelfm2.github.io/colmena-web/, así que el
// build sale con esa base. Al desarrollar (npm run dev) la base es '/', como siempre.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/colmena-web/' : '/',
  plugins: [react()],
}))
