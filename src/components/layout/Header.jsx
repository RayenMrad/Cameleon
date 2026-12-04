import { useStore } from '../../state/StoreContext'
import { useProducts } from '../../state/ProductsContext'

export default function Header({ productId, onSelect }) {
  const { products } = useProducts()
  const types = [...new Set(products.map((p) => p.type))]
  const { lvl, setLvl, items, flags, toggleFlag, cartOpen, setCartOpen, a11yOpen, setA11yOpen } = useStore()
  return (
    <header>
      <div className="w">
        <b>Caméléon Sport</b>
        <label>Produit{' '}
          <select id="pick" value={productId} onChange={(e) => onSelect(e.target.value)}>
            {types.map((t) => (
              <optgroup key={t} label={t}>
                {products.filter((p) => p.type === t).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>Je suis <select id="lvl" value={lvl} onChange={(e) => setLvl(+e.target.value)}><option value="0">Débutant</option><option value="1">Régulier</option><option value="2">Expert</option></select></label>
        <button id="cb" aria-expanded={cartOpen} aria-controls="cart" onClick={() => { setCartOpen(!cartOpen); if (!cartOpen) scrollTo({ top: 0, behavior: 'smooth' }) }}>Panier ({items.length})</button>
        <button id="dk" aria-pressed={flags.dark} onClick={() => toggleFlag('dark')}>Mode sombre</button>
        <button id="ab" aria-expanded={a11yOpen} aria-controls="a11y" onClick={() => setA11yOpen(!a11yOpen)}>Accessibilité</button>
      </div>
    </header>
  )
}
