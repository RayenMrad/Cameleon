import { useState } from 'react'
import { SAY } from '../../data/content'
import { eur } from '../../data/format'
import { keyOf } from '../../data/categories'
import { useStore } from '../../state/StoreContext'

export default function A11yPanel({ product }) {
  const { a11yOpen, flags, toggleFlag, big, setBig } = useStore()
  const [msg, setMsg] = useState('')
  // texte lu à voix haute : celui de la fiche dédiée s'il existe, sinon construit depuis les données du produit
  const text = SAY[keyOf(product)] || `${product.name}. ${eur(product.price).replace(' €', ' euros')}.`
  const say = () => {
    if (!window.speechSynthesis) return setMsg('Audio indisponible sur ce navigateur.')
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'fr-FR'
    speechSynthesis.speak(u)
  }
  return (
    <div id="a11y" hidden={!a11yOpen}>
      <div className="w row" style={{ paddingTop: 8 }}>
        <button aria-pressed={flags.calm} onClick={() => toggleFlag('calm')}>Lecture épurée</button>
        <button aria-pressed={flags.contrast} onClick={() => toggleFlag('contrast')}>Contraste fort</button>
        <button aria-pressed={flags.spaced} onClick={() => toggleFlag('spaced')}>Texte aéré</button>
        <button id="big" aria-pressed={big} onClick={() => setBig(!big)}>Texte plus grand</button>
        <button id="say" onClick={say}>Écouter le produit</button>
        <button id="stop" onClick={() => window.speechSynthesis && speechSynthesis.cancel()}>Arrêter</button>
        <span id="sayMsg" role="status">{msg}</span>
      </div>
    </div>
  )
}
