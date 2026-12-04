import { useEffect, useState } from 'react'
import { eur } from '../../data/format'
import { goSection } from '../../hooks/useScrollSpy'
import { useStore } from '../../state/StoreContext'

// Barre d'achat fixe : visible quand le bouton d'achat principal est sorti de l'écran
export default function BuyBar({ title, price, chosen, label }) {
  const { flags, setFlag } = useStore()
  const [hidden, setHidden] = useState(true)
  useEffect(() => {
    const on = () => { const b = document.getElementById('buy'); setHidden(!b || b.getBoundingClientRect().bottom > 0) }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <div id="bar" hidden={hidden}>
      <div className="w">
        <span><b>{title}</b><br />{eur(price)}</span>
        <button className="cta" onClick={() => goSection('main', flags, setFlag)}>{chosen ? 'Voir mon choix' : label}</button>
      </div>
    </div>
  )
}
