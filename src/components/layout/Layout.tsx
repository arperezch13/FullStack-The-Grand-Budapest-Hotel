/* Estructura común a todas las páginas: Header, Drawer (menú lateral), backdrop, contenido y footer */

import { Outlet } from 'react-router-dom'

import { useNavDrawer } from '@hooks/useNavDrawer'
import Header from './Header'
import Drawer from './Drawer'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'

export default function Layout() {
  // El estado abierto/cerrado del menú vive aquí porque lo comparten el Header (botón) y el Drawer (panel)
  const { open, toggle, close } = useNavDrawer()

  return (
    <>
      {/* Componente sin dibujo: solo sube el scroll al principio cada vez que cambia la ruta */}
      <ScrollToTop />
      <Header navOpen={open} onToggleNav={toggle} />
      <Drawer open={open} onClose={close} />

      {/* Overlay sombreado con blur: al pulsarlo se cierra el menú */}
      <div className="nav-backdrop" aria-hidden="true" onClick={close} />

      <main>
        {/* Outlet pinta aquí la página de la ruta actual; Header, Drawer y Footer se mantienen siempre */}
        <Outlet />
      </main>

      <Footer />
    </>
  )
}
