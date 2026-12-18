import {createHmac,timingSafeEqual} from 'node:crypto'
import {execute} from '../public/core.js'
const {SUPABASE_URL:base,SUPABASE_SECRET_KEY:key,PIKO_SECRET:secret}=process.env
const configured=!!(base&&key&&secret?.length>=32)
const demo=!base&&!key&&!secret
const sign=x=>createHmac('sha256',secret).update(x).digest('hex')
const expires=8*3600
function token(s){
 const raw=Buffer.from(JSON.stringify({...s,exp:Date.now()+expires*1000})).toString('base64url')
 return raw+'.'+sign(raw)
}
function parse(cookie){
 try{
  const [raw,sig]=(cookie.match(/(?:^|;\s*)piko=([^;]+)/)?.[1]||'').split('.')
  if(!sig||!timingSafeEqual(Buffer.from(sign(raw)),Buffer.from(sig)))return null
  const s=JSON.parse(Buffer.from(raw,'base64url').toString())
  return s.exp>Date.now()?s:null
 }catch{return null}
}
async function request(path,body,method=body?'POST':'GET'){
 const headers={apikey:key,'Content-Type':'application/json',Prefer:'return=representation'}
 if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key
 let res
 try{res=await fetch(base.replace(/\/$/,'')+'/rest/v1/'+path,{method,headers,body:body&&JSON.stringify(body),signal:AbortSignal.timeout(10000)})}
 catch{throw Error('Database tidak terjangkau. Coba lagi.')}
 if(!res.ok)throw Error(res.status===409?'Akun sudah ada.':'Database belum siap. Periksa SQL dan pengaturan server.')
 return res.json()
}
function db(ip){
 return {
  pepper:secret,
  async limit(login,action){
   const loginAction=['recover','login'].includes(action)
   for(const [id,max_count] of [['ip'+ip,loginAction?150:80],[(loginAction?'auth':'reg')+login,loginAction?12:5]]){
    if(!await request('rpc/piko_limit',{bucket:sign(id),max_count}))throw Error('Terlalu banyak percobaan. Tunggu 15 menit.')
   }
  },
  async id(id){return (await request('piko_accounts?id=eq.'+id))[0]},
  async login(login){return (await request('piko_accounts?login=eq.'+encodeURIComponent(login)))[0]},
  async kids(owner){
   const all=[]
   for(let offset=0;;offset+=200){
    const rows=await request('piko_accounts?owner=eq.'+owner+'&order=id&limit=200&offset='+offset)
    all.push(...rows)
    if(rows.length<200)return all
   }
  },
  add:u=>request('piko_accounts',u),
  async save(u){
   const updated=await request('piko_accounts?id=eq.'+u.id+'&rev=eq.'+u.rev,{data:u.data,rev:u.rev+1},'PATCH')
   if(!updated.length)throw Error('Data berubah. Muat ulang dan coba lagi.')
   u.rev++
  }
 }
}
export default async function handler(req,res){
 res.setHeader('Content-Type','application/json; charset=utf-8')
 res.setHeader('Cache-Control','private, no-store')
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data))}
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||req.headers['x-piko']!=='1')return send(405,{error:'Metode tidak tersedia.'})
 if(req.headers['sec-fetch-site']==='cross-site')return send(403,{error:'Gunakan alamat aplikasi.'})
 if(!configured&&!demo)return send(503,{error:'Lengkapi tiga variabel server di Vercel sebelum masuk.'})
 try{
  const {action,body}=typeof req.body==='string'?JSON.parse(req.body):req.body
  if(action==='config')return send(200,{demo,defaultTeacher:process.env.PIKO_GURU_DEFAULT||''})
  if(demo)return send(400,{error:'Gunakan demo pada perangkat ini.'})
  if(JSON.stringify(body||{}).length>60000)return send(413,{error:'Isian terlalu panjang.'})
  const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'local').split(',')[0]
  const result=await execute(db(ip),parse(req.headers.cookie||''),action,body)
  if('session' in result){
    const s=result.session
    res.setHeader('Set-Cookie','piko='+(s?token(s):'')+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+(s?expires:0)+(process.env.VERCEL?'; Secure':''))
  }
  return send(200,result.reply)
 }catch(e){return send(400,{error:e instanceof TypeError?'Data tidak valid.':e.message})}
}
