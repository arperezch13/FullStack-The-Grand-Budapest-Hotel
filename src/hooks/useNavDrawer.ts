/* Lógica del menú lateral (drawer) */

import { useCallback, useEffect, useRef, useState } from 'react'

// Elementos a los que se puede llegar con el teclado (Tab) dentro del menú
const FOCUSABLE = 'a[href], button:not([disabled])'

export function useNavDrawer() {
  const [open, setOpenState] = useState(false)
  // useRef (y no useState) porque este dato no debe provocar un nuevo renderizado al cambiar
  const restoreFocus = useRef(false)

  // Al abrir el drawer, se guarda si el foco estaba dentro del drawer para restaurarlo al cerrarlo
  const setOpen = useCallback((next: boolean) => {
    if (!next) {
      const drawer = document.getElementById('drawerPanel')
      restoreFocus.current = !!drawer?.contains(document.activeElement)
    }
    setOpenState(next)
  }, [])

  const toggle = useCallback(() => setOpenState((prev) => !prev), [])
  const close = useCallback(() => setOpen(false), [setOpen])

  // Clase en body y foco en el botón de cerrar o en el toggle al abrir/cerrar
  useEffect(() => {
    // La clase en <body> permite al CSS animar el menú y bloquear el scroll de la página de fondo
    document.body.classList.toggle('nav-open', open)

    if (open) {
      document.querySelector<HTMLElement>('.drawer-close-btn')?.focus({ preventScroll: true })
    } else if (restoreFocus.current) {
      document.querySelector<HTMLElement>('.nav-toggle')?.focus({ preventScroll: true })
      restoreFocus.current = false
    }

    return () => document.body.classList.remove('nav-open')
  }, [open])

  // Cerrar con Escape y mantener el foco dentro del drawer
  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }

      // Trampa de foco (accesibilidad): con Tab/Shift+Tab el foco da la vuelta dentro del menú
      // en lugar de escaparse a la página que queda detrás
      if (event.key === 'Tab') {
        const drawer = document.getElementById('drawerPanel')
        if (!drawer) return
        const items = Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE))
        if (!items.length) return

        const first = items[0]
        const last = items[items.length - 1]

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, setOpen])

  return { open, toggle, close }
}
