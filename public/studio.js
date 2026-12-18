import {lines} from './sound.js'
import {archive,download} from './export.js'
import {$,safe,arab} from './ui.js'
const picker=$('#lines'),player=$('audio'),keys=Object.keys(lines),takes=new Map()
let recording,link
picker.innerHTML=keys.map((k,i)=>'<option value="'+k+'">'+(i+1)+' · '+safe(k)+' · '+safe(lines[k].slice(0,28))+'</option>').join('')
function show(){
 const str=lines[picker.value]
 $('#script').innerHTML=/[\u0600-\u06ff]/.test(str)?arab(str):safe(str)
 const take=takes.get(picker.value)
 if(link)URL.revokeObjectURL(link)
 if(take){link=URL.createObjectURL(take.blob);player.src=link}else{player.removeAttribute('src');player.load()}
 $('#save').disabled=!takes.size;$('#status').textContent=takes.size+' rekaman siap diunduh.'
}
function lock(on){for(const el of [picker,$('#next'),$('#prev'),$('#save')])el.disabled=on}
picker.onchange=show
$('#prev').onclick=()=>{picker.selectedIndex=(picker.selectedIndex+keys.length-1)%keys.length;show()}
$('#next').onclick=()=>{picker.selectedIndex=(picker.selectedIndex+1)%keys.length;show()}
$('#rec').onclick=async()=>{
 if(recording?.state==='recording')return recording.stop()
 let stream
 try{
  player.pause();lock(true);$('#rec').disabled=true
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  const r=new MediaRecorder(stream),chunks=[],id=picker.value;recording=r
  r.ondataavailable=e=>chunks.push(e.data)
  r.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   const suffix=r.mimeType.includes('mp4')?'m4a':r.mimeType.includes('ogg')?'ogg':'webm'
   const blob=new Blob(chunks,{type:r.mimeType})
   if(blob.size)takes.set(id,{blob,suffix})
   $('#rec').textContent='Rekam';lock(false);show()
  }
  r.start();$('#status').textContent='Merekam hingga 15 detik…';$('#rec').textContent='Berhenti'
  setTimeout(()=>{if(r.state==='recording')r.stop()},15000)
 }catch{stream?.getTracks().forEach(t=>t.stop());lock(false);$('#status').textContent='Mikrofon tidak tersedia. Periksa izin browser dan HTTPS.'}finally{$('#rec').disabled=false}
}
$('#save').onclick=async()=>{
 const files={}
 for(const [id,t] of takes)files[id+'.'+t.suffix]=new Uint8Array(await t.blob.arrayBuffer())
 download(archive(files),'Rekaman-Piko.zip')
}
show()
