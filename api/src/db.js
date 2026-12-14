import pg from 'pg'
import { config } from './config.js'

let pool

function getPool() {
  if (!pool) {
    pool = new pg.Pool({ ...config.db, max: 5, connectionTimeoutMillis: 3000 })
    pool.on('error', (err) => console.error(`db pool error: ${err.message}`))
  }
  return pool
}

export async function query(text, params) {
  return getPool().query(text, params)
}

export async function closeDb() {
  if (pool) await pool.end()
}
