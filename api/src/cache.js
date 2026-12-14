import { createClient } from 'redis'
import { config } from './config.js'

let client

async function getClient() {
  if (!config.cacheUrl) return undefined
  if (!client) {
    client = createClient({ url: config.cacheUrl, socket: { connectTimeout: 2000, reconnectStrategy: false } })
    client.on('error', (err) => console.error(`cache error: ${err.message}`))
    await client.connect()
  }
  return client
}

export async function cacheGet(key) {
  try {
    const c = await getClient()
    return c ? await c.get(key) : null
  } catch (err) {
    client = undefined
    return null
  }
}

export async function cacheSet(key, value, seconds) {
  try {
    const c = await getClient()
    if (c) await c.set(key, value, { EX: seconds })
  } catch (err) {
    client = undefined
  }
}

export async function closeCache() {
  if (client) await client.quit().catch(() => {})
}
