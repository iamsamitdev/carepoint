import { readFileSync } from 'node:fs'

function readPassword() {
  const file = process.env.DB_PASSWORD_FILE
  if (file) {
    try {
      return { value: readFileSync(file, 'utf8').trim(), source: 'file' }
    } catch (err) {
      console.error(`cannot read DB_PASSWORD_FILE ${file}: ${err.code}`)
      return { value: undefined, source: 'file-error' }
    }
  }
  if (process.env.DB_PASSWORD) {
    return { value: process.env.DB_PASSWORD, source: 'env' }
  }
  return { value: undefined, source: 'none' }
}

const password = readPassword()

export const config = {
  env: process.env.APP_ENV ?? 'development',
  version: process.env.APP_VERSION ?? process.env.npm_package_version ?? '1.0.0',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  port: Number(process.env.PORT ?? 3000),
  db: {
    host: process.env.DB_HOST ?? 'db',
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME ?? 'carepoint',
    user: process.env.DB_USER ?? 'carepoint',
    password: password.value
  },
  passwordSource: password.source,
  cacheUrl: process.env.REDIS_URL
}
