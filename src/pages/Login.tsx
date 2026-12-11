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

      {/* Onda al final del banner morado: forma en morado (como el banner) sobre el fondo crema de la página.
          aria-hidden: es solo decoración */}
      <div className="auth-hero-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0,32L30,48C60,64,120,96,180,122.7C240,149,300,171,360,181.3C420,192,480,192,540,160C600,128,660,64,720,69.3C780,75,840,149,900,197.3C960,245,1020,267,1080,245.3C1140,224,1200,160,1260,128C1320,96,1380,96,1410,96L1440,96L1440,0L0,0Z"></path>
        </svg>
      </div>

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

      {/* Onda del color del fondo (crema) que enlaza con el rosa del footer.
          aria-hidden: es solo decoración. preserveAspectRatio="none" estira la forma a todo el ancho */}
      <div className="auth-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="#fdf6ee"
            d="M0,32L30,48C60,64,120,96,180,122.7C240,149,300,171,360,181.3C420,192,480,192,540,160C600,128,660,64,720,69.3C780,75,840,149,900,197.3C960,245,1020,267,1080,245.3C1140,224,1200,160,1260,128C1320,96,1380,96,1410,96L1440,96L1440,0L0,0Z"
          ></path>
        </svg>
      </div>
    </div>
  )
}
