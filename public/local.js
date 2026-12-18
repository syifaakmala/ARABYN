import {execute} from './core.js'
const prefix='piko-simulasi-1'
const load=()=>JSON.parse(localStorage.getItem(prefix)||'[]')
const write=rows=>localStorage.setItem(prefix,JSON.stringify(rows))
export const demo={
 local:true,pepper:'contoh-lokal',limit(){},
 id:k=>load().find(x=>x.id===k),login:k=>load().find(x=>x.login===k),kids:k=>load().filter(x=>x.owner===k),
 add(row){if(this.login(row.login))throw Error('Akun sudah ada.');write([...load(),row])},
 save(row){const rows=load(),i=rows.findIndex(x=>x.id===row.id&&x.rev===row.rev)
 if(i<0)throw Error('Data berubah. Muat ulang.');row.rev++;rows[i]=row;write(rows)}
}
export async function local(action,body){
 let teacher=load().find(x=>x.data.role==='t')
 if(!teacher){
  const r=await execute(demo,null,'teacher',{name:'Guru Demo',login:'guru@piko.test',secret:'PikoDemo!'})
  teacher=r.reply.user
 }
 if(action==='sample'){
  const demoTeacher=demo.login('t|guru@piko.test')
  const role=body.who
  let account=role==='t'?demoTeacher:demo.login('s|piko.contoh')
  if(!account&&role==='s'){
   const room=demoTeacher.data.classes.find(c=>!c.off)
   if(!room)throw Error('Aktifkan satu kelas contoh dulu.')
   await execute(demo,null,'student',{teacher:demoTeacher.id,room:room.id,name:'Murid Contoh',login:'piko.contoh',secret:'1357'})
   account=demo.login('s|piko.contoh')
  }
  if(!account||account.owner&&account.owner!==demoTeacher.id)throw Error('Akun contoh tidak tersedia.')
  sessionStorage.setItem('piko-demo-session',JSON.stringify({id:account.id,stamp:account.data.stamp}))
  action='me'
 }
 const session=JSON.parse(sessionStorage.getItem('piko-demo-session')||'null')
 const result=await execute(demo,session,action,body)
 if('session' in result)sessionStorage.setItem('piko-demo-session',JSON.stringify(result.session))
 return {...result.reply,defaultTeacher:teacher.id}
}
