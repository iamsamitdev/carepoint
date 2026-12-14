# syntax=docker/dockerfile:1
FROM node:24-slim AS base
WORKDIR /app
ENV NODE_ENV=production

# ---------- ติดตั้งเฉพาะ Package ที่ใช้ตอนรัน ----------
FROM base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# ---------- สำหรับนักพัฒนา: มี devDependencies และ Reload อัตโนมัติ ----------
FROM base AS dev
ENV NODE_ENV=development
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
CMD ["node", "--watch", "src/server.js"]

# ---------- รันชุดทดสอบใน Pipeline ----------
FROM dev AS test
RUN npm test

# ---------- สำหรับ Production ----------
FROM base AS prod
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
