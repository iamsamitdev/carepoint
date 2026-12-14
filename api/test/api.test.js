import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'

process.env.CACHE_URL ??= 'redis://localhost:6379'
process.env.DB_PASSWORD = 'test-only-pass'
const { app } = await import('../src/server.js')

test('GET /health returns ok', async () => {
  const res = await request(app).get('/health')
  assert.equal(res.status, 200)
  assert.equal(res.body.status, 'ok')
  assert.ok(res.body.service.startsWith('carepoint-api'))
})

test('GET /config never exposes the password', async () => {
  const res = await request(app).get('/config')
  assert.equal(res.status, 200)
  assert.equal(res.body.passwordSource, 'env')
  assert.ok(!JSON.stringify(res.body).includes('test-only-pass'))
})

test('POST /api/tickets validates input', async () => {
  const res = await request(app).post('/api/tickets').send({ customer: 'x' })
  assert.equal(res.status, 400)
})
