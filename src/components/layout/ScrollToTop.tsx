// Al cambiar de página vuelve arriba del todo

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // React Router no sube el scroll al cambiar de página (es una SPA): se hace a mano cada vez que cambia la ruta.
    // behavior "instant" evita que se vea un desplazamiento animado
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
