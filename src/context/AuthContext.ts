/* Contexto de sesión (solo el objeto y sus tipos). El proveedor está en AuthProvider.tsx
   y el acceso en hooks/useAuth.ts, igual que el contexto de idioma. */

import { createContext } from 'react'

/* Usuario tal como lo devuelve la API (nunca incluye la contraseña) */
export interface AuthUser {
  _id: string
  name: string
  email: string
  role: 'admin' | 'staff'
}

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  /** true mientras se comprueba el token guardado al abrir la web */
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
