import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { createApp } from '../src/app.js'
import { createStore } from '../src/store.js'
import { createCatalog } from '../src/service.js'
import { createDescriber } from '../src/describe.js'

async function start(env = {}, opts = {}) {
  const store = opts.store || (await createStore({}))
  const server = http.createServer(createApp({ store, env, ...opts.app }))
  await new Promise((r) => server.listen(0, r))
  const base = `http://127.0.0.1:${server.address().port}`
  return { base, store, close: () => new Promise((r) => server.close(r)) }
}
const j = async (url, init) => { const r = await fetch(url, init); return { status: r.status, headers: r.headers, body: await r.json().catch(() => null) } }

test('liste : les 6 produits attendus, mêmes valeurs que l’ancien products.json', async () => {
  const s = await start()
  const { status, body } = await j(s.base + '/api/products')
  assert.equal(status, 200)
  assert.deepEqual(body.map((p) => p.id), ['sb', 'sn', 'vb', 'bd', 'cq', 'sd'])
  const [sb, sn, vb] = body
  assert.deepEqual([sb.page, sb.type, sb.color, sb.colorLabel, sb.price, sb.oldPrice, sb.pricePerUnit, sb.rating, sb.reviews, sb.modelId],
    ['chaussettes', 'Chaussettes', 'blanc', 'blanc ultra', 3.99, 5, 1.33, 4.76, 6927, '8795952'])
  assert.equal(sb.name, 'Chaussettes de sport hautes lot de 3, RS 100 blanc')
  assert.match(sb.image, /p3061753/)
  assert.deepEqual([sn.color, sn.colorLabel, sn.oldPrice, sn.modelId], ['noir', 'noir fumé', 4, '8795951'])
  assert.deepEqual([vb.page, vb.type, vb.price, vb.previousPrice, vb.oldPrice, vb.promoEnd, vb.rating, vb.reviews, vb.brand, vb.short],
    ['velo', 'Vélos', 1149.99, 1349.99, 1500, '2026-12-05', 4.46, 137, 'Van Rysel', 'GRVL AF'])
  assert.deepEqual(vb.sizes.map((x) => x.label), ['XS', 'S', 'M', 'L', 'XL', 'XXL'])
  assert.deepEqual(sb.sizes.map((x) => x.label), ['35/38', '39/42', '43/46'])
  assert.ok(sb.sizes.every((x) => x.available))
  assert.equal(body[3].demo, true)
  assert.equal(sb.images, undefined, 'la liste reste légère')
  await s.close()
})

test('modèles hors ligne ou CORRUPTED ignorés (noir 962376, blanc 8488911)', async () => {
  const s = await start()
  const { body } = await j(s.base + '/api/products?type=chaussettes')
  assert.deepEqual(body.map((p) => p.modelId), ['8795952', '8795951'])
  await s.close()
})

test('filtre texte q', async () => {
  const s = await start()
  assert.deepEqual((await j(s.base + '/api/products?q=gravel')).body.map((p) => p.id), ['vb'])
  assert.deepEqual((await j(s.base + '/api/products?q=zzz')).body, [])
  await s.close()
})

test('détail : images, composition, livraison, garantie', async () => {
  const s = await start()
  const sb = (await j(s.base + '/api/products/sb')).body
  assert.ok(sb.images.length >= 5)
  assert.match(sb.composition, /79\.0% Coton/)
  assert.equal(sb.weightKg, 0.112)
  assert.deepEqual(sb.delivery.pickup, { cost: 0, minDays: 2, maxDays: 2 })
  assert.equal(sb.delivery.home.cost, 4.99)
  const vb = (await j(s.base + '/api/products/vb')).body
  assert.equal(vb.delivery.home.cost, 19.99)
  assert.match(vb.guarantee, /Garantie à vie/)
  assert.equal(vb.usageRestriction, 'Ne pas dépasser le poids maximal cycliste + équipement de 110 Kg')
  assert.equal((await j(s.base + '/api/products/inconnu')).status, 404)
  assert.equal((await j(s.base + '/api/nimporte')).status, 404)
  await s.close()
})

test('CORS : origine autorisée seulement', async () => {
  const s = await start({ CORS_ORIGINS: 'http://localhost:5173' })
  const ok = await j(s.base + '/api/products', { headers: { origin: 'http://localhost:5173' } })
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173')
  const ko = await j(s.base + '/api/products', { headers: { origin: 'https://evil.example' } })
  assert.equal(ko.headers.get('access-control-allow-origin'), null)
  const pre = await fetch(s.base + '/api/describe', { method: 'OPTIONS', headers: { origin: 'http://localhost:5173' } })
  assert.equal(pre.status, 204)
  await s.close()
})

test('catalogue : si la base tombe, le cache périmé est servi', async () => {
  const real = await createStore({})
  let down = false
  const store = { ...real, supermodels: async (ids) => { if (down) throw new Error('mongo down'); return real.supermodels(ids) } }
  const catalog = createCatalog(store, { ttl: 0 })
  assert.equal((await catalog.list()).length, 6)
  down = true
  assert.equal((await catalog.list()).length, 6)
  const cold = createCatalog(store, { ttl: 0 })
  await assert.rejects(cold.list(), /mongo down/)
})

test('describe : 503 sans clé, 404 produit inconnu, appel LLM avec données de la base', async () => {
  let sent
  const fakeFetch = async (_u, init) => { sent = JSON.parse(init.body); return { ok: true, json: async () => ({ content: [{ text: '```json\n{"title":"T","summary":"S","tips":["a","b","c","d","e"]}\n```' }] }) } }
  const s = await start({}, { app: { describer: createDescriber({ env: {}, fetchImpl: fakeFetch }) } })
  const post = (b) => j(s.base + '/api/describe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
  assert.equal((await post({ productId: 'sb', level: 0 })).status, 503)
  assert.equal((await post({ productId: 'nope' })).status, 404)
  assert.equal((await post({ product: { name: 'injecté' } })).status, 404)
  await s.close()

  const s2 = await start({ ANTHROPIC_API_KEY: 'k' }, { app: { describer: createDescriber({ env: { ANTHROPIC_API_KEY: 'k' }, fetchImpl: fakeFetch }) } })
  const post2 = (b) => j(s2.base + '/api/describe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })
  const r = await post2({ productId: 'vb', level: 2 })
  assert.equal(r.status, 200)
  assert.deepEqual(r.body, { title: 'T', summary: 'S', tips: ['a', 'b', 'c', 'd'] })
  assert.match(sent.messages[0].content, /expert/)
  assert.match(sent.messages[0].content, /Vélo gravel SRAM Apex/)
  assert.doesNotMatch(sent.messages[0].content, /mediadecathlon/)
  assert.match(sent.messages[0].content, /110 Kg/)
  assert.equal((await post2({ productId: 'vb', level: 2 })).status, 200) // servi depuis le cache
  await s2.close()
})

test('corps trop gros et JSON invalide', async () => {
  const s = await start()
  const big = await j(s.base + '/api/describe', { method: 'POST', body: JSON.stringify({ x: 'a'.repeat(20000) }) })
  assert.equal(big.status, 413)
  const bad = await j(s.base + '/api/describe', { method: 'POST', body: '{pas du json' })
  assert.equal(bad.status, 400)
  await s.close()
})
