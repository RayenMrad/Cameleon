import { useCallback, useEffect, useRef, useState } from 'react'

// Animation « démontage -> changement -> remontage » du configurateur (même timing que la maquette).
export function useAssembly(initial) {
  const [cfg, setCfg] = useState(initial) // configuration appliquée au modèle 3D
  const [sel, setSel] = useState(initial) // sélection affichée dans l'UI (aria-pressed)
  const [exploded, setExploded] = useState(false)
  const [msg, setMsg] = useState('')
  const E = useRef(0)
  const target = useRef(0)
  const exRef = useRef(false)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])

  const choose = useCallback((k, i, label) => {
    setSel((s) => ({ ...s, [k]: i }))
    clear()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setCfg((c) => ({ ...c, [k]: i })); return }
    target.current = 1
    setMsg('Démontage…')
    later(() => { setCfg((c) => ({ ...c, [k]: i })); setMsg(label); if (!exRef.current) target.current = 0 }, 830)
    later(() => { if (!exRef.current) setMsg('Remontage…') }, 1130)
    later(() => setMsg(exRef.current ? 'Vue éclatée' : ''), 1650)
  }, [])

  const toggle = useCallback(() => {
    clear()
    const v = !exRef.current
    exRef.current = v
    setExploded(v)
    target.current = v ? 1 : 0
    setMsg(v ? 'Vue éclatée' : 'Remontage…')
    if (!v) later(() => setMsg(''), 800)
  }, [])

  return { cfg, sel, exploded, msg, choose, toggle, asm: { E, target } }
}
