import { useState } from 'react'
import { ACCOPT, COMPAT } from '../../data/content'
import { eur } from '../../data/format'
import { useStore } from '../../state/StoreContext'
import { useProducts } from '../../state/ProductsContext'
import { Demo, Tog } from '../ui/bits'
import ProductArt from '../ui/ProductArt'
import Media from './Media'
import { Section, useCartMsg } from './Shared'
import ProductLayout from './ProductLayout'

// Catégorie « Accessoires » : pas de 3D ni de configurateur, une illustration, une quantité,
// et un choix de taille seulement quand content.js (ACCOPT) en déclare un pour ce produit.
export default function Accessory({ product: P, onSelect }) {
  const { addItem } = useStore()
  const { products } = useProducts()
  const opt = ACCOPT[P.id]
  const [choice, setChoice] = useState(null)
  const [qty, setQty] = useState(1)
  const [cart, setCart] = useCartMsg([choice, qty])
  const need = opt && !choice
  const compat = (COMPAT[P.id] || []).map((id) => products.find((x) => x.id === id)).filter(Boolean)
  const buy = () => { addItem(`${P.name}${choice ? `, ${choice}` : ''}, ×${qty} (démo)`, P.price * qty); setCart('Ajouté au panier (simulation).') }

  return (
    <ProductLayout
      product={P}
      onSelect={onSelect}
      stage={<Media product={P} fallback={<div className="accart"><ProductArt p={P} /></div>} />}
      price={P.price * qty}
      old={0}
      options={
        <>
          {opt && (
            <>
              <h3>{opt.title}</h3>
              <div className="row">{opt.values.map((v) => <Tog key={v} on={choice === v} onClick={() => setChoice(v)}>{v}</Tog>)}</div>
              <details><summary>Guide des tailles</summary><p>{opt.guide}</p></details>
            </>
          )}
          <h3>Quantité</h3>
          <div className="row">{[1, 2, 3].map((n) => <Tog key={n} on={qty === n} onClick={() => setQty(n)}>{n}</Tog>)}</div>
        </>
      }
      cta={{ disabled: need, onClick: buy, msg: cart, label: need ? `Choisissez votre ${opt.title.toLowerCase()}` : `Ajouter au panier, ${eur(P.price * qty)}` }}
      bar={{ chosen: !need, label: `Choisir ma ${opt?.title.toLowerCase() || 'quantité'}` }}
      extraNav={compat.length ? [['s-compat', 'Compatible']] : []}
      extra={compat.length > 0 && (
        <Section id="s-compat">
          <h2>Compatible avec <Demo /></h2>
          <div className="grid">
            {compat.map((c) => (
              <div className="card" key={c.id}>
                <h3>{c.name}</h3><p>{eur(c.price)}</p>
                <button onClick={() => onSelect(c.id)}>Voir le produit</button>
              </div>
            ))}
          </div>
        </Section>
      )}
    />
  )
}
