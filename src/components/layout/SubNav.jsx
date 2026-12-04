import { useScrollSpy, goSection } from '../../hooks/useScrollSpy'
import { useStore } from '../../state/StoreContext'

// items : [[id de section, libellé]] — fournis par la fiche, donc différents selon la catégorie
export default function SubNav({ items, resetKey }) {
  const { flags, setFlag } = useStore()
  const cur = useScrollSpy([resetKey])
  return (
    <div id="sub">
      <div className="w" role="navigation" aria-label="Sections">
        {items.map(([id, l]) => <button key={id} aria-current={cur === id} onClick={() => goSection(id, flags, setFlag)}>{l}</button>)}
      </div>
    </div>
  )
}
