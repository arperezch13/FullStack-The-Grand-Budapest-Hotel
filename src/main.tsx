/* Punto de entrada de la aplicación */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import '@styles/index.css'
import App from './App'
import { LanguageProvider } from '@context/LanguageProvider'
import { AuthProvider } from '@context/AuthProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        {/* AuthProvider va dentro del router y del idioma: la sesión está disponible en toda la web */}
        <AuthProvider>
          <App />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
