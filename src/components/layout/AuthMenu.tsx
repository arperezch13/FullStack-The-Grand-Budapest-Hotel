/* Opciones de sesión del menú. Se usa en dos sitios con la misma lógica:
   - variant="header": cabecera (solo en pantallas anchas)
   - variant="drawer": menú lateral (móvil y escritorio)
   Sin sesión: "Iniciar sesión / Staff login". Con sesión: "Hola, <nombre>", "Panel" y "Cerrar sesión". */

import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '@hooks/useAuth'
import { useLanguage } from '@hooks/useLanguage'

interface AuthMenuProps {
  variant: 'header' | 'drawer'
  /** Se llama tras pulsar una opción (el menú lateral lo usa para cerrarse) */
  onNavigate?: () => void
}

export default function AuthMenu({ variant, onNavigate }: AuthMenuProps) {
  const { t } = useLanguage()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { menu } = t.auth

  // Indica que el usuario pulsó "Cerrar sesión" y la sesión se cerrará al llegar a la portada
  const pendingLogout = useRef(false)

  // Cerrar sesión desde /admin: si se cerrara la sesión antes de salir de la página, ProtectedRoute
  // vería que ya no hay sesión y redirigiría a /login antes que a la portada. Por eso primero se
  // navega a "/" y la sesión se cierra aquí, cuando la portada ya está en pantalla.
  useEffect(() => {
    if (pendingLogout.current && pathname === '/') {
      pendingLogout.current = false
      logout()
    }
  }, [pathname, logout])

  const handleLogout = () => {
    onNavigate?.()
    if (pathname === '/') {
      logout() // ya está en la portada: no hay que navegar
    } else {
      pendingLogout.current = true
      navigate('/')
    }
  }

  // En el nombre solo se muestra la primera palabra para que quepa en la cabecera
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <div className={`auth-menu auth-menu--${variant}`}>
      {user ? (
        <>
          <span className="auth-menu__hello">{menu.greeting.replace('{name}', firstName)}</span>
          {/* El enlace al panel se oculta si ya se está en él: llevaría al mismo sitio */}
          {pathname !== '/admin' && (
            <Link className="auth-menu__link" to="/admin" onClick={onNavigate}>
              <i className="ri-dashboard-line" aria-hidden="true"></i> {menu.panel}
            </Link>
          )}
          <button className="auth-menu__link" type="button" onClick={handleLogout}>
            <i className="ri-logout-box-r-line" aria-hidden="true"></i> {menu.logout}
          </button>
        </>
      ) : (
        <Link className="auth-menu__link" to="/login" onClick={onNavigate}>
          <i className="ri-user-line" aria-hidden="true"></i> {menu.login}
        </Link>
      )}
    </div>
  )
}
