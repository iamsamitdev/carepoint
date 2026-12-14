import express from 'express'
import { fileURLToPath } from 'node:url'
import { config } from './config.js'
import { query, closeDb } from './db.js'
import { cacheGet, cacheSet, closeCache } from './cache.js'

const SERVICE_NAME = 'carepoint-api'

export const app = express()
app.use(express.json({ limit: '100kb' }))

function dbError(res, err) {
  console.error(`db error: ${err.code ?? ''} ${err.message}`)
  res.status(503).json({ error: err.code ?? 'DB_UNAVAILABLE' })
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: SERVICE_NAME, version: config.version })
})

app.get('/config', (req, res) => {
  res.json({ env: config.env, version: config.version, passwordSource: config.passwordSource })
})

app.get('/api/tickets', async (req, res) => {
  try {
    const { rows } = await query('SELECT id, customer, device, issue, status, created_at FROM tickets ORDER BY id')
    res.json(rows)
  } catch (err) {
    dbError(res, err)
  }
})

app.post('/api/tickets', async (req, res) => {
  const { customer, device, issue } = req.body ?? {}
  if (!customer || !device || !issue) {
    return res.status(400).json({ error: 'customer, device and issue are required' })
  }
  try {
    const { rows } = await query(
      'INSERT INTO tickets (customer, device, issue) VALUES ($1, $2, $3) RETURNING *',
      [customer, device, issue]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    dbError(res, err)
  }
})

app.get('/api/stats', async (req, res) => {
  const cached = await cacheGet('stats')
  if (cached) return res.json({ ...JSON.parse(cached), cached: true })
  try {
    const { rows } = await query('SELECT status, count(*)::int AS total FROM tickets GROUP BY status ORDER BY status')
    const stats = { byStatus: rows, generatedAt: new Date().toISOString() }
    await cacheSet('stats', JSON.stringify(stats), 30)
    res.json({ ...stats, cached: false })
  } catch (err) {
    dbError(res, err)
  }
})

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = app.listen(config.port, () => {
    console.log(`${SERVICE_NAME} ${config.version} (${config.env}) listening on ${config.port}`)
  })
  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`)
    server.close(async () => {
      await Promise.allSettled([closeDb(), closeCache()])
      process.exit(0)
    })
    setTimeout(() => process.exit(0), 5000).unref()
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}
