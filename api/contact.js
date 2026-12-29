import { createHandler, getCollection, readJsonBody, setCollection, uid } from './_lib/store.js'
import { notifyOwner } from './_lib/whatsapp.js'

export function makeContactHandler({getMessages=getCollection, saveMessages=setCollection, notify=notifyOwner, readBody=readJsonBody}={}) {
  return async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const body = await readBody(req)
  if (!body || typeof body.name !== 'string' || !body.name.trim() || typeof body.email !== 'string' || !body.email.trim() || typeof body.message !== 'string' || !body.message.trim()) {
    return res.status(400).json({ error: 'Name, email, and message are required' })
  }

  const messages = await getMessages('messages')
  const entry = {
    id: uid('message'),
    name: String(body.name).slice(0, 100),
    email: String(body.email).slice(0, 200),
    phone: String(body.phone || '').slice(0, 60),
    service: String(body.service || '').slice(0, 120),
    message: String(body.message).slice(0, 2000),
    status: 'New',
    read: false,
    createdAt: new Date().toISOString()
  }
  messages.push(entry)
  await saveMessages('messages', messages)
  // The lead is already safely stored; do not fail the customer's submission
  // if notifications are disabled, limited or unavailable.
  try {
    const result = await notify(entry)
    if (result !== 'disabled') console.info('[contact notification]', result)
  } catch { console.warn('[contact notification] unavailable') }
  return res.status(200).json({ ok: true })
  }
}

export default createHandler(makeContactHandler())
