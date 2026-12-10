/* Pantalla de carga que se muestra mientras se descarga el código de una página (React.lazy + Suspense) */

import { useLanguage } from '@hooks/useLanguage'

export default function PageLoader({ message }: { message?: string }) {
  const { t } = useLanguage()
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="page-loader__key" aria-hidden="true"></span>
      <p className="page-loader__text">{message ?? t.auth.loading}</p>
    </div>
  )
}
