import './style.css'

const statusLabel = {
  received: 'รับเรื่อง',
  diagnosing: 'ตรวจเช็ก',
  repairing: 'กำลังซ่อม',
  done: 'เสร็จแล้ว'
}

const $ = (id) => document.getElementById(id)

function cell(text) {
  const td = document.createElement('td')
  td.textContent = text
  return td
}

async function loadVersion() {
  try {
    const res = await fetch('/health')
    const data = await res.json()
    $('version').textContent = `API: ${data.version}`
  } catch {
    $('version').textContent = 'API: offline'
  }
}

async function loadTickets() {
  const body = $('tickets')
  try {
    const res = await fetch('/api/tickets')
    if (!res.ok) throw new Error(`API ตอบ ${res.status}`)
    const tickets = await res.json()
    body.replaceChildren(...tickets.map((t) => {
      const tr = document.createElement('tr')
      tr.append(cell(t.id), cell(t.customer), cell(t.device), cell(t.issue), cell(statusLabel[t.status] ?? t.status))
      return tr
    }))
    $('count').textContent = `(${tickets.length})`
    $('error').hidden = true
  } catch (err) {
    body.replaceChildren()
    $('count').textContent = ''
    $('error').textContent = `โหลดรายการงานซ่อมไม่ได้: ${err.message}`
    $('error').hidden = false
  }
}

$('new-ticket').addEventListener('submit', async (event) => {
  event.preventDefault()
  const form = event.target
  const payload = Object.fromEntries(new FormData(form))
  const res = await fetch('/api/tickets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (res.ok) form.reset()
  await loadTickets()
})

loadVersion()
loadTickets()
