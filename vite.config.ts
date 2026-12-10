import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Convierte una ruta relativa a src/ en una ruta absoluta del sistema
const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Alias para importar con rutas absolutas (import X from '@components/...') en vez de '../../components/...'.
    // Deben coincidir con "paths" de tsconfig.app.json para que TypeScript también los entienda.
    alias: {
      '@components': src('components'),
      '@pages': src('pages'),
      '@hooks': src('hooks'),
      '@context': src('context'),
      '@languages': src('languages'),
      '@data': src('data'),
      '@styles': src('styles'),
      '@utils': src('utils'),
      '@config': src('config.ts'),
    },
  },
})
