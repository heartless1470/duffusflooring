import { createHmac } from 'node:crypto'
import { list, put } from '@vercel/blob'

// Never send from Preview, local development, a visitor-supplied destination, or
// an incomplete production setup. No secrets or enquiry fields are logged.
export function getWhatsAppConfig(env = process.env) {
  if (env.VERCEL_ENV !== 'production' || env.DUFFUS_WHATSAPP_ENABLED !== 'true') return null
  const { DUFFUS_WHATSAPP_TOKEN: token, DUFFUS_WHATSAPP_PHONE_ID: phoneId,
    DUFFUS_WHATSAPP_OWNER: owner, DUFFUS_WHATSAPP_TEMPLATE: template,
    DUFFUS_WHATSAPP_API_VERSION: version, DUFFUS_WHATSAPP_DEDUPE_SECRET: dedupeSecret,
    BLOB_READ_WRITE_TOKEN: blobToken } = env
  const limit = Number(env.DUFFUS_WHATSAPP_DAILY_LIMIT)
  if (!token || !blobToken || !/^\d{6,25}$/.test(phoneId||'') ||
    !/^\d{8,15}$/.test(owner||'') || !/^[a-z0-9_]+$/.test(template||'') ||
    !/^v\d+\.\d+$/.test(version||'') || !dedupeSecret || dedupeSecret.length<32 ||
    !Number.isInteger(limit) || limit<1 || limit>10) return null
  return {token,phoneId,owner,template,version,dedupeSecret,blobToken,limit}
}
const field = (value,max,fallback='Not provided') => {
  // Meta's template parameters are single-line; strip control characters.
  const s = String(value||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim()
  const chars = Array.from(s)
  return chars.length>max ? chars.slice(0,max-1).join('')+'…' : s||fallback
}
export function templatePayload(entry, config) {
  return {
    messaging_product:'whatsapp', recipient_type:'individual', to:config.owner, type:'template',
    template: {name:config.template,language:{code:'en_US'},components:[{
      type:'body', parameters:[
        field(entry.name,65),field(entry.phone,35),field(entry.email,100),
        field(entry.service,70),field(entry.message,400),field(entry.id,75)
      ].map(text=>({type:'text',text}))
    }]}
  }
}

const stamp = date => new Intl.DateTimeFormat('en-CA', {timeZone:'America/Jamaica',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)

// Create-only private blobs provide an attempt budget shared across instances.
// A duplicate/ambiguous reservation fails closed instead of retrying a send.
// The quota is intentionally conservative: a failed attempt still uses a slot.
export async function reserveAlert(entry, config, {listFn=list,putFn=put,now=new Date(),signal}={}) {
  const day=stamp(now)
  const prefix=`duffus-flooring/whatsapp-guard/${day}/slots/`
  const existing=await listFn({prefix,limit:config.limit+1,token:config.blobToken,abortSignal:signal})
  if (existing.hasMore) return false
  const occupied=new Set(existing.blobs.map(blob=>blob.pathname))
  const available=Array.from({length:config.limit},(_,i)=>prefix+(i+1)+'.txt').find(p=>!occupied.has(p))
  if(!available) return false
  const options={token:config.blobToken,access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'text/plain',abortSignal:signal}
  await putFn(available,'reserved',options)
  // A keyed digest of normalized enquiry fields prevents exact repeats on the
  // same day without putting contact details or raw message text in blob paths.
  const digest=createHmac('sha256',config.dedupeSecret).update(JSON.stringify([
    String(entry.email||'').trim().toLowerCase(),field(entry.name,100),
    field(entry.phone,60),field(entry.service,120),field(entry.message,2000)
  ])).digest('hex')
  await putFn(`duffus-flooring/whatsapp-guard/${day}/dedupe/${digest}.txt`,'reserved',options)
  return true
}

// Best-effort notification after existing form storage succeeds. A WhatsApp API
// acceptance is not a delivery receipt. No automatic retries after an ambiguous
// timeout or failure, to avoid duplicates and unexpected paid messages.
export async function notifyOwner(entry, {env=process.env,fetchFn=fetch,reserveFn=reserveAlert}={}) {
  const config=getWhatsAppConfig(env)
  if(!config) return 'disabled'
  try {
    const signal=AbortSignal.timeout(5000)
    if (!await reserveFn(entry,config,{signal})) return 'limited'
    const response=await fetchFn(`https://graph.facebook.com/${config.version}/${config.phoneId}/messages`,{
      method:'POST',headers:{Authorization:`Bearer ${config.token}`, 'Content-Type':'application/json'},
      body:JSON.stringify(templatePayload(entry,config)),signal
    })
    if(!response.ok) return 'rejected'
    const payload=await response.json()
    return typeof payload?.messages?.[0]?.id==='string'?'accepted':'unconfirmed'
  } catch {
    return 'unconfirmed'
  }
}
