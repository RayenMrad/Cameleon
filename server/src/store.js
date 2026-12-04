// Accès aux documents bruts. Deux sources, même interface :
//   - MongoDB (MONGODB_URI défini) : collection de supermodèles
//   - fichiers server/data/*.json (sinon) : pour tester sans base
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data')

export async function createStore(env = process.env) {
  if (env.MONGODB_URI) {
    const { MongoClient } = await import('mongodb')
    const client = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    await client.connect()
    const col = client.db(env.MONGODB_DB || 'cameleon').collection(env.MONGODB_COLLECTION || 'products')
    return {
      kind: 'mongodb',
      // supermodelId peut être stocké en texte ou en nombre selon l'import
      async supermodels(ids) {
        const both = ids.flatMap((i) => [String(i), Number(i)])
        return col.find({ supermodelId: { $in: both } }, { projection: { _id: 0 } }).toArray()
      },
      ping: () => client.db('admin').command({ ping: 1 }),
      close: () => client.close(),
    }
  }
  const docs = []
  for (const f of (await readdir(DATA)).filter((n) => n.endsWith('.json') && n !== 'accessories.json')) {
    docs.push(JSON.parse(await readFile(path.join(DATA, f), 'utf8')))
  }
  return {
    kind: 'files',
    supermodels: async (ids) => docs.filter((d) => ids.map(String).includes(String(d.supermodelId))),
    ping: async () => {},
    close: async () => {},
  }
}

export const readAccessories = async () => JSON.parse(await readFile(path.join(DATA, 'accessories.json'), 'utf8'))
