import { useEffect, useState } from 'react'
import { useStore } from '../../state/StoreContext'
import { describeProduct } from '../../api'

// Description générée par LLM via le backend (POST /api/describe, le backend retrouve le produit par son id).
// Si l'API n'est pas configurée (pas de clé, hors ligne), on garde le texte statique de la fiche.
const cache = new Map()

export default function SmartDescription({ product, fallback }) {
  const { lvl } = useStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const ctl = new AbortController()
    const ck = `${product.id}:${lvl}`
    if (cache.has(ck)) { setData(cache.get(ck)); return }
    setData(null) // ne pas garder le texte du produit précédent pendant le chargement
    setLoading(true)
    describeProduct(product.id, lvl, ctl.signal)
      .then((d) => { cache.set(ck, d); setData(d); setLoading(false) })
      .catch((e) => { if (e?.name !== 'AbortError') { setData(null); setLoading(false) } })
    return () => ctl.abort()
  }, [lvl, product.id])

  return (
    <div aria-live="polite">
      <p>{data?.summary || fallback}</p>
      {data?.tips?.length > 0 && <ul className="assure">{data.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
      {data && <span className="demo">généré par IA</span>}
      {loading && !data && <span className="mut" style={{ fontSize: '.8rem' }}>Adaptation à votre niveau…</span>}
    </div>
  )
}
