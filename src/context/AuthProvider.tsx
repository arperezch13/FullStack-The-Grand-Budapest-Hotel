/* Guarda la sesión del personal para toda la web: token JWT y datos del usuario.
   El token se guarda en localStorage para que la sesión sobreviva al recargar la página. */

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { apiFetch, ApiError } from '@utils/api'
import { AuthContext } from './AuthContext'
import type { AuthUser } from './AuthContext'

const TOKEN_KEY = 'gbh-token'

/* localStorage puede no estar disponible (modo privado, bloqueado…): se protege con try/catch */
function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function writeToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* sin localStorage: la sesión durará solo hasta recargar */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readToken)
  const [user, setUser] = useState<AuthUser | null>(null)
  // Si hay un token guardado, hay que validarlo antes de saber si la sesión sigue activa
  const [loading, setLoading] = useState<boolean>(() => readToken() !== null)

  // Al cargar la web: si hay token guardado, se pregunta a /api/auth/me quién es.
  // Así se detecta un token caducado o de un usuario borrado.
  useEffect(() => {
    const saved = readToken()
    if (!saved) return

    let cancelled = false
    apiFetch<{ user: AuthUser }>('/api/auth/me', { token: saved })
      .then((data) => {
        if (!cancelled) setUser(data.user)
      })
      .catch((error: unknown) => {
        // 401 = token inválido o caducado → se descarta. Otros fallos (p. ej. sin red) no cierran la sesión guardada
        if (error instanceof ApiError && error.status === 401) {
          writeToken(null)
          if (!cancelled) setToken(null)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    // "cancelled" evita actualizar el estado si el componente se desmonta a mitad de la petición
    return () => {
      cancelled = true
    }
  }, [])

  // Inicia sesión: si las credenciales fallan, apiFetch lanza un ApiError que muestra la página de login
  const login = useCallback(async (email: string, password: string) => {
    const data = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    writeToken(data.token)
    setToken(data.token)
    setUser(data.user)
  }, [])

  const logout = useCallback(() => {
    writeToken(null)
    setToken(null)
    setUser(null)
  }, [])

  // useMemo evita que todos los consumidores se vuelvan a renderizar si no cambia nada
  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: user !== null, login, logout }),
    [user, token, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
