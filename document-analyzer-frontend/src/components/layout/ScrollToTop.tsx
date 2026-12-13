
import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router'

export function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)

    let element =
      document.querySelector<HTMLElement>('.app-content') ??
      document.querySelector<HTMLElement>('main')

    while (element) {
      element.scrollTop = 0
      element.scrollLeft = 0

      element = element.parentElement
    }
  }, [pathname])

  return null
}
