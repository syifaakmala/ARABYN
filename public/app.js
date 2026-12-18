import {book,games,avatars} from './lesson.js'
import {speaker} from './sound.js'
import {$,btn,img,pic,arab,field,safe,out,modal,close,toast,controls,back,head,frame,date} from './ui.js'
import {createGame} from './play.js'
import {createTeacher} from './teacher.js'
const audio=speaker()
const params=new URLSearchParams(location.search)
let demo=false,ready=false,mode='',pin='',chosen='',roomTimer,defaultTeacher='',urlTeacher=params.get('guru')||'',guest=false,activeWorld=0
let data={},pending=false
const remembered=()=>urlTeacher||localStorage.getItem('piko-teacher-'+demo)||defaultTeacher
function remember(k){if(k){localStorage.setItem('piko-teacher-'+demo,k);urlTeacher=k}}
async function request(action,body={}){
 if(demo){const {local}=await import('./local.js');return local(action,body)}
 const res=await fetch('/api/piko',{method:'POST',headers:{'Content-Type':'application/json','X-Piko':'1'},body:JSON.stringify({action,body})})
 if(!(res.headers.get('content-type')||'').includes('application/json'))throw Error('Fungsi API belum tersedia. Gunakan npm run dev atau Vercel.')
 const r=await res.json();if(r.error)throw Error(r.error);return r
}
async function sync(action='me',body={}){
 const r=await request(action,body)
 data=r
 if(r.defaultTeacher)defaultTeacher=r.defaultTeacher
 if(r.user?.role==='t')remember(r.user.id)
 if(r.teacher)remember(r.teacher)
 if(action==='me'&&!r.user)throw Error('Sesi berakhir. Silakan masuk kembali.')
 return r
}
function showError(e){
 const s=e.message||'Terjadi gangguan.'
 const slot=$('#modal[open] .error')||(!$('#modal').open&&$('.error'))
 if(slot)slot.textContent=s;else toast(s)
 if(s.startsWith('Sesi berakhir')){close();cover()}
}
function cover(){
 mode='cover';clearInterval(roomTimer);audio.stop();audio.theme(0)
 out(`<div class="intro"><section class="poster" aria-label="Petualangan Piko dan 6 Kristal Ajaib">
 <img src="/art/cover.png" alt="Arabic Learning Adventure • Petualangan Piko dan 6 Kristal Ajaib">
 ${btn('enter','<span>Ayo Berpetualang!</span>','hit start')}${btn('sounds','<span>Atur suara</span>','hit speaker')}${btn('help','<span>Bantuan</span>','hit help')}
 ${[7,16,22,41,60,77,88,92].map((n,i)=>`<i class="spark" style="left:${n}%;top:${[80,22,63,21,11,79,50,87][i]}%;animation-delay:-${i*.38}s">✦</i>`).join('')}</section>
 <div class="portrait"><h1>Petualangan Piko</h1><p>Temukan 6 kristal ajaib bersama Ahmad dan Nadia.</p>${btn('enter','▶ Ayo Berpetualang!','sun')}${btn('guest','Coba sebagai tamu','soft')}</div>
 </div>`)
}
async function enter(){
 if(!ready)await boot.catch(()=>config())
 audio.say('halo')
 if(data.user&&(!params.has('guru')||data.teacher===params.get('guru')))return home()
 auth(remembered()&&(!localStorage.getItem('piko-pernah')||params.has('guru'))?'join':'student')
}
async function config(){
 const cfg=demo?{demo:true}:await request('config')
 demo=cfg.demo;defaultTeacher=cfg.defaultTeacher
 data=await request('me')
 if(data.defaultTeacher)defaultTeacher=data.defaultTeacher
 ready=true
}
function auth(target){
 clearInterval(roomTimer);mode=target;pin='';chosen=''
 const teacher=['teacher','register','recover'].includes(mode)
 const join=mode==='join',reg=mode==='register',reset=mode==='recover'
 const title=join?'Gabung kelas':reg?'Daftar guru':reset?'Pulihkan akun':'Masuk'
 const tabs=`<div class="tabs">${btn('auth:student','🎒 Murid',teacher?'':'selected')}${btn('auth:teacher','📚 Guru',teacher?'selected':'')}</div>`
 const who=field('name','Nama lengkap','text','maxlength="70" autocomplete="name"')
 const secret=`<div class="secret">${field('secret',reset?'Kata sandi baru':'Kata sandi','password','minlength="8" maxlength="150" autocomplete="'+(reg||reset?'new-password':'current-password')+'"')}${btn('see','Lihat','text')}</div>`
 const inputs=teacher?(reg?who:'')+field('login','Email','email','autocomplete="email" maxlength="160"')+(reset?field('code','Kode pemulihan'):'')+secret+(!reg&&!reset?btn('auth:recover','Lupa kata sandi?','text end'):''):
 (join?'<div id="rooms"><small>Mencari kelas…</small></div>'+who:'')+field('login','Nama pengguna','text','autocomplete="username" maxlength="30" autocapitalize="none" spellcheck="false"')+
 btn('pin',join?'Buat PIN 4 angka':'PIN 4 angka','pinfield')+(!join?btn('forgot','Lupa PIN?','text end'):'')
 const bottom=teacher?(reg||reset?btn('auth:teacher','Sudah punya akun? <u>Masuk</u>','text'):btn('auth:register','＋ Daftar sebagai guru','text')):(join?btn('auth:student','Sudah punya akun? <u>Masuk</u>','text'):btn('auth:join','Baru di sini? <u>Gabung kelas</u>','text'))
 out(`<div class="auth ${teacher?'guru':'murid'}"><div class="artpanel" aria-hidden="true"></div><div class="toptools">${back('cover')}<div class="row">${controls()}</div></div>
 <form class="authbox gold" id="auth"><h1>${title}</h1>${tabs}${inputs}
 <div class="error" role="alert"></div>
 <button class="sun" type="submit">${join?'Gabung':reg?'Buat akun':reset?'Ganti kata sandi':'Masuk'} ➜</button>
 ${bottom}${!teacher?btn('guest','Coba sebagai tamu','text guest'):''}
 ${demo?btn('demo','Coba demo guru & murid · Data lokal','demobtn'):''}</form></div>`)
 if(join){loadRooms().catch(showError);roomTimer=setInterval(()=>{if(!document.hidden)loadRooms().catch(()=>{})},6000)}
}
let ticket=0
async function loadRooms(){
 const n=++ticket
 const t=remembered(),r=t?await request('rooms',{teacher:t}):{rooms:[]}
 if(!$('#rooms')||ticket!==n)return
 const list=r.rooms
 if(!list.some(c=>c.id===chosen))chosen=''
 const html=list.length?`<small>Pilih kelasmu</small><div class="roomchoices">${list.map(c=>btn('room:'+c.id,safe(c.label)+(chosen===c.id?' ✓':''),chosen===c.id?'selected':'')).join('')}</div>`:'<small>Buka tautan dari gurumu untuk melihat pilihan kelas.</small>'
 if($('#rooms').innerHTML!==html)$('#rooms').innerHTML=html
}
function showPin(){
 pin='';audio.say('pin')
 modal(`<h2>PIN 4 angka</h2><div id="dots">○ ○ ○ ○</div><div class="pad">${[1,2,3,4,5,6,7,8,9,0].map(n=>btn('digit:'+n,['🐼','🍎','🐰','⭐','🐱','🍓','🦋','🌈','⚽','🌻'][n]+' '+n,'n'+n)).join('')}${btn('erase','⌫ Hapus','danger')}${btn('accept','✓ Oke','sun')}</div>`,'keypad')
 $('.pinfield').textContent='PIN 4 angka'
}
function digit(n){
 if(n==='accept'){
  if(pin.length!==4){$('#dots').textContent='Pilih 4 angka';return}
  $('.pinfield').textContent='● ● ● ●';close();return
 }
 if(n==='erase')pin=pin.slice(0,-1)
 else if(pin.length<4)pin+=n
 $('#dots').textContent=Array.from({length:4},(_,i)=>i<pin.length?'●':'○').join(' ')
}
function help(){
 modal(`<h2>Hai, Sahabat Piko!</h2>${img(12,'Piko','mascot')}<p>Pertama kali? Buka tautan kelas dari gurumu, pilih kelas dan buat PIN. Kalau sudah pernah bermain, cukup masukkan nama pengguna dan PIN.</p><p>Guru bisa mendaftar, menyalin tautan untuk murid, dan melihat hasil permainan.</p>
 ${demo?'<p><b>Demo di satu browser</b><br>Gunakan data rekaan. Akun guru contoh <b>guru@piko.test</b> dengan sandi <b>PikoDemo!</b></p>':''}
 <small>Materi dari Arabic Learning Adventure, Bahasa Arab Kelas 1 MI. Narasi bawaan memakai suara sintetis perangkat.</small>${btn('close','Mengerti','sun')}`)
}
function soundModal(){
 const v=audio.levels
 modal(`<h2>Suara permainan</h2>${Object.entries({music:'Musik',narrator:'Suara Piko',arabic:'Bahasa Arab',fx:'Efek permainan'}).map(([k,s])=>`<label class="slider">${s}<input type="range" data-sound="${k}" min="0" max="100" value="${v[k]}"><output>${v[k]}%</output></label>`).join('')}
 <div class="row">${btn('testid','Dengar Piko')}${btn('testar','Dengar Arab')}</div>${btn('mute',v.off?'Aktifkan suara':'Matikan semua suara','soft')}
 <small>Suara sintetis mengikuti pilihan bahasa di perangkat. ${audio.count()} rekaman khusus terpasang.</small><a class="studio-link" href="/studio.html" target="_blank" rel="noopener">Studio suara untuk guru</a>${btn('close','Selesai','sun')}`)
}
function avatar(){
 mode='avatar';audio.say('avatar')
 frame(`${head('Pilih avatarmu',data.user.avatar?'home':'logout')}<section class="gold panel"><h1>Siap menjelajah?</h1><p>Ketuk gambar yang kamu suka.</p><div class="avatars">${avatars.map((n,i)=>btn('pick:'+n,img(n,'Avatar '+(i+1)),data.user.avatar===n?'picked':'')).join('')}</div></section>`)
}
function completed(id){return data.user.runs.some(x=>x.id===id)}
function gems(){return book.filter((_,i)=>completed(i*8+7)).length}
function home(){
 clearInterval(roomTimer);audio.stop()
 if(!data.user)return cover()
 if(data.user.role==='t'){mode='guru';return teacher.render()}
 if(!data.user.avatar)return avatar()
 mode='map';audio.theme(0)
 const u=data.user
 const stars=new Set(u.runs.map(r=>r.id)).size
 const cards=book.map(([title],i)=>{
  const n=games.filter(g=>g.w===i&&g.l<8&&completed(g.id)).length
  const locked=data.room.locks.includes(i)
  return btn('world:'+i,`${img(i+18,title)}<div><small>Dunia ${i+1} · ${locked?'🔒':n+'/8'}</small><strong>${title}</strong><progress value="${n}" max="8"></progress></div>`,'island')
 }).join('')
 const todo=data.room.tasks.filter(t=>!t.closed&&!u.runs.some(r=>r.task===t.key)).length
 frame(`<header class="nav">${btn('avatar',img(u.avatar,'Avatar')+'<span>'+safe(u.name.split(' ')[0])+'</span>','badge')}<strong>💎 ${gems()}/6　⭐ ${stars}</strong><div class="row">${controls()}${btn('logout','Keluar','soft')}</div></header>
 <section class="map"><h1>Peta Petualangan</h1>${guest?'<p class="ribbon">Mode tamu · Coba semua dunia tanpa menyimpan nilai.</p>':data.room.off?'<p class="ribbon">Kelas diarsipkan. Hubungi guru.</p>':''}
 <div class="islands">${cards}</div>
 <nav>${btn('dict:0','📖 Kamus')}${btn('tasks','🎒 Tugas'+(todo?' ('+todo+')':''))}${btn('results','🏅 Prestasiku')}${btn('play:48','PAS')}${btn('play:49','PAT')}</nav></section>`,'home')
}
function world(i){
 if(data.room.locks.includes(i))return toast('Dunia ini belum dibuka guru.')
 activeWorld=i;mode='world';audio.theme(i);audio.say('cerita'+i)
 const [title,ar,,pages,story]=book[i]
 frame(`${head(title)}<section class="gold panel world">
 <div class="feature">${img(18+i,title)}<div><small>Dunia ${i+1} · Halaman ${pages}</small><h1>${title}</h1>${arab(ar)}<p>${story}</p></div></div>
 <div class="missions">${games.slice(8*i,8*(i+1)).map((g,k)=>btn('play:'+g.id,`<span>${completed(g.id)?'⭐':k+1}</span>${g.title}`,'mission '+(k===7?'special':''))).join('')}</div>
 ${btn('dict:'+i,'📖 Buka kamus & latihan bicara','soft')}</section>`)
}
function dictionary(i){
 const d=book[i]
 modal(`<h2>Kamus & latihan bicara</h2><select data-dict aria-label="Pilih dunia">${book.map(([t],j)=>`<option value="${j}" ${i===j?'selected':''}>${t}</option>`).join('')}</select><p>Ketuk gambar, dengarkan, lalu tirukan!</p><div class="words">${d[5].map(([a,t,p],j)=>btn('say:'+i+':'+j,pic(p)+arab(a)+'<small>🔊 '+t+'</small>')).join('')}</div>
 ${btn('practice','🎙 Rekam dan dengar suaraku','soft')}<div id="mic"></div>`,'wide')
}
let recorder
async function speakPractice(){
 if(recorder?.state==='recording'){recorder.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('Mikrofon belum tersedia. Coba lewat HTTPS.')
 audio.stop()
 const stream=await navigator.mediaDevices.getUserMedia({audio:true})
 const release=()=>stream.getTracks().forEach(t=>t.stop())
 if(!$('#mic')){release();return}
 const chunks=[]
 try{recorder=new MediaRecorder(stream)}catch(e){release();throw e}
 const r=recorder
 r.ondataavailable=e=>chunks.push(e.data)
 r.onstop=()=>{
  release()
  if(!$('#mic'))return
  const url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}))
  $('#mic').innerHTML='<audio controls src="'+url+'"></audio><small>Rekaman hanya di perangkat ini hingga kamus ditutup.</small>'
  $('#modal').addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
 }
 r.start();$('#mic').textContent='Sedang merekam… Ketuk lagi untuk berhenti.'
 setTimeout(()=>{if(r.state==='recording')r.stop()},10000)
}
$('#modal').addEventListener('close',()=>{if($('#dots')&&$('.pinfield')?.textContent!=='● ● ● ●')pin='';if(recorder?.state==='recording')recorder.stop();$('#modal').innerHTML=''})
async function tasks(){
 if(!guest)await sync()
 const list=data.room.tasks
 modal(`<h2>Tugas dari guru</h2>${list.map(t=>{
  const r=data.user.runs.find(x=>x.task===t.key)
  return `<article><b>${safe(t.title)}</b><small>${games[t.level].world} · ${games[t.level].title}</small><small>${t.due?'Batas '+date(t.due):'Tanpa batas waktu'}</small>${r?'<p>Nilai '+(r.mark??r.score)+' · '+safe(r.note)+'</p>':t.closed||t.due&&new Date(t.due)<new Date()?'Tugas ditutup':btn('play:'+t.level+':'+t.key,'Kerjakan','sun')}</article>`
 }).join('')||'<p>Belum ada tugas. Yuk, jelajahi peta!</p>'}`)
}
function results(){
 modal(`<h2>Prestasi ${safe(data.user.name)}</h2><p>💎 ${gems()} kristal ditemukan</p>${gems()===6?btn('certificate','Cetak sertifikat','sun'):''}
 ${data.user.runs.map(r=>`<article><small>${date(r.at)} · ${games[r.id].world}</small><b>${games[r.id].title} · ${r.mark??r.score}/100</b><div>${r.errors} kali salah dari ${r.missed} soal yang keliru</div>${safe(r.note)}</article>`).join('')||'<p>Yuk, selesaikan misi pertamamu!</p>'}`)
}
function certificate(){
 close();out(`<section class="certificate gold">${img(12,'Piko','mascot')}<h1>Sertifikat Petualang</h1><p>Diberikan kepada</p><h2>${safe(data.user.name)}</h2><p>atas keberhasilan mengumpulkan enam kristal di<br>Arabic Learning Adventure · Bahasa Arab Kelas 1 MI</p><h2>💎 💎 💎 💎 💎 💎</h2><small>${new Date().toLocaleDateString('id-ID',{dateStyle:'long'})}</small>${btn('print','Cetak / PDF','sun')}${btn('home','Kembali')}</section>`)
}
const teacher=createTeacher({get:()=>data,sync,demo:()=>demo})
const play=createGame({audio,get:()=>data,world,home,async finish(run){
 if(guest)data.user.runs.unshift(run)
 else await sync('finish',{level:run.id,task:run.task,key:run.key,wrong:run.wrong})
 return gems()
}})
async function submit(f){
 const b=Object.fromEntries(new FormData(f))
 if(f.id!=='auth')return teacher.submit(f.id,b)
 if(mode==='join'||mode==='student'){b.secret=pin;b.role='s';if(pin.length!==4)return showPin()}
 else b.role='t'
 if(mode==='join'){if(!chosen)throw Error('Pilih kelasmu dulu, ya.');b.teacher=remembered();b.room=chosen}
 const action={register:'teacher',recover:'recover',join:'student'}[mode]||'login'
 guest=false
 const r=await sync(action,b)
 localStorage.setItem('piko-pernah','1');teacher.reset();home()
 if(r.code)modal(`<h2>Akun siap!</h2><p>Simpan kode pemulihan ini di tempat pribadi. Gunakan jika lupa kata sandi. Kode hanya ditampilkan sekarang.</p><code>${r.code}</code>${btn('copycode','Salin kode','soft')}${btn('close','Masuk ke Ruang Guru','sun')}`)
 else if(r.user.role==='s'&&r.user.avatar)audio.say('welcome')
}
async function click(a){
 const [k,v,m]=a.split(':')
 switch(k){
 case 'auth':auth(v);if(v==='join')audio.say('join');return
 case 'cover':return cover()
 case 'enter':return enter()
 case 'help':return help()
 case 'demo':return modal('<h2>Coba di perangkat ini</h2><p>Gunakan akun simulasi untuk bermain dan mengecek nilai. Data hanya tersimpan pada browser ini. Gunakan nama rekaan.</p>'+btn('sample:s','Coba sebagai murid','sun')+btn('sample:t','Coba sebagai guru','primary')+btn('close','Tutup','text'))
 case 'sample':if(demo){close();guest=false;teacher.reset();await sync('sample',{who:v});return home()}return
 case 'close':return close()
 case 'sounds':return soundModal()
 case 'testid':return audio.say('halo')
 case 'testar':return audio.say('السَّلَامُ عَلَيْكُمْ')
 case 'mute':audio.levels.off=!audio.levels.off;audio.save();return soundModal()
 case 'see':{const f=$('.secret input');f.type=f.type==='text'?'password':'text';$('.secret button').textContent=f.type==='text'?'Tutup':'Lihat';return}
 case 'room':chosen=v;return loadRooms()
 case 'pin':return showPin()
 case 'digit':return digit(v)
 case 'erase':case 'accept':return digit(k)
 case 'forgot':return modal('<h2>Lupa PIN?</h2><p>Minta guru membuat PIN baru di menu Anggota kelas. Beri tahu gurumu nama pengguna milikmu.</p>'+btn('close','Mengerti','sun'))
 case 'guest':guest=true;data={user:{role:'s',name:'Petualang',avatar:null,runs:[]},room:{tasks:[],locks:[]}};return home()
 case 'home':case 'refresh':if(!guest)await sync();return home()
 case 'avatar':return avatar()
 case 'pick':if(guest)data.user.avatar=+v;else await sync('avatar',{avatar:+v});home();audio.say('welcome');return
 case 'world':return world(+v)
 case 'dict':return dictionary(+v)
 case 'say':return audio.say(book[+v][5][+m][0])
 case 'practice':return speakPractice()
 case 'play':close();if(!guest)await sync();return play.start(+v,m)
 case 'tasks':return tasks()
 case 'results':if(!guest)await sync();return results()
 case 'certificate':return certificate()
 case 'print':return window.print()
 case 'logout':$('#report')?.remove();if(!guest)await request('logout');guest=false;data={};teacher.reset();close();return cover()
 case 'copycode':await navigator.clipboard.writeText($('code').textContent);return toast('Kode disalin.')
 case 't':return teacher.click(v,m)
 case 'g':return play.click(v,m)
 }
}
async function run(fn){
 if(pending)return
 pending=true;document.body.setAttribute('aria-busy','true')
 try{await fn()}catch(e){showError(e)}finally{pending=false;document.body.removeAttribute('aria-busy')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 audio.wake();if(!b.dataset.do.startsWith('g:'))audio.fx()
 run(()=>click(b.dataset.do))
})
document.addEventListener('submit',e=>{e.preventDefault();audio.wake();run(()=>submit(e.target))})
document.addEventListener('input',e=>{
 const k=e.target.dataset.sound
 if(!k)return
 audio.levels[k]=Number(e.target.value);e.target.nextElementSibling.textContent=e.target.value+'%';audio.save()
})
document.addEventListener('change',e=>{
 if(e.target.hasAttribute('data-dict'))dictionary(+e.target.value)
 if(e.target.dataset.filter)teacher.filter(e.target.dataset.filter,e.target.value)
})
document.addEventListener('keydown',e=>{
 if(!$('#dots'))return
 const v=/^\d$/.test(e.key)?e.key:({Backspace:'erase',Enter:'accept'})[e.key]
 if(v){e.preventDefault();digit(v)}
})
cover();const boot=config();boot.catch(showError)
