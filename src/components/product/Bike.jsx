import { useState } from 'react'
import { BAGS, KC, KS, KT, PARTS, SIZES, TER } from '../../data/content'
import { eur } from '../../data/format'
import { goSection } from '../../hooks/useScrollSpy'
import { useStore } from '../../state/StoreContext'
import { Demo, Tog } from '../ui/bits'
import Viewer3D, { Tiles } from '../viewer/Viewer3D'
import Media from './Media'
import { useAssembly } from '../viewer/useAssembly'
import { Section, useCartMsg } from './Shared'
import ProductLayout from './ProductLayout'

function BikeSvg({ part, frame }) {
  const p = PARTS[part]
  return (
    <svg viewBox="0 0 800 400" role="img" aria-label={`Schéma d'un vélo gravel, élément mis en avant : ${p[0]}`}>
      <ellipse cx="400" cy="390" rx="350" ry="8" fill="#0005" />
      <g stroke="#8d9b9055" strokeWidth="2">{[170, 630].map((x) => Array.from({ length: 12 }, (_, i) => <line key={x + '-' + i} x1={x} y1="285" x2={x + 96 * Math.cos((i * Math.PI) / 6)} y2={285 + 96 * Math.sin((i * Math.PI) / 6)} />))}</g>
      <path d="M170 266L360 258M170 300L360 333" stroke="#aab4c3" strokeWidth="3" />
      <circle cx="170" cy="285" r="24" fill="none" stroke="#aab4c3" strokeWidth="9" strokeDasharray="4 3" />
      <g fill="none" stroke="#56606f" strokeWidth="18"><circle cx="170" cy="285" r="102" /><circle cx="630" cy="285" r="102" /></g>
      <g fill="none" stroke={frame} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round">
        <path d="M170 285L360 295 320 130 170 285M320 130L560 120 360 295M555 100L572 160" />
        <path d="M572 160L630 285" stroke="#76817a" />
        <path d="M320 130L305 85M555 100L550 80h50q30 5 12 45" />
      </g>
      <path d="M265 78h80" stroke="var(--fg)" strokeWidth="15" strokeLinecap="round" />
      <circle cx="360" cy="295" r="38" fill="none" stroke="var(--fg)" strokeWidth="8" />
      <circle cx="630" cy="285" r="30" fill="none" stroke="#aab" strokeWidth="5" />
      <circle cx={p[3]} cy={p[4]} r="34" fill="none" stroke="var(--acc)" strokeWidth="6" />
    </svg>
  )
}

// Catégorie « Vélos » : configurateur 3D (cadre, selle, pneus), guide des tailles, terrain, bivouac, atelier.
export default function Bike({ product: P, onSelect }) {
  const { lvl, addItem, flags, setFlag } = useStore()
  const A = useAssembly({ color: 0, saddle: 0, tire: 0 })
  const [part, setPart] = useState(0)
  const [bs, setBs] = useState(null)
  const [h, setH] = useState(175)
  const [terrain, setTerrain] = useState(1)
  const [bags, setBags] = useState([])
  const [rider, setRider] = useState(75)
  const [slot, setSlot] = useState('')
  const [freq, setFreq] = useState(null)
  const [goal, setGoal] = useState(null)
  const [cmp, setCmp] = useState({ a: 'S', b: 'M' })
  const [cart, setCart] = useCartMsg([bs])

  const rec = SIZES.find((s) => h >= s[1] && h <= s[2])
  const sel = SIZES.find((s) => s[0] === bs)
  const bw = sel || rec || SIZES[2]
  const T = TER[terrain]
  const load = rider + bags.reduce((a, i) => a + BAGS[i][1], 0)
  const extra = bags.reduce((a, i) => a + BAGS[i][2], 0)
  const kDesc = `${KC[A.sel.color][0]}, selle ${KS[A.sel.saddle][0]}, pneus ${KT[A.sel.tire][0]}`
  const frame = KC[A.cfg.color][1]

  const config = (k, i) => {
    if (A.sel[k] === i) return
    const label = k === 'color' ? 'Peinture ' + KC[i][0] : k === 'saddle' ? 'Selle ' + KS[i][0] + ' installée' : 'Pneus ' + KT[i][0] + ' montés'
    setPart(k === 'saddle' ? 5 : k === 'tire' ? 4 : 0)
    A.choose(k, i, label)
  }
  const buy = () => { addItem(`Vélo ${P.short}, taille ${bs}, ${kDesc}`, P.price); setCart('Ajouté au panier (simulation).') }
  const f = (n) => SIZES.find((s) => s[0] === n)
  const cA = f(cmp.a), cB = f(cmp.b)

  return (
    <ProductLayout
      product={P}
      onSelect={onSelect}
      stage={
        <>
          <Media product={P} three={<Viewer3D kind="velo" cfg={A.cfg} part={part} asm={A.asm} exploded={A.exploded} msg={A.msg} onExplode={A.toggle} />} fallback={<BikeSvg part={part} frame={frame} />} />
          <span className="k">Pièce n°2 · La mobilité qui libère</span>
          <BikeSvg part={part} frame={frame} />
          <div className="row">{PARTS.map((p, i) => <Tog key={p[0]} on={part === i} onClick={() => setPart(i)}>{p[0]}</Tog>)}</div>
          <p className="card" aria-live="polite">{PARTS[part][lvl === 0 ? 2 : 1]}</p>
          <Tiles kind="velo" cfg={A.cfg} part={part} />
        </>
      }
      price={P.price}
      old={P.oldPrice}
      options={
        <>
          <div className="cfg">
            <h3>Couleur du cadre</h3>
            <div className="sw" role="group" aria-label="Couleur du cadre">
              {KC.map((c, i) => <button key={c[0]} style={{ '--c': c[1] }} aria-label={c[0]} title={c[0]} aria-pressed={A.sel.color === i} onClick={() => config('color', i)} />)}
            </div>
            <p className="swname" style={{ margin: '4px 0 0' }}>Couleur choisie : <b>{KC[A.sel.color][0]}</b> <Demo /></p>
            <h3>Selle</h3>
            <div className="opt" role="group" aria-label="Type de selle">{KS.map((x, i) => <button key={x[0]} aria-pressed={A.sel.saddle === i} onClick={() => config('saddle', i)}>{x[0]}<span>{x[1]}</span></button>)}</div>
            <h3>Pneus</h3>
            <div className="opt" role="group" aria-label="Type de pneus">{KT.map((x, i) => <button key={x[0]} aria-pressed={A.sel.tire === i} onClick={() => config('tire', i)}>{x[0]}<span>{x[1]}</span></button>)}</div>
          </div>
          <h3>Taille du cadre</h3>
          <div className="row">{SIZES.map((s) => <Tog key={s[0]} on={bs === s[0]} onClick={() => setBs(s[0])}>{s[0]}</Tog>)}</div>
        </>
      }
      cta={{ disabled: !sel, onClick: buy, msg: cart, label: sel ? `Ajouter au panier, taille ${bs}` : 'Choisissez votre taille' }}
      afterCta={<button onClick={() => goSection('s-size', flags, setFlag)}>Guide des tailles</button>}
      bar={{ chosen: !!sel, label: 'Choisir ma taille' }}
      extraNav={[['s-size', 'Ma taille']]}
      match={{ freq, goal, setFreq, setGoal }}
      extra={
        <>
        <section id="s-size">
          <h2>Trouver ma taille</h2>
          <label htmlFor="h">Ma taille : <b>{h} cm</b></label>
          <input type="range" id="h" min="145" max="210" value={h} onChange={(e) => setH(+e.target.value)} />
          <div className="card" aria-live="polite">
            {rec ? (
              <>
                <h3>Taille conseillée : {rec[0]}</h3>
                Vélo {rec[3]} kg · cintre {rec[4]} mm · potence {rec[5]} mm · manivelles {rec[6]} mm
                <div className="row"><Tog on={bs === rec[0]} onClick={() => setBs(rec[0])}>Choisir {rec[0]}</Tog></div>
                Entre deux tailles, la plus petite est proposée. La morphologie compte aussi.
              </>
            ) : 'Hors des plages 154 à 200 cm. Demandez conseil en atelier.'}
          </div>
          {lvl === 2 && (
            <div className="tw extra"><table><tbody>
              <tr><th>Taille</th><th>Cycliste</th><th>Poids</th><th>Cintre</th><th>Potence</th></tr>
              {SIZES.map((s) => <tr key={s[0]}><td>{s[0]}</td><td>{s[1]}-{s[2]} cm</td><td>{s[3]} kg</td><td>{s[4]} mm</td><td>{s[5]} mm</td></tr>)}
            </tbody></table></div>
          )}
          <div className="extra" style={{ marginTop: 20 }}>
            <h3>Comparer deux tailles</h3>
            <div className="cmp">
              {['a', 'b'].map((k) => <label key={k}>Taille {k === 'a' ? 1 : 2} <select id={`cmp-${k}`} value={cmp[k]} onChange={(e) => setCmp({ ...cmp, [k]: e.target.value })}>{SIZES.map((s) => <option key={s[0]}>{s[0]}</option>)}</select></label>)}
            </div>
            <div className="tw"><table><tbody>
              <tr><th>Mesure</th><th>{cA[0]}</th><th>{cB[0]}</th></tr>
              {[['Taille du cycliste', (s) => `${s[1]}-${s[2]} cm`], ['Poids du vélo', (s) => `${s[3]} kg`], ['Largeur du cintre', (s) => `${s[4]} mm`], ['Potence', (s) => `${s[5]} mm`], ['Manivelles', (s) => `${s[6]} mm`]].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1](cA)}</td><td>{r[1](cB)}</td></tr>)}
            </tbody></table></div>
          </div>
        </section>

        <Section>
          <h2>Où irez-vous ?</h2>
          <div className="row">{TER.map((t, i) => <Tog key={t[0]} on={terrain === i} onClick={() => setTerrain(i)}>{t[0]}</Tog>)}</div>
          <svg viewBox="0 0 800 110" aria-hidden="true"><path d={`M0 70Q100 ${[70, 45, 20][terrain]} 200 70T400 70T600 70T800 70V110H0Z`} fill={T[4]} /></svg>
          <div className="two">
            <div><div className="price">{String(T[1]).replace('.', ',')} bar</div><p>{T[2]} Repère <Demo />, dans la plage fabricant 2,5 à 3,5 bar.</p></div>
            <div className="card"><h3>À emporter <Demo /></h3><ul>{T[3].map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        </Section>

        <Section>
          <h2>Préparer un bivouac</h2>
          <div className="row">{BAGS.map((b, i) => <Tog key={b[0]} on={bags.includes(i)} onClick={() => setBags((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))}>{b[0]} · {b[2]} €</Tog>)}</div>
          <label htmlFor="rider">Poids du cycliste : <b>{rider} kg</b></label>
          <input type="range" id="rider" min="45" max="115" value={rider} onChange={(e) => setRider(+e.target.value)} />
          <meter min="0" max="110" high="100" optimum="50" value={load} aria-label="Charge" />
          <p aria-live="polite"><b>{load.toFixed(1).replace('.', ',')} / 110 kg</b> {load > 110 ? 'Charge maximale dépassée : retirez du chargement.' : 'Charge dans la limite.'} Accessoires : {extra} € <Demo /> (poids et prix fictifs)</p>
        </Section>

        <Section>
          <h2>Atelier <Demo /></h2>
          <div className="grid">
            {['Magasin A · samedi 10 h', 'Magasin B · samedi 14 h', 'Magasin C · mardi 18 h'].map((s) => (
              <div className="card" key={s}><h3>{s}</h3><p>Montage et réglage {bw[0]}</p><Tog on={slot === s} onClick={() => setSlot(s)}>{slot === s ? 'Créneau choisi' : 'Choisir'}</Tog></div>
            ))}
          </div>
          <p role="status">{slot ? 'Réservation simulée : ' + slot : ''}</p>
        </Section>

        <Section>
          <h2>Réparer, entretenir, transmettre</h2>
          <div className="grid">
            <div className="card"><h3>Garanties</h3>Cadre à vie, fourche 5 ans, peinture et composants 2 ans.</div>
            <div className="card"><h3>Chaque sortie</h3>Nettoyer, vérifier pneus et freins, sans jet haute pression.</div>
            <div className="card"><h3>Seconde vie <Demo /></h3>Reprise estimée après 2 ans : 500 à 650 €.</div>
            <div className="card"><h3>Livré avec</h3>Pédales plates, sonnette, éclairages, clé dynamométrique.</div>
          </div>
        </Section>
        </>
      }
    />
  )
}
