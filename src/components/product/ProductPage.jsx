import { catOf } from '../../data/categories'
import Socks from './Socks'
import Bike from './Bike'
import Accessory from './Accessory'

// Une seule page produit. Le produit (chargé depuis l'API) et sa catégorie (`type`) décident de tout :
// ajouter une catégorie = ajouter une ligne ici + une entrée dans data/categories.js.
const ADAPTERS = { chaussettes: Socks, velo: Bike, accessoire: Accessory }

export default function ProductPage({ product, onSelect }) {
  const Adapter = ADAPTERS[catOf(product)]
  // `key` : l'état local (taille, quantité, zone…) repart de zéro quand on change de produit,
  // sauf entre deux couleurs d'un même modèle (même supermodelId), qui gardent leur choix.
  return <Adapter key={product.supermodelId ?? product.id} product={product} onSelect={onSelect} />
}
