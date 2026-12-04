import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const FLAGS = ['calm', 'contrast', 'spaced', 'dark']

export function StoreProvider({ children }) {
  const [lvl, setLvl] = useState(1) // 0 débutant, 1 régulier, 2 expert
  const [items, setItems] = useState([]) // [[libellé, prix]]
  const [fav, setFav] = useState([])
  const [flags, setFlags] = useState({ calm: false, contrast: false, spaced: false, dark: false })
  const [big, setBig] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  const [mode, setMode] = useState('Retrait en magasin')
  const [order, setOrder] = useState(null) // { n, total, mode }
  const [toast, setToast] = useState('')
  const toastTimer = useRef()

  useEffect(() => {
    FLAGS.forEach((f) => document.body.classList.toggle(f, flags[f]))
  }, [flags])
  useEffect(() => {
    document.documentElement.style.fontSize = big ? '125%' : ''
  }, [big])

  const toggleFlag = useCallback((f) => setFlags((s) => ({ ...s, [f]: !s[f] })), [])
  const setFlag = useCallback((f, v) => setFlags((s) => ({ ...s, [f]: v })), [])

  const addItem = useCallback((label, price) => {
    setOrder(null)
    setItems((l) => [...l, [label, price]])
  }, [])
  const prevCount = useRef(0)
  useEffect(() => {
    if (items.length > prevCount.current) {
      clearTimeout(toastTimer.current)
      setToast(`Ajouté au panier · Panier (${items.length})`)
      toastTimer.current = setTimeout(() => setToast(''), 2600)
    }
    prevCount.current = items.length
  }, [items])
  const removeItem = useCallback((i) => setItems((l) => l.filter((_, k) => k !== i)), [])
  const validate = useCallback(() => {
    setOrder({ n: items.length, total: items.reduce((a, x) => a + x[1], 0), mode })
    setItems([])
  }, [items, mode])
  const toggleFav = useCallback((p) => setFav((l) => (l.includes(p) ? l.filter((x) => x !== p) : [...l, p])), [])

  const value = useMemo(
    () => ({ lvl, setLvl, items, addItem, removeItem, validate, order, fav, toggleFav, flags, toggleFlag, setFlag, big, setBig, cartOpen, setCartOpen, a11yOpen, setA11yOpen, mode, setMode, toast }),
    [lvl, items, addItem, removeItem, validate, order, fav, toggleFav, flags, toggleFlag, setFlag, big, cartOpen, a11yOpen, mode, toast],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
