/* Efecto de scroll en la frase del hero, lalestras se iluminan una a una al bajar y la palabra destacada "glimmers" brilla al pasar */

import { useEffect } from 'react'
import type { RefObject } from 'react'

// El efecto avanza en 12 "pasos" en lugar de reaccionar a cada píxel de scroll:
// así se tocan menos veces las clases CSS y la animación va más fluida.
const STEPS = 12

export function useHeroScroll(
  sectionRef: RefObject<HTMLElement | null>,
  titleRef: RefObject<HTMLElement | null>,
  contentKey: string,
) {
  useEffect(() => {
    const section = sectionRef.current
    const title = titleRef.current
    if (!section || !title) return

    const letters = Array.from(title.querySelectorAll<HTMLElement>('.hero-letter'))
    const glimmers = title.querySelector<HTMLElement>('.glimmers-word')

    // Estado limpio (por si el efecto se vuelve a ejecutar)
    letters.forEach((letter) => letter.classList.remove('is-active'))
    glimmers?.classList.remove('is-highlighted')

    // Medidas guardadas en variables: leer offsetTop/offsetHeight obliga al navegador a recalcular el diseño,
    // así que solo se leen al montar y al cambiar el tamaño de la ventana, no en cada scroll.
    let heroStart = section.offsetTop
    let heroScrollRange = 1
    let activeLetters = 0
    let highlighted = false
    let lastStep = -1
    let frameId: number | null = null

    const updateMetrics = () => {
      heroStart = section.offsetTop
      heroScrollRange = Math.max(section.offsetHeight * 0.18, window.innerHeight * 0.35, 1)
    }

    const update = () => {
      frameId = null
      // progress: 0 = aún no se llegó al hero, 1 = ya se recorrió todo el tramo (se limita a ese rango)
      const progress = Math.min(Math.max((window.scrollY - heroStart) / heroScrollRange, 0), 1)
      const step = Math.round(progress * STEPS)

      // Solo se tocan las letras cuando cambia de paso, no en cada fotograma
      if (step !== lastStep) {
        const next = Math.ceil((step / STEPS) * letters.length)

        if (next > activeLetters) {
          for (let i = activeLetters; i < next; i += 1) letters[i]?.classList.add('is-active')
        } else if (next < activeLetters) {
          for (let i = next; i < activeLetters; i += 1) letters[i]?.classList.remove('is-active')
        }

        activeLetters = next
        lastStep = step
      }

      // La palabra "glimmers" empieza a brillar casi al principio del scroll (8 %)
      const shouldHighlight = progress >= 0.08
      if (glimmers && shouldHighlight !== highlighted) {
        glimmers.classList.toggle('is-highlighted', shouldHighlight)
        highlighted = shouldHighlight
      }
    }

    // requestAnimationFrame: el evento scroll se dispara muchas veces por fotograma;
    // aquí se agrupa todo para actualizar como máximo una vez por fotograma
    const schedule = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(update)
    }

    const onResize = () => {
      updateMetrics()
      schedule()
    }

    // passive: true avisa al navegador de que no se bloqueará el scroll con preventDefault(), así no se ralentiza
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', onResize)
    updateMetrics()
    schedule()

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', onResize)
      if (frameId !== null) window.cancelAnimationFrame(frameId)
    }
  // contentKey cambia con el idioma: las letras se regeneran con el texto nuevo y hay que volver a buscarlas
  }, [sectionRef, titleRef, contentKey])
}
