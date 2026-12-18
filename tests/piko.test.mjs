import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {execute} from '../public/core.js'
import {book,quiz,games,measure} from '../public/lesson.js'
import {excel} from '../public/export.js'
const memory=()=>{
 const records=new Map()
 return {local:true,pepper:'test',limit(){},id:k=>structuredClone(records.get(k)),login:k=>structuredClone([...records.values()].find(x=>x.login===k)),kids:k=>structuredClone([...records.values()].filter(x=>x.owner===k)),add(u){records.set(u.id,structuredClone(u))},save(u){this.add(u)}}
}
test('Semua paket soal dan ilustrasi',()=>{
 assert.equal(book.length,6);assert.equal(games.length,50)
 for(const g of games){
  const qs=quiz(g.id)
  assert.ok(qs.length>=2)
  for(const q of qs){
   if(typeof q.word[2]==='number'&&q.type!=='dialog')assert.ok(existsSync('public/art/'+q.word[2]+'.jpg'))
   if(['listen','read','pop','dialog','tool','fruit','paint'].includes(q.type))assert.ok(q.pool.length>=2)
  }
  const m=measure(g.id,qs.map(()=>[]))
  assert.equal(m.score,100);assert.equal(m.errors,0)
 }
})
test('Dua soal salah dengan tiga percobaan salah',()=>{
 const x=measure(7,[[],[],['a','b'],[],[],[],['c'],[],[],[]])
 assert.equal(x.missed,2);assert.equal(x.errors,3);assert.equal(x.score,80)
})
test('Kelas, penugasan, catatan, pemisahan guru, ganti PIN dan pemulihan',async()=>{
 const db=memory(),exec=(s,a,b)=>execute(db,s,a,b)
 const key=crypto.randomUUID(),password=crypto.randomUUID(),t={login:'test@example.invalid',name:'Guru uji',secret:password}
 const {session:T,reply:r}=await exec(null,'teacher',t)
 const U=(await exec(null,'teacher',{...t,login:'guru2@example.invalid'})).session
 assert.ok(r.code);assert.equal(r.user.hash,undefined)
 assert.deepEqual(r.user.classes.map(c=>c.label),['1A','1B','1C'])
 const room=(await exec(T,'roomAdd',{label:'1D'})).reply.selected
 await exec(T,'rename',{room,label:'1E'})
 const rooms=async()=> (await exec(null,'rooms',{teacher:T.id})).reply.rooms
 assert.equal((await rooms()).at(-1).label,'1E')
 await exec(T,'archive',{room});assert.equal((await rooms()).length,3)
 await exec(T,'restore',{room});assert.equal((await rooms()).length,4)
 await assert.rejects(()=>exec(U,'archive',{room}))
 const profile={login:'muridcontoh',name:'Murid Uji',teacher:T.id,room,secret:'2025'}
 const S=(await exec(null,'student',profile)).session
 await assert.rejects(()=>exec(null,'student',profile))
 await exec(S,'avatar',{avatar:104})
 await exec(T,'task',{room,title:'Coba',level:0})
 const task=(await exec(S,'me')).reply.room.tasks[0].key
 const attempt={task,level:0,key,wrong:[['a','b'],[],[],[],[]]}
 await exec(T,'lock',{room,world:0})
 await assert.rejects(()=>exec(S,'finish',attempt))
 await exec(T,'lock',{room,world:0})
 await exec(S,'finish',attempt);await exec(S,'finish',attempt)
 const kids=(await exec(T,'me')).reply.kids
 assert.equal(kids[0].hash,undefined);assert.equal(kids[0].runs.length,1);assert.equal(kids[0].runs[0].score,80)
 const grade={student:S.id,key,mark:87,note:'Bagus'}
 await assert.rejects(()=>exec(U,'grade',grade))
 await assert.rejects(()=>exec(S,'grade',grade))
 await exec(T,'grade',grade)
 assert.equal((await exec(S,'me')).reply.user.runs[0].mark,87)
 await exec(T,'resetPin',{student:S.id,secret:'2026'})
 assert.equal((await exec(S,'me')).reply.user,undefined)
 await assert.rejects(()=>exec(null,'login',{...profile,role:'s'}))
 assert.equal((await exec(null,'login',{...profile,role:'s',secret:'2026'})).reply.user.name,profile.name)
 const replacement={...t,secret:crypto.randomUUID(),code:r.code}
 await exec(null,'recover',replacement)
 await assert.rejects(()=>exec(null,'recover',replacement))
 assert.equal((await exec(T,'me')).reply.user,undefined)
})
test('Berkas Excel berformat ZIP dengan teks aman',async()=>{
 const data=new Uint8Array(await excel([['Nama','Nilai'],['=contoh',71]]).arrayBuffer())
 assert.equal(data[0],80);assert.equal(data[1],75);assert.match(new TextDecoder().decode(data),/inlineStr/)
})
