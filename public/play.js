import {book,quiz,games,measure,bare} from './lesson.js'
import {$,img,arab,pic,btn,safe,head,frame,modal,close,toast,mix} from './ui.js'
const intents={listen:'Dengarkan, lalu pilih gambarnya!',read:'Apa bahasa Arabnya?',spell:'Susun huruf dari kanan ke kiri.',memory:'Pasangkan gambar dengan kata Arabnya.',trace:'Tebalkan semua bagian huruf.',fruit:'Ketuk buah yang dipesan Nadia!',pop:'Pecahkan balon yang tepat!',paint:'Pilih warna benda ini.',path:'Bantu Piko sampai ke rumah ٩.',dialog:'Pilih jawaban yang sesuai.',tool:'Alat mana yang diperlukan?'}
export function createGame({audio,get,home,world,finish}){
 let g,Q,at,wrong,key,task,items,tiles,pieces,chosen,deck,open,won,flipped,busy,matched,coverage,run,finished,token=0,hint=false
 function start(id,taskId=''){
  g=games[id]
  if(get().room.off)return toast('Kelas sedang diarsipkan.')
  if(id<48&&get().room.locks.includes(g.w))return toast('Dunia dikunci oleh guru.')
  Q=quiz(id);at=0;wrong=Q.map(()=>[]);key=crypto.randomUUID();task=taskId;run=null;finished=false;busy=false
  audio.theme(g.w)
  prepare()
 }
 const exit=()=>{token++;audio.stop();if(g.l===8||task)home();else world(g.w)}
 function prepare(){
  const q=Q[at];token++;hint=false;won=false;busy=false
  items=mix([q.word,...mix(q.pool).slice(0,q.type==='pop'||q.type==='fruit'?3:2)])
  if(q.type==='spell'){tiles=mix([...bare(q.word[0])]);chosen=[]}
  if(q.type==='memory'){
   deck=mix(Q.flatMap((_,i)=>[{i,kind:0},{i,kind:1}]));open=[];matched=new Set()
  }
  if(q.type==='path')items=[Q[0].word,Q[1].word,Q[2].word,Q[5].word,Q[4].word,Q[3].word,Q[6].word,Q[7].word,Q[8].word]
  draw()
  if(['listen','dialog','paint','fruit','pop','tool','path','trace'].includes(q.type))audio.say(q.prompt||q.word[0])
  else audio.say(q.type)
 }
 function content(q){
  const w=q.word
  const art=`<div class="focuspic">${pic(w[2],w[1])}</div>`
  if(won)return `<section class="success">${img(12,'Piko','mascot')}<h1>${q.type==='memory'?'Semua berpasangan!':'Hebat sekali!'}</h1>${q.type==='memory'?'':arab(w[0])+'<p>'+safe(w[1])+'</p>'}${btn('g:next',at+1===Q.length||q.type==='memory'?'Lihat hasil ➜':'Lanjut ➜','sun')}</section>`
  if(q.type==='memory')return `<div class="memory">${deck.map(({i,kind},n)=>{
   const w=Q[i].word,isOpen=open.includes(n)||matched.has(i)
   return btn('g:flip:'+n,isOpen?kind?arab(w[0]):pic(w[2]):'✦','card '+(isOpen?'up':'')+(matched.has(i)?' matched':''),'aria-label="Kartu '+(n+1)+'"')
  }).join('')}</div>`
  if(q.type==='trace')return `<div class="tracer"><canvas id="trace" width="600" height="350" aria-label="Tebalkan huruf ${w[0]}"></canvas><div class="row"><progress id="ink" max="100" value="0"></progress>${btn('g:clear','Ulangi')}${btn('g:check','Periksa','sun')}</div></div>`
  if(q.type==='spell')return `${art}<div class="assemble" dir="rtl">${[...bare(w[0])].map((x,i)=>`<span class="tile">${arab(tiles[chosen[i]]||'ـ')}</span>`).join('')}</div><div class="tiles">${tiles.map((x,i)=>btn('g:tile:'+i,arab(x),'tile',chosen.includes(i)?'disabled':'')).join('')}</div><p>${safe(w[1])}</p>`
  if(q.type==='path')return `<div class="prompt">✉️ ${arab(w[0])}</div><div class="pathgame">${items.map((x,i)=>{
   const idx=Q.findIndex(o=>o.word===x||o.word[1]===x[1])
   return btn('g:answer:'+i,idx===at-1?'🐦':x[2],idx<at?'stepped':'',idx<at?'disabled':'')
  }).join('')}</div>`
  const showText=['read','dialog','pop'].includes(q.type)
  const focus=['read','pop'].includes(q.type)?art:q.type==='paint'?pic(q.target):''
  const prompt=['read','pop'].includes(q.type)?safe(w[1]):arab(q.prompt||w[0])
  const repeat=btn('g:hear','🔊 Dengar','soft')
  return `<div class="prompt">${focus}<div>${prompt}</div>${repeat}</div>
  <div class="answers ${q.type}">${items.map((x,i)=>btn('g:answer:'+i,showText?arab(x[0]):pic(x[2],x[1]),'choice '+(hint&&x[1]===w[1]?'guide':''),'aria-label="'+safe(showText?x[0]:x[1])+'"')).join('')}</div>${q.type==='fruit'?'<div class="basket">🧺</div>':''}`
 }
 function draw(){
  const q=Q[at],count=q.type==='memory'?matched.size:at
  frame(`${head(g.title,'g:exit',btn('g:hear','🔊','round','aria-label="Dengarkan"'))}<section class="gold panel game">
  <div class="meter"><small>${g.world}</small><progress max="${Q.length}" value="${won&&q.type==='memory'?Q.length:Math.min(Q.length,count+(won?1:0))}"></progress><b>${Math.min(count+1,Q.length)} / ${Q.length}</b></div>
  ${won?'':'<h2>'+intents[q.type]+'</h2>'}${content(q)}
  <div id="feedback" role="status"></div></section>`,'play')
  if(!won&&q.type==='trace')tracer(q.word[0])
 }
 async function tracer(ch){
  const c=$('#trace'),ctx=c.getContext('2d',{willReadFrequently:true})
  await document.fonts.load('260px Arab')
  if(!c.isConnected)return
  ctx.font='260px Arab';ctx.textAlign='center'
  const metrics=ctx.measureText(ch)
  ctx.fillStyle='#b3dfce';ctx.fillText(ch,300,175+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2)
  const pixels=ctx.getImageData(0,0,600,350).data
  ctx.lineWidth=24;ctx.lineCap='round';ctx.strokeStyle='#00877b'
  let active=false
  coverage=0
  function point(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*350/r.height]}
  c.onpointerdown=e=>{active=true;c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e));c.onpointermove(e)}
  c.onpointermove=e=>{if(active){ctx.lineTo(...point(e));ctx.stroke()}}
  c.onpointerup=c.onpointercancel=()=>{
   active=false
   const now=ctx.getImageData(0,0,600,350).data
   let hit=0,total=0,spill=0
   for(let i=3;i<pixels.length;i+=8){
    if(pixels[i]>60){total++;if(now[i-3]<100)hit++}
    else if(now[i]>80)spill++
   }
   coverage=hit/Math.max(1,total)*Math.min(1,3*total/(spill||1))
   $('#ink').value=Math.round(coverage*100)
  }
 }
 function miss(text,index=at){
  if(wrong[index].length<200)wrong[index].push(text)
  audio.fx('no');audio.say('try'+(1+wrong[index].length%3))
  hint=wrong[index].length>=2&&g.id<48
  const q=Q[at]
  if(hint&&q.type!=='memory'){
   const i=items.findIndex(x=>x[1]===q.word[1])
   $('[data-do="g:answer:'+i+'"]')?.classList.add('guide')
  }
  $('#feedback').textContent=hint&&q.type==='spell'?'Contoh kata  '+q.word[0]:'Hampir! Coba lagi, ya.'
 }
 function correct(){
  won=true;audio.fx('ok');audio.say('pass'+(1+Math.floor(Math.random()*4)));draw()
 }
 async function save(){
  run=run||{...measure(g.id,wrong),key,task,at:Date.now()}
  const gems=await finish(run)
  finished=true;audio.fx('win');audio.say(gems===6?'end':g.l===7?'crystal':'win')
  frame(`${head('Hasil petualangan','home')}<section class="gold panel reward"><div class="burst">${g.l===7?'💎':'🏆'}</div>
   <h1>${g.l===7?'Kristal ditemukan!':'Misi selesai!'}</h1><p>${g.world} · ${g.title}</p>
   <div class="score">${run.score}<small> / 100</small></div>
   <p>${run.total-run.missed} dari ${run.total} langsung benar · ${run.errors} kali salah</p>
   ${run.missed?'<p>Latih lagi</p><div class="review">'+Q.map((q,i)=>wrong[i].length?btn('g:repeat:'+i,arab(q.word[0])+' '+safe(q.word[1])):'').join('')+'</div>':''}
   <div class="row wrap">${btn('play:'+g.id+(task?':'+task:''),'Main lagi')}${btn('home','Ke peta','soft')}${g.id<48&&g.l<7&&!task?btn('play:'+(g.id+1),'Lanjut ➜','sun'):''}</div></section>`,'play')
 }
 async function click(k,v){
  const i=Number(v),q=Q[at]
  if(k==='exit')return modal('<h2>Kembali?</h2><p>Hasil misi ini baru tersimpan setelah selesai.</p><div class="row">'+btn('close','Tetap main','sun')+btn('g:leave','Kembali')+'</div>')
  if(k==='leave'){close();return exit()}
  if(k==='repeat')return audio.say(Q[i].word[0])
  if(finished||busy)return
  if(k==='hear')return audio.say(q.type==='memory'?q.type:q.prompt||q.word[0])
  if(k==='next'&&won){
   if(q.type==='memory'||at+1===Q.length)return save()
   at++;return prepare()
  }
  if(won)return
  if(k==='check')return coverage>=.48?correct():miss('Goresan belum mengikuti huruf')
  if(k==='clear')return draw()
  if(k==='tile'){
   if(chosen.includes(i))return
   if(tiles[i]!==bare(q.word[0])[chosen.length])return miss(tiles[i])
   chosen.push(i);audio.fx('coin')
   if(chosen.length===tiles.length)return correct()
   return draw()
  }
  if(k==='flip'){
   const card=deck[i]
   if(matched.has(card.i)||open.includes(i))return
   audio.fx();open.push(i);draw()
   if(card.kind)audio.say(Q[card.i].word[0])
   if(open.length===2){
    const a=deck[open[0]].i
    if(a===card.i){matched.add(a);open=[];audio.fx('coin');if(matched.size===Q.length)return correct();draw()}
    else{
     miss(Q[card.i].word[1],a);busy=true
     const version=token
     setTimeout(()=>{if(version===token&&$('.memory')){open=[];busy=false;draw()}},1150)
    }
   }
   return
  }
  if(k==='answer'){
   const x=items[i]
   if(x[1]===q.word[1]){
    if(q.type==='path'&&at<8){audio.fx('coin');at++;prepare();return}
    return correct()
   }
   const b=$('[data-do="g:answer:'+i+'"]')
   b.classList.remove('oops');void b.clientWidth;b.classList.add('oops')
   return miss(['dialog','read','pop'].includes(q.type)?x[0]:x[1])
  }
 }
 return {start,click}
}
