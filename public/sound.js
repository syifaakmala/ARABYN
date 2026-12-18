import {book,dialogues,quiz} from './lesson.js'
export const lines={
 halo:'Hai! Aku Piko. Yuk, cari enam kristal ajaib bersamaku!',
 welcome:'Hore! Kamu datang! Pilih petualanganmu, yuk!',
 join:'Pilih kelasmu, lalu buat nama dan PIN, ya!',
 pin:'Ketuk empat angka rahasiamu!',
 avatar:'Kamu mau jadi siapa hari ini?',
 pass1:'Yeeay! Kamu hebat!',pass2:'Masyaallah! Pintar sekali!',pass3:'Hore, benar!',pass4:'Wah! Keren sekali!',
 try1:'Hampir! Coba sekali lagi, yuk!',try2:'Ups! Piko bantu, ya!',try3:'Dengar lagi, yuk. Kamu pasti bisa!',
 win:'Hore! Misi selesai! Tos dulu, yuk!',crystal:'Wah! Kristalnya ketemu! Terima kasih, Sahabat Piko!',
 next:'Siap? Yuk, kita mulai!',end:'Enam kristal sudah lengkap! Negeri kita kembali ceria!',
 listen:'Dengarkan dan pilih gambarnya!',read:'Mana tulisan yang cocok?',spell:'Susun dari kanan, ya!',memory:'Cari gambar dan kata yang cocok!',trace:'Yuk, tebalkan hurufnya!',fruit:'Tangkap buah pesanan Nadia!',pop:'Pecahkan balon yang tepat!',paint:'Pilih warna yang sesuai!',path:'Bantu Piko mengantar surat!',dialog:'Apa balasannya?',tool:'Apa alatnya?'
}
for(const [i,b] of book.entries()){lines['cerita'+i]=b[4];b[5].forEach(([s],j)=>lines['kata'+i+'_'+j]=s)}
dialogues.forEach(([p,r],i)=>{lines['tanya'+i]=p;lines['jawab'+i]=r})
quiz(12).forEach((q,i)=>lines['keluarga'+i]=q.prompt)
for(const b of book)for(const ch of b[2])lines['huruf'+ch.codePointAt(0)]=ch
const keys=Object.fromEntries(Object.entries(lines).map(([k,v])=>[v,k]))
export function speaker(){
 const levels={music:65,fx:85,narrator:100,arabic:100,off:false,...JSON.parse(localStorage.getItem('piko-audio')||'{}')}
 let ctx,bus,tick=0,world=0,duck=false,player,serial=0,musicTimer,cleanup,files=[]
 const synth=window.speechSynthesis
 fetch('/suara/list.json').then(x=>x.json()).then(x=>files=x).catch(()=>{})
 const patterns=[[0,4,7,12,9,7,4,2,5,9,12,14,12,9,7,4],[4,7,9,7,5,4,2,0,2,5,9,12,11,9,7,4],[7,7,9,12,7,4,5,9,14,12,9,5,7,4,2,4],[12,7,4,7,14,9,5,9,16,12,7,4,5,2,4,7],[0,2,4,7,12,11,9,7,9,5,7,4,5,2,4,0],[12,14,16,19,16,14,12,9,7,9,12,7,5,4,2,0]]
 function note(n,t,len,loud,type='sine',dest=ctx?.destination){
  if(!ctx||levels.off||!loud)return
  const o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+t
  o.frequency.value=261.63*2**(n/12);o.type=type
  g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(loud,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+len)
  o.connect(g);g.connect(dest);o.start(s);o.stop(s+len+.02)
 }
 function adjust(){
  if(bus)bus.gain.setTargetAtTime(levels.off?0:Math.min(levels.music,duck?25:100)/100,ctx.currentTime,.045)
 }
 function pulse(){
  if(!document.hidden&&!levels.off&&ctx.state==='running'){
   const j=tick%16,m=patterns[world%6][j],root=[0,-3,-7,-5][(tick>>2)%4]
   if(j%8!==7){note(m+5,0,.41,.13,'sine',bus);note(m+17,0,.15,.027,'triangle',bus)}
   if(j%2===0)note(root-7,0,.45,.11,'triangle',bus)
   else for(const n of [root+5,root+12])note(n,.02,.18,.038,'triangle',bus)
   if(j===6||j===14)note(m+7,.12,.17,.041,'sine',bus)
   tick++
  }
  musicTimer=setTimeout(pulse,[265,316,220,248,237,282][world%6])
 }
 function wake(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  if(!ctx){ctx=new Audio();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);adjust();pulse()}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function fx(kind='tap'){
  const m={tap:[9,14],ok:[7,12,16,19],no:[4,2],open:[0,7,12],coin:[14,21],win:[0,4,7,12,16,19,24]}[kind]||[8]
  m.forEach((v,i)=>note(v,i*(kind==='tap'?.04:.094),kind==='tap'?.12:.4,levels.fx*(kind==='tap'?.00085:.0024),'sine'))
 }
 function stop(){serial++;if(player){player.pause();player=null}clearTimeout(cleanup);synth?.cancel();duck=false;adjust()}
 function say(v){
  stop()
  if(levels.off||!v)return
  const k=Object.hasOwn(lines,v)?v:keys[v],s=lines[k]||v,ar=/[\u0600-\u06ff]/.test(s),vol=(ar?levels.arabic:levels.narrator)/100
  if(!vol)return
  const token=serial
  duck=true;adjust()
  const done=()=>{if(token===serial){duck=false;adjust()}}
  cleanup=setTimeout(done,11000)
  const fallback=()=>{
   if(!synth||token!==serial)return done()
   const utt=new SpeechSynthesisUtterance(s),base=ar?'ar':'id'
   const choices=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(base))
   const voice=choices.find(v=>/natural|google|female|gadis|hoda|fatima/i.test(v.name))||choices[0]
   utt.lang=ar?'ar-SA':'id-ID'
   if(voice){utt.voice=voice;utt.lang=voice.lang}
   utt.pitch=ar?1.08:1.29+Math.random()*.17
   utt.rate=ar?.79:(s.includes('!')?1.03:.92)
   utt.volume=vol;utt.onend=done;utt.onerror=done
   synth.speak(utt)
  }
  const file=files.find(x=>x.split('.')[0]===k)
  if(file){player=new Audio('/suara/'+file);player.volume=vol;player.onended=done;player.play().catch(fallback)}else fallback()
 }
 function save(){localStorage.setItem('piko-audio',JSON.stringify(levels));if(levels.off)stop();adjust()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {levels,wake,stop,save,fx,say,theme:w=>{world=w;tick=0},count:()=>files.length}
}
