import { useEffect, useState } from 'react'
import { ACC, DIST, FACTS, FAQ, GLOSS, KEYS, LIFE, MATCH, REV, SHIP } from '../../data/content'
import { eur } from '../../data/format'
import { useStore } from '../../state/StoreContext'
import { useProducts } from '../../state/ProductsContext'
import { Demo, Stars, Tog } from '../ui/bits'
import ProductCard from '../ui/ProductCard'
import { catOf } from '../../data/categories'

export const Cartel = ({ label }) => (
  <div className="cartel"><span>Musée des réussites de l'Humanité · visite depuis 2046 (fiction)</span><span>Accueil / {label}</span></div>
)

export const Keys = ({ p }) => !KEYS[p] ? null : (
  <div className="keys" aria-label="Points clés">
    {KEYS[p].map((k) => <div key={k[1]}><i aria-hidden="true">{k[0]}</i><div><b>{k[1]}</b><span>{k[2]}</span></div></div>)}
  </div>
)

export const Facts = ({ p }) => !FACTS[p] ? null : (
  <div className="facts">{FACTS[p].map((f) => <div key={f[1]}><b>{f[0]}</b><span className="mut">{f[1]}</span></div>)}</div>
)

export function Section({ id, extra = true, className = '', children }) {
  return <section id={id} className={`${extra ? 'extra' : ''} ${className}`.trim()}>{children}</section>
}

export function Matcher({ page, freq, goal, setFreq, setGoal }) {
  const m = MATCH[page]
  if (!m) return null
  let out = 'Répondez aux deux questions pour obtenir un avis.'
  if (freq != null && goal != null) {
    const sc = goal === 2 ? 35 : goal === 1 ? (freq === 2 && m.heavy ? 70 : 82) : 92
    out = <><b className="price">{sc} %</b> <Demo /><br />{m.t[goal]}</>
  }
  return (
    <Section id="s-match">
      <span className="k">Conseil personnalisé</span>
      <h2>Est-ce fait pour moi ?</h2>
      <div className="two">
        <div>
          <h3>Fréquence</h3>
          <div className="row">{m.F.map((x, i) => <Tog key={x} on={freq === i} onClick={() => setFreq(i)}>{x}</Tog>)}</div>
          <h3>Objectif</h3>
          <div className="row">{m.G.map((x, i) => <Tog key={x} on={goal === i} onClick={() => setGoal(i)}>{x}</Tog>)}</div>
        </div>
        <div className="card" aria-live="polite">{out}</div>
      </div>
    </Section>
  )
}

export function Accessories({ page }) {
  const { addItem } = useStore()
  const [done, setDone] = useState([])
  if (!ACC[page]) return null
  return (
    <Section id="s-acc">
      <h2>Compléter l'équipement <Demo /></h2>
      <div className="grid">
        {ACC[page].map(([n, pr]) => (
          <div className="card" key={n}>
            <h3>{n}</h3><p>{eur(pr)}</p>
            <button onClick={() => { addItem(n + ' (démo)', pr); setDone((d) => [...d, n]) }}>{done.includes(n) ? 'Ajouté' : 'Ajouter'}</button>
          </div>
        ))}
      </div>
    </Section>
  )
}

export const Life = ({ page }) => !LIFE[page] ? null : (
  <Section id="s-life">
    <span className="k">Passeport de la pièce</span>
    <h2>Sa vie, de 2026 à après</h2>
    <ol className="life">{LIFE[page].map((x) => <li key={x[0]}><h3>{x[0]}</h3>{x[1]}</li>)}</ol>
  </Section>
)

export const Faq = ({ page }) => !FAQ[page] ? null : (
  <Section id="s-faq">
    <h2>Questions fréquentes</h2>
    {FAQ[page].map((q) => <details key={q[0]}><summary>{q[0]}</summary><p>{q[1]}</p></details>)}
  </Section>
)

export function Gloss({ page }) {
  const { lvl } = useStore()
  if (!GLOSS[page]) return null
  return (
    <Section id="s-gloss">
      <h2>Les mots expliqués</h2>
      {GLOSS[page].map((x) => <details key={x[0]} open={lvl === 0}><summary>{x[0]}</summary><p>{x[1]}</p></details>)}
    </Section>
  )
}

export function Calculator({ page }) {
  const [foot, setFoot] = useState(25)
  const [km, setKm] = useState(40)
  if (page !== 'chaussettes' && page !== 'velo') return null
  if (page === 'chaussettes') {
    const eu = Math.round((foot + 1.5) * 1.5)
    const sz = eu >= 35 && eu <= 38 ? '35/38' : eu >= 39 && eu <= 42 ? '39/42' : eu >= 43 && eu <= 46 ? '43/46' : null
    return (
      <Section id="s-calc" className="calc">
        <span className="k">Assistant pointure</span><h2>Mesurez votre pied</h2>
        <div className="two">
          <div><label htmlFor="foot">Longueur du pied en cm</label><input id="foot" type="number" min="20" max="32" step="0.5" value={foot} onChange={(e) => parseFloat(e.target.value) && setFoot(parseFloat(e.target.value))} /></div>
          <div className="card" aria-live="polite">{sz ? <><span className="big">{sz}</span><p>Pointure estimée : {eu}. Estimation indicative.</p></> : 'Mesure hors des tailles 35 à 46.'}</div>
        </div>
      </Section>
    )
  }
  const y = km * 46
  return (
    <Section id="s-calc" className="calc">
      <span className="k">Impact au quotidien</span><h2>Et si vous remplaciez la voiture ?</h2>
      <div className="two">
        <div><label htmlFor="km">Kilomètres à vélo par semaine : <b>{km}</b></label><input id="km" type="range" min="0" max="200" step="5" value={km} onChange={(e) => setKm(+e.target.value)} /></div>
        <div className="card" aria-live="polite"><span className="big">{Math.round(y * 0.2)} kg CO2e</span> <Demo /><p>évités par an pour {y} km, avec 46 semaines et 0,2 kg par km en voiture (hypothèses de démonstration, fabrication du vélo non comptée).</p></div>
      </div>
    </Section>
  )
}

export function WriteReview({ page }) {
  const [mine, setMine] = useState([])
  const [note, setNote] = useState(5)
  const [txt, setTxt] = useState('')
  return (
    <Section id="s-write" className="calc">
      <h2>Donner mon avis</h2>
      <p className="mut">Votre avis reste sur cette page et disparaît à son rechargement.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (txt.trim()) { setMine([[note, txt.trim()], ...mine]); setTxt('') } }}>
        <div className="row"><label>Note <select value={note} onChange={(e) => setNote(+e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label></div>
        <label htmlFor="rt">Mon commentaire</label>
        <textarea id="rt" rows="3" maxLength="300" required value={txt} onChange={(e) => setTxt(e.target.value)} />
        <div className="row"><button className="cta">Ajouter mon avis</button></div>
      </form>
      <div className="grid" aria-live="polite" data-page={page}>
        {mine.map((r, i) => <article className="card" key={i}><b>{r[0]}/5</b><p>{r[1]}</p><span className="k">Mon avis (local)</span></article>)}
      </div>
    </Section>
  )
}

export function Reviews({ page, note, rating, count }) {
  const { lvl } = useStore()
  if (!REV[page]) return null
  const list = [...REV[page]].sort((a, b) => Math.abs(a[0] - lvl) - Math.abs(b[0] - lvl))
  return (
    <Section>
      <h2>Avis triés pour vous</h2>
      <div className="rsum">
        <div>
          <div className="score">{String(rating).replace('.', ',')}</div>
          <Stars value={rating} />
          <p className="mut" style={{ margin: '6px 0 0', fontSize: '.82rem' }}>{count.toLocaleString('fr-FR')} avis</p>
        </div>
        <div className="bars">
          {DIST[page].map((x, i) => <div className="bar" key={i}>{5 - i} ★<span><i style={{ width: `${x}%` }} /></span>{x} %</div>)}
          <p className="mut" style={{ margin: '4px 0 0', fontSize: '.75rem' }}>Répartition par étoiles : exemple <Demo /></p>
        </div>
      </div>
      <p>Note du fichier produit : <b>{note}</b>. Les textes ci-dessous sont des exemples <Demo />, classés selon le niveau choisi.</p>
      <div className="grid">
        {list.map((r, i) => <article className="card" key={i}><b>{r[1]}/5</b> <Demo /><p>{r[2]}</p><span className="k">Profil {['débutant', 'régulier', 'expert'][r[0]]}</span></article>)}
      </div>
    </Section>
  )
}

export function Reco({ product, onSelect }) {
  const { products } = useProducts()
  // d'abord les autres catégories, puis les produits de la même (hors lui-même et hors ses variantes de couleur)
  const cat = catOf(product)
  const list = products
    .filter((x) => x.id !== product.id && !(product.supermodelId && x.supermodelId === product.supermodelId))
    .sort((a, b) => (catOf(a) === cat) - (catOf(b) === cat))
  const scroll = (d) => document.querySelector('.rail')?.scrollBy({ left: d * 276, behavior: 'smooth' })
  return (
    <section className="reco">
      <div className="head">
        <h2>Vous aimerez aussi</h2>
        <div className="nav"><button aria-label="Produits précédents" onClick={() => scroll(-1)}>←</button><button aria-label="Produits suivants" onClick={() => scroll(1)}>→</button></div>
      </div>
      <div className="rail" tabIndex={0} aria-label="Suggestions" onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); scroll(e.key === 'ArrowRight' ? 1 : -1) } }}>
        {list.map((x) => <ProductCard key={x.id} p={x} onSelect={onSelect} />)}
      </div>
    </section>
  )
}

// Bloc d'achat commun : livraison, favoris
export function ShipFav({ cat, id }) {
  const { fav, toggleFav } = useStore()
  const on = fav.includes(id)
  return (
    <>
      <div className="ship">{SHIP[cat].map(([t, v]) => <div key={t}><b>{t}</b><span>{v}</span></div>)}</div>
      <button id="fav" aria-pressed={on} style={{ marginTop: 12, width: '100%' }} onClick={() => toggleFav(id)}>{on ? '♥ Dans mes favoris' : '♡ Ajouter aux favoris'}</button>
    </>
  )
}

export function useCartMsg(deps) {
  const [msg, setMsg] = useState('')
  useEffect(() => setMsg(''), deps) // eslint-disable-line react-hooks/exhaustive-deps
  return [msg, setMsg]
}
