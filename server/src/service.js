import { SOURCES } from './catalog.js'
import { clean, toProducts } from './transform.js'
import { readAccessories } from './store.js'

// Catalogue en mémoire, relu depuis la base toutes les `ttl` secondes.
// Si la base tombe, on continue de servir la dernière version connue.
export function createCatalog(store, { ttl = 60, accessories = readAccessories } = {}) {
  let cache = null
  let loading = null

  async function build() {
    const docs = await store.supermodels(SOURCES.map((s) => s.supermodelId))
    const entries = []
    for (const src of SOURCES) {
      const doc = docs.find((d) => String(d.supermodelId) === src.supermodelId)
      if (doc) entries.push(...toProducts(doc, src))
    }
    for (const a of await accessories()) entries.push({ p: a, detail: {} })
    const list = entries.map((e) => clean(e.p))
    const byId = new Map(entries.map((e) => [e.p.id, clean({ ...e.p, ...e.detail })]))
    return { list, byId, at: Date.now() }
  }

  async function get() {
    if (cache && Date.now() - cache.at < ttl * 1000) return cache
    loading ||= build()
      .then((c) => (cache = c))
      .catch((err) => { if (!cache) throw err; console.error('[catalog] base indisponible, cache périmé servi :', err.message); return cache })
      .finally(() => { loading = null })
    return loading
  }

  return {
    async list({ type, q } = {}) {
      let l = (await get()).list
      if (type) l = l.filter((p) => p.type.toLowerCase() === type.toLowerCase())
      if (q) { const n = q.toLowerCase(); l = l.filter((p) => `${p.name} ${p.brand || ''} ${p.colorLabel || ''}`.toLowerCase().includes(n)) }
      return l
    },
    async one(id) { return (await get()).byId.get(id) || null },
    invalidate() { cache = null },
  }
}
