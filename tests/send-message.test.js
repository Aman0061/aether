import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/send-message.js'

const originalFetch = globalThis.fetch
const originalToken = process.env.TG_BOT_TOKEN
const originalChat = process.env.TG_CHAT_ID

after(() => {
  globalThis.fetch = originalFetch
  if (originalToken === undefined) delete process.env.TG_BOT_TOKEN
  else process.env.TG_BOT_TOKEN = originalToken
  if (originalChat === undefined) delete process.env.TG_CHAT_ID
  else process.env.TG_CHAT_ID = originalChat
})

async function request(body, method = 'POST') {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value },
    status(code) { this.statusCode = code; return this },
    json(data) { this.data = data; return this },
  }
  await handler({ method, body }, res)
  return res
}

test('accepts a valid inquiry and preserves special characters as plain text', async () => {
  process.env.TG_BOT_TOKEN = 'test-token'
  process.env.TG_CHAT_ID = 'test-chat'
  let sent
  globalThis.fetch = async (_url, options) => {
    sent = JSON.parse(options.body)
    return { ok: true }
  }
  const res = await request({ name: 'Аман', phone: '+996 555 123456', details: 'A < B & C', lang: 'RU' })
  assert.equal(res.statusCode, 200)
  assert.match(sent.text, /A < B & C/)
  assert.equal(sent.parse_mode, undefined)
})

test('rejects malformed and excessive input without contacting Telegram', async () => {
  let called = false
  globalThis.fetch = async () => { called = true; return { ok: true } }
  assert.equal((await request({ name: ' ', phone: '123' })).statusCode, 400)
  assert.equal((await request({ name: 'A', phone: '123', details: 'x'.repeat(2001) })).statusCode, 400)
  assert.equal((await request({ name: {}, phone: '123' })).statusCode, 400)
  assert.equal((await request({}, 'GET')).statusCode, 405)
  assert.equal(called, false)
})

test('silently ignores a filled honeypot', async () => {
  let called = false
  globalThis.fetch = async () => { called = true; return { ok: true } }
  assert.equal((await request({ website: 'spam' })).statusCode, 200)
  assert.equal(called, false)
})

test('returns an error when Telegram rejects the request', async () => {
  process.env.TG_BOT_TOKEN = 'test-token'
  process.env.TG_CHAT_ID = 'test-chat'
  globalThis.fetch = async () => ({ ok: false, status: 500 })
  assert.equal((await request({ name: 'A', phone: '123' })).statusCode, 502)
})
