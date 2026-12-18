import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
// Model PostgREST in memory, no network or credentials required.
test('Fungsi server, sesi terpisah, dan pertukaran data via adaptor REST',async()=>{
 process.env.SUPABASE_URL='https://memory.invalid'
 process.env.SUPABASE_SECRET_KEY=randomBytes(24).toString('hex')
 process.env.PIKO_SECRET=randomBytes(32).toString('hex')
 const db=new Map(),nativeFetch=globalThis.fetch
 const result=body=>new Response(JSON.stringify(body))
 globalThis.fetch=async (url,options)=>{
  const u=new URL(url)
  assert.equal(u.hostname,'memory.invalid')
  assert.equal(options.headers.apikey,process.env.SUPABASE_SECRET_KEY)
  if(u.pathname.endsWith('piko_limit'))return result(true)
  const data=options.body?JSON.parse(options.body):null
  if(options.method==='POST'){db.set(data.id,data);return result([data])}
  const rows=[...db.values()].filter(r=>[...u.searchParams].every(([key,v])=>!v.startsWith('eq.')||String(r[key])===v.slice(3)))
  if(options.method==='PATCH')for(const x of rows)Object.assign(x,data)
  return result(rows)
 }
 try{
  const {default:api}=await import('../api/piko.js')
  async function post(action,body={},cookie=''){
   let c='',o
   const res={setHeader(k,v){if(k==='Set-Cookie')c=v.split(';')[0]},end(s){o=JSON.parse(s)}}
   await api({method:'POST',headers:{'content-type':'application/json','x-piko':'1',cookie},body:{action,body}},res)
   assert.equal(res.statusCode,200,o.error)
   assert.ok(!JSON.stringify(o).includes('"hash"'))
   return {...o,cookie:c}
  }
  assert.equal((await post('config')).demo,false)
  const profile={name:'Pengajar Simulasi',login:'tes+kelas@example.invalid',secret:randomBytes(15).toString('hex')}
  const teacher=await post('teacher',profile)
  const logged=await post('login',{...profile,role:'t'})
  assert.equal(teacher.user.id,logged.user.id)
  const rooms=await post('rooms',{teacher:teacher.user.id})
  const child=await post('student',{teacher:teacher.user.id,room:rooms.rooms[0].id,name:'Murid Contoh',login:'anakcontoh',secret:'1829'})
  assert.equal(child.user.role,'s')
  await post('finish',{level:0,key:crypto.randomUUID(),wrong:[['a','b'],[],[],[],[]]},child.cookie)
  const snapshot=await post('me',{},teacher.cookie)
  assert.equal(snapshot.kids[0].runs[0].errors,2)
  const out=await post('logout',{},child.cookie)
  assert.equal((await post('me',{},out.cookie)).user,undefined)
 }finally{globalThis.fetch=nativeFetch}
})
