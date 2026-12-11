/* Aparición al hacer scroll */

import { useEffect } from 'react'
import type { RefObject } from 'react'


// threshold 0.12: el elemento aparece cuando se ve un 12 %; rootMargin negativo abajo hace que espere
// a estar un poco dentro de la pantalla en vez de aparecer justo en el borde
const DEFAULT_OPTIONS: IntersectionObserverInit = { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }

export function useReveal(
  containerRef: RefObject<HTMLElement | null>,
  refreshKey: unknown = null,
  options: IntersectionObserverInit = DEFAULT_OPTIONS,
) {
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const items = container.querySelectorAll<HTMLElement>('.reveal')
    if (!items.length) return

    // "is-ready" activa en el CSS el estado inicial oculto. Se añade desde JS para que, si JS falla,
    // el contenido se vea igualmente (mejora progresiva)
    container.classList.add('is-ready')

    // Navegadores antiguos: se muestra todo directamente
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            // Una vez visible se deja de observar: la animación ocurre solo la primera vez
            observer.unobserve(entry.target)
          }
        })
      },
      options,
    )

    items.forEach((item) => observer.observe(item))
    // Al salir de la página o repetir el efecto se libera el observador para no dejar fugas de memoria
    return () => observer.disconnect()
  }, [containerRef, refreshKey, options])
}
