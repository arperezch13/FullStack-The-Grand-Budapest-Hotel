/* Ruta protegida: solo deja ver las rutas hijas si hay sesión iniciada.
   Sin sesión redirige a /login y recuerda a dónde quería ir el usuario (state.from). */

import { Navigate, Outlet, useLocation } from 'react-router-dom'

import PageLoader from '@components/layout/PageLoader'
import { useAuth } from '@hooks/useAuth'
import { useLanguage } from '@hooks/useLanguage'

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  // Mientras se valida el token guardado no se sabe aún si hay sesión: se espera para no redirigir por error
  if (loading) return <PageLoader message={t.auth.checking} />

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />

  return <Outlet />
}
