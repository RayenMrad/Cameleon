import { useState } from 'react'
import { eur } from '../../data/format'
import { useStore } from '../../state/StoreContext'
import { useProducts } from '../../state/ProductsContext'
import { Demo, Tog } from '../ui/bits'
import Viewer3D, { Tiles } from '../viewer/Viewer3D'
import Media from './Media'
import { Section, useCartMsg } from './Shared'
import ProductLayout from './ProductLayout'

function SockSvg({ color, zone }) {
  const f = /noir/i.test(color) ? '#2c2b2e' : '#fdfdff'
  const z = (i) => (zone === i ? '#d9822b' : '#9cc3bd')
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={`Dessin d'une chaussette ${color}, zones renforcées en couleur`}>
      <circle cx="150" cy="150" r="145" fill="var(--hi)" />
      <path d="M105 35h80v135q0 22-18 35l-55 45q-28 20-48-6t6-47l35-32z" fill={f} stroke="#17232b" strokeWidth="4" />
      <path d="M105 52h80M105 66h80" stroke="#0e6b66" strokeWidth="6" />
      <path d="M185 150v20q0 22-18 35l-14 11q-22-30 0-52z" fill={z(0)} />
      <path d="M82 255q-20 6-34-11t-4-34q30 8 38 45z" fill={z(1)} />
      <path d="M90 250l55-45-16-20-62 52z" fill={z(2)} />
    </svg>
  )
}

// Catégorie « Chaussettes » : la couleur est une variante du même modèle (même supermodelId),
// donc choisir une couleur change de produit sans perdre la pointure ni la quantité.
export default function Socks({ product: P, onSelect }) {
  const { lvl, addItem } = useStore()
  const { products } = useProducts()
  const color = P.color
  const variants = products.filter((x) => x.supermodelId === P.supermodelId)
  const [size, setSize] = useState(null)
  const [lots, setLots] = useState(1)
  const [zone, setZone] = useState(0)
  const [matchs, setMatchs] = useState(2)
  const [freq, setFreq] = useState(null)
  const [goal, setGoal] = useState(null)
  const [cart, setCart] = useCartMsg([size, lots, color])

  const perLot = Math.round(P.price / P.pricePerUnit)
  const buy = () => { addItem(`Chaussettes ${P.short} ${color}, ${size}, ${lots} lot(s)`, P.price * lots); setCart('Ajouté au panier (simulation).') }

  return (
    <ProductLayout
      product={P}
      onSelect={onSelect}
      stage={
        <>
          <Media product={P} three={<Viewer3D kind="chaussettes" zone={zone} color={color} />} fallback={<SockSvg color={color} zone={zone} />} />
          <SockSvg color={color} zone={zone} />
          <Tiles kind="chaussettes" zone={zone} color={color} />
        </>
      }
      price={P.price * lots}
      old={P.oldPrice * lots}
      priceNote={<><br />soit {eur(P.pricePerUnit)} la paire, {perLot * lots} paires</>}
      options={
        <>
          <h3>Couleur</h3>
          <div className="row">{variants.map((v) => <Tog key={v.id} on={v.id === P.id} onClick={() => onSelect(v.id)}>{v.color}</Tog>)}</div>
          <h3>Pointure</h3>
          <div className="row">{P.sizes.map((s) => <Tog key={s.label} on={size === s.label} disabled={!s.available} title={s.available ? undefined : 'Indisponible'} onClick={() => setSize(s.label)}>{s.label}</Tog>)}</div>
          <h3>Quantité</h3>
          <div className="row">{[1, 2, 4].map((n) => <Tog key={n} on={lots === n} onClick={() => setLots(n)}>{n} lot{n > 1 ? 's' : ''}</Tog>)}</div>
        </>
      }
      cta={{ disabled: !size, onClick: buy, msg: cart, label: size ? `Ajouter au panier, ${size}` : 'Choisissez votre pointure' }}
      afterCta={<details><summary>Guide des tailles</summary><p>35/38 : pointures 35 à 38. 39/42 : pointures 39 à 42. 43/46 : pointures 43 à 46.</p></details>}
      bar={{ title: `${P.short}, lot de ${perLot}`, price: P.price * lots, chosen: !!size, label: 'Choisir ma taille' }}
      extraNav={[['s-test', 'Crash-test']]}
      match={{ freq, goal, setFreq, setGoal }}
      extra={
        <>
        <Section id="s-test">
          <h2>Crash-test : touchez une zone</h2>
          <div className="row">{['Talon', 'Pointe', 'Plante'].map((n, i) => <Tog key={n} on={zone === i} onClick={() => setZone(i)}>{n}</Tog>)}</div>
          <p>{['Talon renforcé : plus de résistance au frottement.', "Pointe renforcée : la zone qui s'use vite résiste mieux.", 'Bouclette sous la plante : tissu plus épais, plus de confort, moins d\'irritations.'][zone]}</p>
          <label htmlFor="matchs">Matchs par semaine : <b>{matchs}</b></label>
          <input type="range" id="matchs" min="1" max="7" value={matchs} onChange={(e) => setMatchs(+e.target.value)} />
          <p>Conseil <Demo /> : <b>{matchs < 3 ? 1 : matchs < 5 ? 2 : 4} lot(s)</b> pour tourner sans lessive en urgence.</p>
        </Section>
        <Section>
          <h2>{lvl === 2 ? 'Fiche technique' : 'Les faire durer'}</h2>
          {lvl === 2 && <div className="tw"><table><tbody>{[['Coton', '79 %'], ['Polyester', '18 %'], ['Polyamide', '2 %'], ['Élasthanne', '1 %'], ['Poids du lot', '112 g']].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table></div>}
          <div className="grid">
            <div className="card"><h3>Lavage 40 °C</h3>Laver avant la première utilisation.</div>
            <div className="card"><h3>Sèche-linge doux</h3>Pas de repassage ni de nettoyage à sec.</div>
            <div className="card"><h3>1,45 kg CO2e</h3>Impact climat total indiqué. Garantie 1 an.</div>
          </div>
        </Section>
        </>
      }
    />
  )
}
