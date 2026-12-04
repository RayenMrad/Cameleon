// Importe server/data/chaussettes.json et velo.json dans MongoDB (upsert par supermodelId).
// À lancer seulement si vos documents ne sont pas déjà dans la base : npm run seed
import { readFile } from 'node:fs/promises'
import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
if (!uri) { console.error('MONGODB_URI manquant (voir .env.example)'); process.exit(1) }
const client = new MongoClient(uri)
await client.connect()
const col = client.db(process.env.MONGODB_DB || 'cameleon').collection(process.env.MONGODB_COLLECTION || 'products')
for (const f of ['chaussettes.json', 'velo.json']) {
  const doc = JSON.parse(await readFile(new URL(`../data/${f}`, import.meta.url), 'utf8'))
  const r = await col.replaceOne({ supermodelId: doc.supermodelId }, doc, { upsert: true })
  console.log(f, r.upsertedCount ? 'inséré' : 'mis à jour', '· supermodelId', doc.supermodelId)
}
await col.createIndex({ supermodelId: 1 })
await client.close()
