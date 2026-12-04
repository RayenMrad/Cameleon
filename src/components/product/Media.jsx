import { useEffect, useState } from 'react'
import { getProduct } from '../../api'
import Photo from '../ui/Photo'

const cache = new Map()

// Zone média de la fiche : vraies photos Decathlon (galerie) + onglet « Vue 3D » quand la catégorie en a une.
// La liste du catalogue ne porte que la 1re photo ; la galerie complète est lue dans /api/products/:id.
export default function Media({ product: p, three, fallback }) {
  const [imgs, setImgs] = useState(() => cache.get(p.id) || (p.image ? [p.image] : []))
  const [i, setI] = useState(0)
  const [tab, setTab] = useState('photo')

  useEffect(() => {
    setI(0)
    if (cache.has(p.id)) { setImgs(cache.get(p.id)); return }
    setImgs(p.image ? [p.image] : [])
    if (p.demo) return
    const ctl = new AbortController()
    getProduct(p.id, ctl.signal)
      .then((d) => { const l = d.images?.length ? d.images : p.image ? [p.image] : []; cache.set(p.id, l); setImgs(l) })
      .catch(() => {})
    return () => ctl.abort()
  }, [p.id, p.image, p.demo])

  const n = imgs.length
  const go = (d) => setI((x) => (x + d + n) % n)
  const key = (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } else if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } }
  const showPhoto = tab === 'photo' || !three

  return (
    <div className="media">
      {three && (
        <div className="media-tabs" role="tablist" aria-label="Type de visuel">
          <button role="tab" aria-selected={tab === 'photo'} onClick={() => setTab('photo')}>Photos</button>
          <button role="tab" aria-selected={tab === '3d'} onClick={() => setTab('3d')}>Vue 3D</button>
        </div>
      )}
      {showPhoto ? (
        n > 0 ? (
          <>
            <div className="gal-main" tabIndex={0} onKeyDown={key} role="group" aria-roledescription="galerie" aria-label={`Photos du produit, ${i + 1} sur ${n}`}>
              <Photo key={imgs[i]} src={imgs[i]} w={900} alt={`${p.name}, photo ${i + 1} sur ${n}`} priority fallback={fallback} />
              {n > 1 && (
                <>
                  <button className="gal-nav prev" aria-label="Photo précédente" onClick={() => go(-1)}>‹</button>
                  <button className="gal-nav next" aria-label="Photo suivante" onClick={() => go(1)}>›</button>
                  <span className="gal-count" aria-hidden="true">{i + 1} / {n}</span>
                </>
              )}
            </div>
            {n > 1 && (
              <div className="gal-thumbs">
                {imgs.map((u, k) => (
                  <button key={u} aria-label={`Voir la photo ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}>
                    <Photo src={u} w={160} />
                  </button>
                ))}
              </div>
            )}
          </>
        ) : fallback
      ) : three}
    </div>
  )
}
