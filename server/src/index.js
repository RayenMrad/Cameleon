import http from 'node:http'
import { createApp } from './app.js'
import { createStore } from './store.js'

const store = await createStore().catch((err) => { console.error('Connexion MongoDB impossible :', err.message); process.exit(1) })
const server = http.createServer(createApp({ store }))
const port = Number(process.env.PORT) || 4000
server.listen(port, () => console.log(`API Caméléon sur http://localhost:${port}  (source : ${store.kind})`))

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => server.close(() => store.close().finally(() => process.exit(0))))
