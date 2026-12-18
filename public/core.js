// Semua izin dan mutasi dijalankan di fungsi server saat database aktif.
// Dalam demo, adaptor lokal memakai aturan yang sama dan data simulasi saja.
import {measure,games,avatars} from './lesson.js'
const uid=()=>crypto.randomUUID()
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')
const enc=new TextEncoder()
const requireOk=(x,msg='Tidak diizinkan.')=>{if(!x)throw Error(msg)}
function str(x,n=80,min=1){
 requireOk(typeof x==='string' && x.trim().length>=min && x.trim().length<=n && !/[\x00-\x1f]/.test(x),'Isian belum sesuai. Periksa lagi, ya.')
 return x.trim()
}
function nameKey(role,value){
 const s=str(value,role==='t'?160:30,3).toLowerCase()
 requireOk(role==='t'?/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s):/^[a-z0-9_.-]{3,30}$/.test(s),role==='t'?'Periksa kembali alamat email.':'Pakai 3–30 huruf, angka, titik, garis atau garis bawah tanpa spasi.')
 return role+'|'+s
}
function pass(role,s){
 requireOk(typeof s==='string'&&(role==='t'?s.length>=8&&s.length<=150:/^\d{4}$/.test(s)),role==='t'?'Kata sandi minimal 8 karakter.':'PIN harus 4 angka.')
 return s
}
async function derive(db,secret,salt){
 const raw=await crypto.subtle.importKey('raw',enc.encode(secret+'|'+db.pepper),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:db.local?80000:600000,hash:'SHA-256'},raw,256))
}
async function credentials(db,role,secret){
 const salt=uid()
 return {salt,hash:await derive(db,pass(role,secret),salt),stamp:uid()}
}
function equal(a,b){
 let diff=a.length^b.length
 for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i)
 return diff===0
}
function safe(user){
 const {hash,salt,stamp,recovery,...visible}=user.data
 return {id:user.id,username:user.login.slice(2),...visible}
}
const classInfo=label=>({id:uid(),label,off:false,locks:[],tasks:[]})
const isId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
export async function execute(db,session,action,b={}){
 let u,extra={}
 const signin=()=>{session={id:u.id,stamp:u.data.stamp}}
 if(action==='rooms'){
  const t=isId(b.teacher)?await db.id(b.teacher):null
  return {reply:{rooms:t?.data.role==='t'?t.data.classes.filter(c=>!c.off).map(({id,label})=>({id,label})):[]}}
 }
 if(action==='logout')return {reply:{},session:null}
 if(['teacher','student','login','recover'].includes(action)){
  const role=action==='teacher'||action==='recover'||(action==='login'&&b.role==='t')?'t':'s'
  const login=nameKey(role,b.login)
  await db.limit(login,action)
  const old=await db.login(login)
  if(action==='login'){
   const hash=await derive(db,pass(role,b.secret),old?.data.salt||uid())
   requireOk(old&&equal(hash,old.data.hash),'Akun atau sandi salah. Coba lagi.')
   u=old
  }else if(action==='recover'){
   const hash=await derive(db,str(b.code,60,16),old?.id||uid())
   requireOk(old&&equal(hash,old.data.recovery),'Email atau kode pemulihan keliru.')
   extra.code=uid()
   Object.assign(old.data,await credentials(db,'t',b.secret),{recovery:await derive(db,extra.code,old.id)})
   await db.save(old);u=old
  }else{
   requireOk(!old,role==='t'?'Email sudah terdaftar. Silakan masuk.':'Nama pengguna sudah dipakai. Coba '+login.slice(2,27)+Math.floor(100+Math.random()*900)+'.')
   const id=uid(),name=str(b.name,70,2)
   u={id,owner:null,login,rev:1,data:{role,name,...await credentials(db,role,b.secret)}}
   if(role==='t'){
    extra.code=uid()
    Object.assign(u.data,{classes:['1A','1B','1C'].map(classInfo),recovery:await derive(db,extra.code,id)})
   }else{
    const teacher=isId(b.teacher)?await db.id(b.teacher):null
    const room=teacher?.data.role==='t'&&teacher.data.classes.find(c=>c.id===b.room&&!c.off)
    requireOk(room,'Kelas belum tersedia. Buka tautan dari guru.')
    u.owner=teacher.id;Object.assign(u.data,{room:room.id,avatar:null,runs:[]})
   }
   await db.add(u)
  }
  signin()
 }else if(session?.id&&isId(session.id)){
  u=await db.id(session.id)
  if(!u||u.data.stamp!==session.stamp)u=null
 }
 if(!u){
  if(action==='me')return {reply:{},session:null}
  throw Error('Sesi berakhir. Masuk kembali, ya.')
 }
 const a=u.data
 if(a.role==='t'){
  if(action==='roomAdd'){
   const label=str(b.label,24)
   requireOk(!a.classes.some(c=>c.label.toLowerCase()===label.toLowerCase()&&!c.off),'Nama kelas ini sudah dipakai.')
   requireOk(a.classes.length<100,'Batas 100 kelas.')
   const c=classInfo(label);a.classes.push(c);extra.selected=c.id;await db.save(u)
  }else if(['rename','archive','restore','task','taskClose','lock'].includes(action)){
   const c=a.classes.find(c=>c.id===b.room)
   requireOk(c)
   if(['rename','restore'].includes(action)){
    const label=action==='rename'?str(b.label,24):c.label
    requireOk(!a.classes.some(o=>o!==c&&!o.off&&o.label.toLowerCase()===label.toLowerCase()),'Nama kelas aktif sudah dipakai.')
    c.label=label
    if(action==='restore')c.off=false
   }else if(action==='archive')c.off=true
   else if(action==='lock'){
    requireOk(Number.isInteger(b.world)&&b.world>=0&&b.world<=5)
    c.locks=c.locks.includes(b.world)?c.locks.filter(w=>w!==b.world):[...c.locks,b.world]
   }else if(action==='task'){
    requireOk(Number.isInteger(b.level)&&games[b.level]&&!c.off)
    requireOk(c.tasks.length<100,'Batas 100 tugas per kelas.')
    requireOk(!b.due||Number.isFinite(Date.parse(b.due)),'Batas waktu belum benar.')
    c.tasks.unshift({key:uid(),level:b.level,title:str(b.title,70),due:b.due?new Date(b.due).toISOString():null,closed:false})
   }else{
    const t=c.tasks.find(x=>x.key===b.key)
    requireOk(t);t.closed=!t.closed
   }
   await db.save(u)
  }else if(['resetPin','grade','move'].includes(action)){
   requireOk(isId(b.student))
   const child=await db.id(b.student)
   requireOk(child&&child.owner===u.id)
   if(action==='resetPin')Object.assign(child.data,await credentials(db,'s',b.secret))
   else if(action==='move'){
    requireOk(a.classes.some(c=>c.id===b.room&&!c.off))
    child.data.room=b.room
   }else{
    const r=child.data.runs.find(x=>x.key===b.key)
    requireOk(r&&Number.isFinite(b.mark)&&b.mark>=0&&b.mark<=100,'Nilai harus 0 sampai 100.')
    r.mark=b.mark;r.note=str(b.note||'',500,0)
   }
   await db.save(child)
  }else requireOk(['teacher','recover','login','me'].includes(action))
  extra.kids=(await db.kids(u.id)).map(safe)
 }else{
  const t=await db.id(u.owner),c=t?.data.classes.find(c=>c.id===a.room)
  requireOk(c,'Kelas belum tersedia. Hubungi guru.')
  if(action==='avatar'){
   requireOk(avatars.includes(b.avatar));a.avatar=b.avatar;await db.save(u)
  }else if(action==='finish'){
   const game=games[b.level]
   requireOk(!c.off&&Number.isInteger(b.level)&&game&&isId(b.key),'Kelas atau permainan tidak tersedia.')
   requireOk(game.l===8||!c.locks.includes(game.w),'Dunia sedang ditutup guru.')
   if(b.task){
    const t=c.tasks.find(x=>x.key===b.task)
    requireOk(t&&!t.closed&&t.level===b.level&&(!t.due||Date.now()<=Date.parse(t.due)),'Tugas sudah ditutup.')
   }
   if(!a.runs.some(x=>x.key===b.key)){
    const run={...measure(b.level,b.wrong),key:b.key,room:c.id,task:b.task||'',at:Date.now()}
    a.runs.unshift(run);await db.save(u)
   }
  }else requireOk(['student','login','me'].includes(action))
  extra.room=c;extra.teacher=u.owner
 }
 return {session,reply:{user:safe(u),...extra}}
}
