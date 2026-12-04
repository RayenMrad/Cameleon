const M = ['Prototype étudiant non officiel', "Nuit de l'Info 2026 · Défi Decathlon", 'Aucun achat réel', "Fiches produit qui s'adaptent à votre niveau", 'Vue 3D, guide des tailles, accessibilité']
export default function Promo() {
  return (
    <div className="promo" aria-label={M.join(' · ')}>
      <div className="tick" aria-hidden="true">
        {[...M, ...M].map((x, i) => <span key={i}>{x}</span>)}
      </div>
    </div>
  )
}
