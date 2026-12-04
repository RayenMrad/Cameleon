import { eur } from '../../data/format'
import { useStore } from '../../state/StoreContext'

export default function CartPanel() {
  const { cartOpen, items, removeItem, mode, setMode, validate, order } = useStore()
  return (
    <div id="cart" hidden={!cartOpen}>
      <div className="w" id="cartIn" style={{ paddingBlock: 16 }} aria-live="polite">
        {order ? (
          <>
            <h2>Commande simulée validée</h2>
            <p>{order.n} article(s), {eur(order.total)}. Réception : {order.mode}. Aucun paiement et aucune commande réelle.</p>
          </>
        ) : items.length ? (
          <>
            {items.map((x, i) => (
              <div className="line" key={i}>
                <span>{x[0]}</span>
                <span><b>{eur(x[1])}</b> <button onClick={() => removeItem(i)} aria-label={`Retirer ${x[0]}`}>Retirer</button></span>
              </div>
            ))}
            <div className="line"><b>Total (simulation)</b><span className="price">{eur(items.reduce((a, x) => a + x[1], 0))}</span></div>
            <div className="cmp">
              <label>Réception <select id="mode" value={mode} onChange={(e) => setMode(e.target.value)}><option>Retrait en magasin</option><option>Livraison à domicile</option></select></label>
              <button className="cta" id="order" onClick={validate}>Valider la commande (simulation)</button>
            </div>
          </>
        ) : 'Votre panier est vide.'}
      </div>
    </div>
  )
}
