// Document brut Decathlon (un « supermodèle » avec ses modèles/couleurs et ses SKUs/tailles)
// -> produits au format du front : un produit par couleur (modèle) vendable.

const titleCase = (s = '') => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
const stripHtml = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const round2 = (n) => Math.round(n * 100) / 100

// Un SKU est vendable si la base le dit actif et disponible en ligne.
// (écarte p. ex. les modèles « CORRUPTED » ou hors ligne du fichier chaussettes)
export const isSellable = (sku) => sku.state === 'ACTIVE' && sku.availableOnline === true

function delivery(skus) {
  const rows = skus.flatMap((s) => s.minimumDeliveryCosts || s.channelOffers?.flatMap((o) => o.minimumDeliveryCosts || []) || [])
  const out = {}
  for (const r of rows) {
    const mode = r.fulfillmentType === 'EXTERNAL_PICKUP' ? 'pickup' : r.fulfillmentType === 'USER_DELIVERY' ? 'home' : null
    if (!mode) continue
    const cur = out[mode] || { cost: Infinity, minDays: Infinity, maxDays: 0 }
    out[mode] = {
      cost: Math.min(cur.cost, r.deliveryCost),
      minDays: Math.min(cur.minDays, Math.round(r.durationFromMinutes / 1440)),
      maxDays: Math.max(cur.maxDays, Math.round(r.durationToMinutes / 1440)),
    }
  }
  return out
}

export function toProducts(doc, src) {
  const used = new Set()
  const list = []
  for (const model of doc.models || []) {
    const skus = (model.skus || []).filter(isSellable)
    if (!skus.length) continue
    const first = skus[0]
    const generic = model.genericColors?.[0]?.colorLabel || model.colors?.[0]?.colorLabel || ''
    let id = src.prefix + (generic[0] || '')
    if (!generic || used.has(id)) id = String(model.modelId)
    used.add(id)

    const images = (model.medias?.images?.product || []).map((i) => i.url)
    const sizes = [...skus]
      .sort((a, b) => Number(a.sizeValueSortOrder) - Number(b.sizeValueSortOrder))
      .map((s) => ({ label: s.size, sku: s.skuCode, available: !!s.availability, stores: (s.availableInStores || []).length }))
    const initial = first.informativePrices?.find((p) => p.type === 'INITIAL')?.value
    const p = {
      id,
      page: src.page,
      type: src.type,
      color: generic,
      colorLabel: model.colors?.[0]?.colorLabel,
      name: first.webLabel || model.webLabel,
      short: src.short,
      brand: titleCase(doc.brandLabel),
      supermodelId: String(doc.supermodelId),
      modelId: String(model.modelId),
      price: first.price,
      oldPrice: initial ?? first.previousPrice,
      previousPrice: first.previousPrice,
      pricePerUnit: first.pricePerUnit,
      promoEnd: first.discountEndDate ? first.discountEndDate.slice(0, 10) : undefined,
      rating: doc.reviews?.notation,
      reviews: doc.reviews?.count,
      image: images[0],
      sizes,
    }
    // détail : utile à une fiche complète, inutile dans la liste
    const detail = {
      images,
      composition: model.composition,
      weightKg: first.weight?.value ?? parseFloat(doc.communicationWeight),
      catchline: doc.catchline,
      designedFor: doc.designedFor,
      description: stripHtml(doc.description),
      guarantee: doc.guarantee,
      benefits: (doc.productBenefits || []).map((b) => ({ label: b.productBenefitLabel, value: b.productBenefitValue })),
      functionalities: (doc.functionalities || []).map((f) => ({ title: f.functionalityTitle, value: f.functionalityValue })),
      care: (doc.careInstructions || []).map((c) => c.name),
      usageRestriction: doc.usageRestriction,
      storageAdv: doc.storageAdv,
      notice: doc.notice,
      co2eKg: doc.climateImpactKgCO2e?.total != null ? round2(Number(doc.climateImpactKgCO2e.total)) : undefined,
      delivery: delivery(skus),
      url: model.url,
    }
    list.push({ p, detail })
  }
  return list
}

// Nettoie les `undefined` (JSON propre) ; garde null/0/false
export const clean = (o) => JSON.parse(JSON.stringify(o))
