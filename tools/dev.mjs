import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
import api from '../api/piko.js'
const root=resolve('public')
const server=createServer(async(req,res)=>{
 try{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 if(p==='/api/piko'){
  let b='';req.setEncoding('utf8');for await(const buf of req){b+=buf;if(b.length>70000)throw Error()}
  req.body=b;return await api(req,res)
 }
 const f=resolve(root,'.'+(p==='/'?'/index.html':p))
 if(!f.startsWith(root+'/'))throw Error()
 const data=await readFile(f)
 res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.mp3':'audio/mpeg','.wav':'audio/wav','.webm':'audio/webm','.ogg':'audio/ogg','.m4a':'audio/mp4'})[extname(f)]||'application/octet-stream')
 res.end(data)
 }catch{res.writeHead(404).end('Tidak ditemukan')}
})
server.listen(Number(process.env.PORT)||3000,'0.0.0.0',()=>console.log('Local: http://localhost:'+server.address().port))
