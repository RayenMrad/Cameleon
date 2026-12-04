export default function Footer() {
  return (
    <footer className="w mut">
      <div className="fgrid">
        <div><div className="logo">Caméléon Sport</div><p style={{ opacity: 0.8, maxWidth: '34ch', margin: 0 }}>Des fiches produit qui changent selon l'article et selon vous.</p></div>
        <div><b>Boutique</b><ul><li>Chaussettes</li><li>Vélo gravel</li><li>Accessoires</li></ul></div>
        <div><b>Services (démo)</b><ul><li>Retrait en magasin</li><li>Atelier réparation</li><li>Seconde vie</li></ul></div>
        <div><b>Accessibilité</b><ul><li>Lecture épurée</li><li>Contraste fort</li><li>Écoute du produit</li></ul></div>
      </div>
      <p className="fnote">Prototype étudiant non officiel, Nuit de l'Info 2026, défi Decathlon. Prix et caractéristiques tirés des fichiers JSON du défi. Les éléments marqués « démo » sont fictifs. Aucun achat réel.</p>
    </footer>
  )
}
