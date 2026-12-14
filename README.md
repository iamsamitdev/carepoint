# CarePoint Service Platform

ระบบตัวอย่างสำหรับหลักสูตร **Docker in Practice: From Development to Production Deployment (DOP-11)** โดย สถาบันไอทีจีเนียส

> ข้อมูลทั้งหมดในระบบนี้เป็นข้อมูลจำลองเพื่อการอบรม ไม่มีข้อมูลจริงขององค์กรใด

| โฟลเดอร์ | เนื้อหา |
| --- | --- |
| `api/` | REST API (Node.js 24 + Express 5) Port 3000: `/health`, `/config`, `/api/tickets`, `/api/stats` |
| `web/` | Web Frontend (Vite) Build เป็นไฟล์ Static |
| `db/init.sql` | ตาราง `tickets` และข้อมูลจำลอง 5 รายการ |
| `config/`, `nginx/` | ผู้เรียนสร้างไฟล์ระหว่าง Lab |
| `scripts/` | สคริปต์สำหรับ Lab วันที่ 2 |

## ตัวแปรของ API

| ตัวแปร | ค่าเริ่มต้น | ความหมาย |
| --- | --- | --- |
| `APP_ENV` | `development` | ชื่อ Environment |
| `APP_VERSION` | เวอร์ชันใน `package.json` | แสดงใน `/health` และ `/config` |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` | `db`, `5432`, `carepoint`, `carepoint` | การเชื่อมต่อ PostgreSQL |
| `DB_PASSWORD` หรือ `DB_PASSWORD_FILE` | - | รหัสผ่านฐานข้อมูล (แบบไฟล์ปลอดภัยกว่า) |
| `REDIS_URL` | - | เช่น `redis://redis:6379` (ไม่บังคับ) |

## Branch

| Branch | ใช้เมื่อ |
| --- | --- |
| `main` | จุดเริ่มต้นของวันที่ 1 |
| `checkpoint/mN-start` | ไฟล์ที่ควรมีก่อนเริ่ม Module N (ตามไม่ทัน) |
| `release/1.1.0` | Lab 14.1 |
