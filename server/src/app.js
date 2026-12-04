import { createDescriber } from './describe.js'
import { createCatalog } from './service.js'

const MAX_BODY = 10 * 1024

export function createApp({ store, env = process.env, describer = createDescriber({ env }), catalog = createCatalog(store, { ttl: Number(env.CATALOG_TTL) || 60 }) }) {
  const origins = (env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
  const hits = new Map() // limite simple : 20 descriptions / minute / IP

  const send = (res, status, body, extra = {}) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...extra })
    res.end(JSON.stringify(body))
  }
  const readJson = (req) => new Promise((resolve, reject) => {
    let n = 0
    const chunks = []
    let over = false
    req.on('data', (c) => { n += c.length; if (over) return; if (n > MAX_BODY) { over = true; chunks.length = 0; reject(Object.assign(new Error('Corps de requête trop gros'), { status: 413 })) } else chunks.push(c) })
    req.on('end', () => { if (over) return; try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')) } catch { reject(Object.assign(new Error('JSON invalide'), { status: 400 })) } })
    req.on('error', reject)
  })
  const limited = (ip) => {
    const now = Date.now()
    const l = (hits.get(ip) || []).filter((t) => now - t < 60e3)
    l.push(now); hits.set(ip, l)
    return l.length > 20
  }

  return async function handler(req, res) {
    const url = new URL(req.url, 'http://x')
    const origin = req.headers.origin
    const cors = origin && origins.includes(origin) ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { ...cors, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '600' })
      return res.end()
    }
    try {
      if (req.method === 'GET' && url.pathname === '/api/health') {
        await store.ping()
        return send(res, 200, { ok: true, store: store.kind }, cors)
      }
      if (req.method === 'GET' && url.pathname === '/api/products') {
        const list = await catalog.list({ type: url.searchParams.get('type') || undefined, q: url.searchParams.get('q') || undefined })
        return send(res, 200, list, { ...cors, 'cache-control': 'public, max-age=30' })
      }
      const m = url.pathname.match(/^\/api\/products\/([\w-]+)$/)
      if (req.method === 'GET' && m) {
        const p = await catalog.one(m[1])
        return p ? send(res, 200, p, { ...cors, 'cache-control': 'public, max-age=30' }) : send(res, 404, { error: 'Produit introuvable' }, cors)
      }
      if (req.method === 'POST' && url.pathname === '/api/describe') {
        const ip = (env.TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '') || req.socket.remoteAddress
        if (limited(ip)) return send(res, 429, { error: 'Trop de requêtes' }, cors)
        const { productId, level } = await readJson(req)
        const p = typeof productId === 'string' ? await catalog.one(productId) : null
        if (!p) return send(res, 404, { error: 'Produit introuvable' }, cors)
        const out = await describer(p, level)
        return send(res, out.status, out.body, cors)
      }
      return send(res, 404, { error: 'Route inconnue' }, cors)
    } catch (err) {
      if (err.status) return send(res, err.status, { error: err.message }, { ...cors, connection: 'close' })
      console.error(err)
      return send(res, 500, { error: 'Erreur serveur' }, cors)
    }
  }
}
