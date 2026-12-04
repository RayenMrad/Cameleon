import { useEffect, useState } from 'react'

// Section courante : la dernière dont le haut est passé sous 160 px.
export function useScrollSpy(deps = []) {
  const [cur, setCur] = useState('main')
  useEffect(() => {
    const on = () => {
      let c = 'main'
      document.querySelectorAll('#main section[id]').forEach((x) => {
        if (x.offsetParent && x.getBoundingClientRect().top < 160) c = x.id
      })
      setCur(c)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return cur
}

export function goSection(id, flags, setFlag) {
  if (id !== 'main' && flags.calm) setFlag('calm', false)
  const t = document.getElementById(id)
  if (!t) return
  t.style.scrollMarginTop = '70px'
  t.setAttribute('tabindex', '-1')
  t.focus({ preventScroll: true })
  t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
