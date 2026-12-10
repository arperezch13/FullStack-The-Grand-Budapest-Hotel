/* Página de inicio de sesión del personal (/login) */

import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '@hooks/useAuth'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import { useLanguage } from '@hooks/useLanguage'
import { ApiError } from '@utils/api'
import '@styles/login.css'

export default function Login() {
  const { t } = useLanguage()
  const { login, isAuthenticated, loading } = useAuth()
  const location = useLocation()
  const text = t.auth.login

  // Estado controlado: React guarda lo que se escribe en cada campo (value + onChange)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useDocumentTitle(text.pageTitle)

  // Si el usuario venía de una ruta protegida (ProtectedRoute guarda "from"), vuelve allí; si no, al panel
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/admin'

  // Con sesión activa no tiene sentido ver el login: redirige. Al iniciar sesión con éxito
  // isAuthenticated pasa a true y esta misma línea hace la redirección.
  if (!loading && isAuthenticated) return <Navigate to={from} replace />

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // evita que el navegador recargue la página
    if (!email.trim() || !password) {
      setError(text.errorRequired)
      return
    }

    setSubmitting(true) // desactiva el botón para evitar envíos dobles
    setError('')
    try {
      await login(email.trim(), password)
    } catch (caught) {
      // Se traduce el código de estado a un mensaje en el idioma activo
      const status = caught instanceof ApiError ? caught.status : -1
      if (status === 401) setError(text.errorCredentials)
      else if (status === 400) setError(text.errorRequired)
      else if (status === 0) setError(text.errorNetwork)
      else setError(text.errorServer)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <p className="auth-eyebrow">{text.eyebrow}</p>
        <h1 className="auth-title">{text.title}</h1>
        <p className="auth-lead">{text.lead}</p>
      </section>

      <section className="auth-body">
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-label" htmlFor="loginEmail">
              {text.email}
            </label>
            <input
              className="auth-input"
              id="loginEmail"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="gustave@grandbudapest.com"
              value={email}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
              aria-invalid={Boolean(error)}
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="loginPassword">
              {text.password}
            </label>
            <input
              className="auth-input"
              id="loginPassword"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)}
              aria-invalid={Boolean(error)}
            />
          </div>

          {/* role="alert": los lectores de pantalla anuncian el error en cuanto aparece */}
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-btn" type="submit" disabled={submitting}>
            {submitting ? text.submitting : text.submit}
          </button>
        </form>
      </section>
    </div>
  )
}
