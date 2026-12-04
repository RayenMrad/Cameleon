import { useCallback, useEffect, useState } from 'react'
import Promo from './components/layout/Promo'
import Header from './components/layout/Header'
import A11yPanel from './components/layout/A11yPanel'
import CartPanel from './components/layout/CartPanel'
import Footer from './components/layout/Footer'
import Overlays from './components/layout/Overlays'
import ProductPage from './components/product/ProductPage'
import { useStore } from './state/StoreContext'
import { useProducts } from './state/ProductsContext'
import { keyOf } from './data/categories'

const hashId = () => decodeURIComponent(location.hash.slice(1))

export default function App() {
  const { setCartOpen } = useStore()
  const { products, status, reload } = useProducts()
  const [id, setId] = useState(hashId)
  // produit demandé par l'URL (#id) ; s'il n'existe pas (ou pas d'URL), le premier du catalogue
  const product = products.find((p) => p.id === id) || products[0]

  // Changer de produit (liste, suggestions, couleur…) = changer l'URL (#id), la fiche se reconfigure
  const select = useCallback((next) => {
    history.pushState(null, '', '#' + next)
    setId(next)
    setCartOpen(false)
    scrollTo(0, 0)
  }, [setCartOpen])
  useEffect(() => {
    const on = () => setId(hashId())
    addEventListener('hashchange', on)
    addEventListener('popstate', on)
    return () => { removeEventListener('hashchange', on); removeEventListener('popstate', on) }
  }, [])

  // data-p pilote les variantes CSS de la maquette ; on coupe aussi la lecture audio en cours
  useEffect(() => {
    if (!product) return
    document.body.dataset.p = keyOf(product)
    document.title = `${product.short || product.name} · Caméléon Sport`
    window.speechSynthesis && speechSynthesis.cancel()
  }, [product])

  if (!product) {
    return (
      <main id="main" className="w" tabIndex={-1} style={{ paddingBlock: 48 }}>
        {status === 'error' ? (
          <div role="alert">
            <h1>Catalogue indisponible</h1>
            <p>Le serveur ne répond pas. Vérifiez que le backend tourne (<code>npm run dev</code> dans <code>server/</code>), puis réessayez.</p>
            <button className="cta" onClick={reload}>Réessayer</button>
          </div>
        ) : <p role="status">Chargement du catalogue…</p>}
      </main>
    )
  }

  return (
    <>
      <Overlays />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Aller au contenu</a>
      <Header productId={product.id} onSelect={select} />
      <A11yPanel product={product} />
      <CartPanel />
      <ProductPage product={product} onSelect={select} />
      <Footer />
    </>
  )
}
