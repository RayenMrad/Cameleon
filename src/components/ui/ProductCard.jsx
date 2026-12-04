import { eur, hex } from '../../data/format'
import ProductArt from './ProductArt'
import Photo from './Photo'
import { Demo, Stars } from './bits'

export default function ProductCard({ p, onSelect }) {
  const pct = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0
  const badge = pct > 0 ? <span className="badge sale">−{pct} %</span> : p.page === 'chaussettes' ? <span className="badge">Meilleure vente</span> : p.demo ? <span className="badge demo2">Démo</span> : null
  return (
    <article className="prod">
      <div className="pic">
        <Photo src={p.image} w={480} fallback={<ProductArt p={p} />} />
        {badge}
      </div>
      <h3>
        <span className="swatch" style={{ background: hex(p.color) }} aria-hidden="true" />
        {p.name}
      </h3>
      <p>{p.demo ? <Demo /> : <Stars value={p.rating}>({p.reviews})</Stars>}</p>
      <p className="tag">{eur(p.price)}</p>
      <button onClick={() => onSelect(p.id)}>Voir le produit</button>
    </article>
  )
}
