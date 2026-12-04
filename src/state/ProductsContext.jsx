import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getProducts } from '../api'

const Ctx = createContext({ products: [], status: 'loading', reload: () => {} })
export const useProducts = () => useContext(Ctx)

// Charge le catalogue une fois depuis le backend ; tout le front le lit ici (liste, suggestions, variantes de couleur).
export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [n, setN] = useState(0)

  useEffect(() => {
    const ctl = new AbortController()
    setStatus('loading')
    getProducts(ctl.signal)
      .then((l) => { setProducts(l); setStatus(l.length ? 'ready' : 'error') })
      .catch((e) => { if (e?.name !== 'AbortError') setStatus('error') })
    return () => ctl.abort()
  }, [n])

  const reload = useCallback(() => setN((x) => x + 1), [])
  const value = useMemo(() => ({ products, status, reload }), [products, status, reload])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
