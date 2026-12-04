import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../state/StoreContext'

export default function Overlays() {
  const { toast } = useStore()
  const prog = useRef()
  const [top, setTop] = useState(false)
  useEffect(() => {
    const on = () => {
      const h = document.documentElement, m = h.scrollHeight - innerHeight
      if (prog.current) prog.current.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`
      setTop(scrollY >= 700)
    }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <>
      <div id="prog" ref={prog} aria-hidden="true" />
      <div id="toast" role="status" hidden={!toast}>{toast}</div>
      <button id="top" aria-label="Revenir en haut" hidden={!top} onClick={() => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>↑</button>
    </>
  )
}
