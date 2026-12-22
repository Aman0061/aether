const limits = { name: 100, phone: 40, email: 254, type: 150, details: 2000 }

const labels = {
  RU: { title: 'Новая заявка с сайта!', name: 'Имя', phone: 'Телефон', email: 'Email', type: 'Тип объекта', details: 'Детали', missing: 'Не указано' },
  EN: { title: 'New inquiry from website!', name: 'Name', phone: 'Phone', email: 'Email', type: 'Property type', details: 'Details', missing: 'Not specified' },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = req.body
  if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body), 'utf8') > 8192) {
    return res.status(400).json({ error: 'Invalid request' })
  }

  // A hidden field catches simple form-filling bots without interrupting visitors.
  if (typeof body.website === 'string' && body.website.trim()) {
    return res.status(200).json({ success: true })
  }

  const fields = {}
  for (const [key, maxLength] of Object.entries(limits)) {
    const value = body[key] ?? ''
    if (typeof value !== 'string' || value.length > maxLength) {
      return res.status(400).json({ error: 'Invalid request' })
    }
    fields[key] = value.trim()
  }
  if (!fields.name || !fields.phone) {
    return res.status(400).json({ error: 'Name and phone are required' })
  }

  const token = process.env.TG_BOT_TOKEN
  const chatId = process.env.TG_CHAT_ID
  if (!token || !chatId) {
    return res.status(500).json({ error: 'Message service unavailable' })
  }

  const t = labels[body.lang === 'EN' ? 'EN' : 'RU']
  const text = `🔔 ${t.title}\n\n👤 ${t.name}: ${fields.name}\n📱 ${t.phone}: ${fields.phone}\n📧 ${t.email}: ${fields.email || t.missing}\n🏠 ${t.type}: ${fields.type || t.missing}\n\n📝 ${t.details}:\n${fields.details || t.missing}`

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    if (!response.ok) {
      console.error('Telegram rejected a message:', response.status)
      return res.status(502).json({ error: 'Message service unavailable' })
    }
    return res.status(200).json({ success: true })
  } catch {
    console.error('Telegram request failed')
    return res.status(502).json({ error: 'Message service unavailable' })
  }
}
