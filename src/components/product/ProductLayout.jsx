import { useEffect } from 'react'
import { ACC, FAQ, GLOSS, LIFE, MATCH, PITCH } from '../../data/content'
import { keyOf, labelOf, pick } from '../../data/categories'
import { catOf } from '../../data/categories'
import { eur, fr } from '../../data/format'
import { useStore } from '../../state/StoreContext'
import { Demo, Stars } from '../ui/bits'
import SmartDescription from './SmartDescription'
import { Accessories, Calculator, Cartel, Faq, Facts, Gloss, Keys, Life, Matcher, Reco, Reviews, ShipFav, WriteReview } from './Shared'
import BuyBar from '../layout/BuyBar'
import SubNav from '../layout/SubNav'

// Squelette unique de la fiche. Tout ce qui est commun (titre, prix, note, livraison, avis, FAQ…)
// est lu dans le produit et dans content.js ; ce qui dépend de la catégorie arrive en props
// depuis l'adaptateur de la catégorie (Socks, Bike, Accessory).
//   stage        visuel à gauche (3D, schéma, illustration)
//   options      commandes de configuration dans la zone d'achat
//   afterCta     élément facultatif sous le bouton d'achat
//   price/old    prix à afficher (déjà multiplié par la quantité) ; priceNote : ligne sous le prix
//   cta          { label, disabled, onClick, msg }
//   bar          { price, chosen, label } pour la barre d'achat fixe
//   extraNav     [[id, libellé]] des sections propres à la catégorie ; extra : leur contenu
//   freq/goal    état du « Est-ce fait pour moi ? » (géré par l'adaptateur)
export default function ProductLayout({ product: p, onSelect, stage, options, afterCta, price, old, priceNote, cta, bar, extraNav = [], extra, match }) {
  const { lvl } = useStore()
  const key = keyOf(p)
  const cat = catOf(p)
  const pitch = PITCH[key]
  const pct = old > price ? Math.round((1 - price / old) * 100) : 0

  // Sous-navigation : sections propres à la catégorie + sections communes présentes pour ce produit
  const nav = [
    ['main', 'Acheter'],
    ...extraNav,
    MATCH[key] && ['s-match', 'Pour moi ?'],
    ACC[key] && ['s-acc', 'Équipement'],
    LIFE[key] && ['s-life', 'Durabilité'],
    FAQ[key] && ['s-faq', 'Questions'],
    (cat === 'chaussettes' || cat === 'velo') && ['s-calc', 'Calculateur'],
    GLOSS[key] && ['s-gloss', 'Lexique'],
    ['s-write', 'Mon avis'],
  ].filter(Boolean)

  useEffect(() => { document.title = `${p.short || p.name} · Caméléon Sport` }, [p])

  return (
    <>
      <SubNav items={nav} resetKey={p.id} />
      <main id="main" className="w" tabIndex={-1}>
        <Cartel label={labelOf(p)} />
        <section className="two">
          <div className="stage">{stage}</div>
          <div className="buy">
            <span className="k">{pitch?.kicker || p.brand}</span>
            <h1>{pick(pitch?.heading, lvl) || p.short || p.name}</h1>
            <p className="stock">En stock · retrait en magasin possible (démo)</p>
            <SmartDescription product={p} fallback={pick(pitch?.intro, lvl) || p.name} />
            {p.rating != null && <p><Stars value={p.rating}>({p.reviews.toLocaleString('fr-FR')} avis)</Stars></p>}
            <p>
              <span className="price">{eur(price)}</span>
              {old > price && <> <s className="mut">{eur(old)}</s></>}
              {pct > 0 && <> <span className="off">−{pct} %</span></>}
              {priceNote}
            </p>
            <div className="pay"><span>Ou <b>3 × {eur(price / 3)}</b> sans frais <Demo /></span><span>Retrait estimé : <b>sous 2 h en magasin</b> <Demo /></span></div>

            {options}

            {pitch?.mini && <div className="minitrust">{pitch.mini.map(([b, l]) => <div key={l}><b>{b}</b>{l}</div>)}</div>}
            <button className="cta" id="buy" disabled={cta.disabled} onClick={cta.onClick}>{cta.label}</button>
            <p role="status">{cta.msg}</p>
            {afterCta}
            {pitch?.assure && <ul className="assure">{pitch.assure.map((x) => <li key={x}>{x}</li>)}</ul>}
            <ShipFav cat={cat} id={p.id} />
          </div>
        </section>
        <Keys p={key} />
        <Facts p={key} />

        {extra}

        {p.rating != null && <Reviews page={key} note={`${fr(p.rating)}/5 sur ${p.reviews} avis`} rating={p.rating} count={p.reviews} />}
        {match && <Matcher page={key} {...match} />}
        <Accessories page={key} />
        <Life page={key} />
        <Calculator page={key} />
        <Gloss page={key} />
        <WriteReview page={key} />
        <Faq page={key} />
        <Reco product={p} onSelect={onSelect} />
      </main>
      <BuyBar title={bar.title || p.short || p.name} price={bar.price ?? price} chosen={bar.chosen} label={bar.label} />
    </>
  )
}
