// Description adaptée au niveau du lecteur, générée par un LLM. La clé reste côté serveur.
// Le client envoie seulement { productId, level } : les données produit viennent de la base,
// pas de la requête (pas de texte arbitraire envoyé au modèle, pas de coût détourné).
const LEVELS = ['débutant (vocabulaire simple, aucun jargon)', 'pratiquant régulier (clair et concret)', 'expert (précis, technique, chiffré)']

const SYSTEM =
  'Tu rédiges des fiches produit pour un site de sport. Réponds uniquement en JSON valide, sans balises ni texte autour : ' +
  '{"title": string (max 70 car.), "summary": string (max 280 car.), "tips": string[] (3 conseils courts)}. ' +
  "N'invente aucune caractéristique : utilise seulement les données fournies. Français, sans emoji."

export function createDescriber({ env = process.env, fetchImpl = fetch } = {}) {
  const cache = new Map()
  return async function describe(product, level) {
    const key = env.ANTHROPIC_API_KEY
    if (!key) return { status: 503, body: { error: 'LLM non configuré' } }
    const lvl = Math.max(0, Math.min(2, Number(level) || 0))
    const ck = `${product.id}:${lvl}`
    const hit = cache.get(ck)
    if (hit && Date.now() - hit.at < 3600e3) return { status: 200, body: hit.body }

    // Données utiles à la rédaction seulement (pas d'URL d'images, de grille de tailles ni de notice)
    const data = {
      nom: product.name, marque: product.brand, categorie: product.type, couleur: product.colorLabel,
      prix: product.price, prixInitial: product.oldPrice, note: product.rating, nbAvis: product.reviews,
      composition: product.composition, poidsKg: product.weightKg, accroche: product.catchline, pourqui: product.designedFor,
      garantie: product.guarantee, avantages: product.benefits, entretien: product.care, limite: product.usageRestriction,
      co2eKg: product.co2eKg, livraison: product.delivery, tailles: product.sizes?.map((s) => s.label),
      caracteristiques: product.functionalities?.map((f) => ({ titre: f.title, texte: String(f.value).slice(0, 300) })),
    }
    const user = `Niveau du lecteur : ${LEVELS[lvl]}.\nDonnées produit (JSON) :\n${JSON.stringify(data).slice(0, 6000)}`
    try {
      const r = await fetchImpl('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: env.LLM_MODEL || 'claude-sonnet-5-5', max_tokens: 600, system: SYSTEM, messages: [{ role: 'user', content: user }] }),
      })
      if (!r.ok) return { status: 502, body: { error: 'Erreur LLM', status: r.status } }
      const out = JSON.parse(((await r.json()).content || []).map((b) => b.text || '').join('').replace(/```json|```/g, '').trim())
      const body = {
        title: String(out.title || '').slice(0, 120),
        summary: String(out.summary || '').slice(0, 400),
        tips: Array.isArray(out.tips) ? out.tips.slice(0, 4).map((t) => String(t).slice(0, 140)) : [],
      }
      cache.set(ck, { at: Date.now(), body })
      return { status: 200, body }
    } catch {
      return { status: 502, body: { error: 'Réponse LLM invalide' } }
    }
  }
}
