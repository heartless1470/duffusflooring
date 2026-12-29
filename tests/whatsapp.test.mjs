import test from 'node:test'
import assert from 'node:assert/strict'
import {notifyOwner, getWhatsAppConfig, templatePayload, reserveAlert} from '../api/_lib/whatsapp.js'
import {makeContactHandler} from '../api/contact.js'

const env={VERCEL_ENV:'production',DUFFUS_WHATSAPP_ENABLED:'true',DUFFUS_WHATSAPP_TOKEN:'synthetic',DUFFUS_WHATSAPP_PHONE_ID:'123456789',DUFFUS_WHATSAPP_OWNER:'18765550100',DUFFUS_WHATSAPP_TEMPLATE:'duffus_new_enquiry',DUFFUS_WHATSAPP_API_VERSION:'v27.0',DUFFUS_WHATSAPP_DEDUPE_SECRET:'s'.repeat(32),DUFFUS_WHATSAPP_DAILY_LIMIT:'2',BLOB_READ_WRITE_TOKEN:'synthetic'}
const entry={id:'message_test',name:'Test Customer',email:'test@example.invalid',phone:'8765550101',service:'Hardwood Installation',message:'Synthetic enquiry only',to:'18765550999'}
test('disabled default, incomplete config, and preview cannot call provider',async()=>{
 for(const e of [{}, {...env,VERCEL_ENV:'preview'}, {...env,DUFFUS_WHATSAPP_ENABLED:'false'}, {...env,DUFFUS_WHATSAPP_DAILY_LIMIT:'100'}, {...env,DUFFUS_WHATSAPP_DEDUPE_SECRET:''}]){
  assert.equal(await notifyOwner(entry,{env:e,reserveFn:()=>assert.fail('unexpected storage'),fetchFn:()=>assert.fail('unexpected send')}),'disabled')
 }
})
test('recipient fixed to server configuration and bounded template fields',()=>{
 const p=templatePayload({...entry,message:'abc\n'+'x'.repeat(2000)},getWhatsAppConfig(env))
 assert.equal(p.to,'18765550100');assert.equal(p.template.components[0].parameters.length,6);assert.match(p.template.components[0].parameters[4].text,/…$/);assert.ok(p.template.components[0].parameters[4].text.length<=400);assert.ok(!p.template.components[0].parameters[4].text.includes('\n'))
})
test('successful provider acceptance and bounded failure behavior',async()=>{
 let requests=0
 const status=await notifyOwner(entry,{env,reserveFn:async()=>true,fetchFn:async(url,opts)=>{requests++;assert.equal(new URL(url).host,'graph.facebook.com');assert.equal(JSON.parse(opts.body).to,env.DUFFUS_WHATSAPP_OWNER);return {ok:true,json:async()=>({messages:[{id:'mock-id'}]})}}})
 assert.equal(status,'accepted');assert.equal(requests,1)
 assert.equal(await notifyOwner(entry,{env,reserveFn:async()=>false,fetchFn:()=>assert.fail()}),'limited')
 assert.equal(await notifyOwner(entry,{env,reserveFn:async()=>true,fetchFn:async()=>({ok:false})}),'rejected')
 assert.equal(await notifyOwner(entry,{env,reserveFn:async()=>true,fetchFn:async()=>{throw Error('timeout')}}),'unconfirmed')
})
test('shared attempt budget and create-only duplicate protection in synthetic store',async()=>{
 const map=new Map()
 const listFn=async({prefix})=>({blobs:[...map.keys()].filter(p=>p.startsWith(prefix)).map(pathname=>({pathname})),hasMore:false})
 const putFn=async(path,body,opts)=>{assert.equal(opts.allowOverwrite,false);assert.equal(opts.access,'private');if(map.has(path))throw Error('already exists');map.set(path,body)}
 const config=getWhatsAppConfig(env)
 const opts={listFn,putFn,now:new Date('2026-12-29T19:00:00Z')}
 const results=await Promise.allSettled([reserveAlert(entry,config,opts),reserveAlert(entry,config,opts)])
 assert.equal(results.filter(x=>x.status==='fulfilled'&&x.value).length,1)
 await assert.rejects(()=>reserveAlert(entry,config,opts))
 assert.equal(await reserveAlert({...entry,message:'Different'},config,opts),false)
 assert.ok([...map.keys()].every(p=>!p.includes('@')&&!p.includes(entry.phone)))
})
test('existing form saves before notification; notification failure does not lose enquiry',async()=>{
 let order=[],returned
 const handler=makeContactHandler({getMessages:async()=>[],saveMessages:async(_,messages)=>{order.push('save');assert.equal(messages[0].email,entry.email)},readBody:async()=>entry,notify:async()=>{order.push('notify');throw Error('mock')}})
 const res={status(n){returned=n;return this},json(b){assert.deepEqual(b,{ok:true})}}
 await handler({method:'POST'},res);assert.deepEqual(order,['save','notify']);assert.equal(returned,200)
 const notSaved=makeContactHandler({getMessages:async()=>[],saveMessages:async()=>{throw Error('storage')},readBody:async()=>entry,notify:()=>assert.fail('cannot notify without saving')})
 await assert.rejects(()=>notSaved({method:'POST'},res))
})
