// Adresse de l'API : vide en dev (le proxy Vite redirige /api vers le backend), à renseigner en production.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

async function request(path, init) {
  const r = await fetch(BASE + path, init)
  if (!r.ok) throw Object.assign(new Error(`API ${r.status}`), { status: r.status })
  return r.json()
}

export const getProducts = (signal) => request('/api/products', { signal })
export const getProduct = (id, signal) => request(`/api/products/${encodeURIComponent(id)}`, { signal })
export const describeProduct = (productId, level, signal) =>
  request('/api/describe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId, level }), signal })
