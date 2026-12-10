/* Rutas de la web. Las páginas se cargan de forma diferida (React.lazy): el navegador solo descarga
   el código de una página cuando el usuario entra en ella, y mientras tanto <Suspense> muestra el
   fallback de carga. Así la primera carga es más rápida. */

import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Route, Routes } from 'react-router-dom'

import ProtectedRoute from '@components/auth/ProtectedRoute'
import Layout from '@components/layout/Layout'
import PageLoader from '@components/layout/PageLoader'

// import() dinámico: cada página queda en su propio archivo JS
const Home = lazy(() => import('@pages/Home'))
const Suites = lazy(() => import('@pages/Suites'))
const Mendls = lazy(() => import('@pages/Mendls'))
const Letter = lazy(() => import('@pages/Letter'))
const CheckIn = lazy(() => import('@pages/CheckIn'))
const BookNow = lazy(() => import('@pages/BookNow'))
const Login = lazy(() => import('@pages/Login'))
const Admin = lazy(() => import('@pages/Admin'))

// Envuelve una página perezosa en Suspense. Header y footer siguen visibles durante la carga
// porque el Suspense está dentro del Layout, solo alrededor de la página.
function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Lazy><Home /></Lazy>} />
        <Route path="suites" element={<Lazy><Suites /></Lazy>} />
        <Route path="mendls" element={<Lazy><Mendls /></Lazy>} />
        <Route path="letter" element={<Lazy><Letter /></Lazy>} />
        <Route path="check-in" element={<Lazy><CheckIn /></Lazy>} />
        <Route path="book-now" element={<Lazy><BookNow /></Lazy>} />
        <Route path="login" element={<Lazy><Login /></Lazy>} />

        {/* Rutas protegidas: sin sesión, ProtectedRoute redirige a /login */}
        <Route element={<ProtectedRoute />}>
          <Route path="admin" element={<Lazy><Admin /></Lazy>} />
        </Route>

        <Route path="*" element={<Lazy><Home /></Lazy>} />
      </Route>
    </Routes>
  )
}
