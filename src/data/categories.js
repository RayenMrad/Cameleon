// Une seule fiche produit : c'est la catégorie (champ `type` du produit renvoyé par l'API) qui décide
// de ce qui s'affiche (visuel, options d'achat, sections spécifiques).
export const CATEGORIES = {
  Chaussettes: { cat: 'chaussettes', label: 'Chaussettes' },
  'Vélos': { cat: 'velo', label: 'Vélo gravel' },
  Accessoires: { cat: 'accessoire', label: 'Accessoires' },
}
export const catOf = (p) => CATEGORIES[p.type]?.cat ?? 'accessoire'
export const labelOf = (p) => CATEGORIES[p.type]?.label ?? p.type
// clé des contenus éditoriaux (content.js) : la fiche dédiée si elle existe, sinon l'id du produit
export const keyOf = (p) => p.page ?? p.id
export const pick = (v, lvl) => (Array.isArray(v) ? v[lvl] : v)
