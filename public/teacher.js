import {games,book,quiz} from './lesson.js'
import {btn,safe as e,modal,close,field,out,img,toast,date,$} from './ui.js'
import {download,excel} from './export.js'
export function createTeacher({get,sync,demo}){
 let selected='',tab='nilai',criteria='',student='',runKey='',view=[],current,children,all,cs
 function reset(){selected='';tab='nilai';criteria='';student='';runKey=''}
 const act=(k,label,cl='soft')=>btn('t:'+k,label,cl)
 const end=(label='Simpan')=>'<div class="error" role="alert"></div><button type="submit" class="sun">'+label+'</button></form>'
 const exports=()=>act('excel','Unduh Excel','primary')+act('pdf','Cetak / PDF')
 const table=(heads,body)=>`<div class="scroll"><table><thead><tr>${heads.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${body||'<tr><td colspan="'+heads.length+'">Belum ada data.</td></tr>'}</tbody></table></div>`
 const row=(...xs)=>'<tr>'+xs.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 const option=(id,s,curr)=>`<option value="${e(id)}" ${id===curr?'selected':''}>${e(s)}</option>`
 const taskName=r=>current.tasks.find(t=>t.key===r.task)?.title||games[r.id].title
 function top(title){
  return `<header>${img(12,'Piko','logo')}<div><strong>Ruang Guru</strong><small>${e(get().user.name)} · ${demo()?'Demo lokal':'Kelas daring'}</small></div><div class="row top-right">${btn('refresh','Perbarui')}${btn('logout','Keluar','soft')}</div></header><main class="dash"><h1>${title}</h1>`
 }
 function render(){
  const d=get();cs=d.user.classes
  current=cs.find(c=>c.id===selected)||cs.find(c=>!c.off)||cs[0]
  selected=current?.id
  children=d.kids.filter(k=>k.room===selected)
  all=d.kids.flatMap(k=>k.runs.filter(r=>r.room===selected).map(r=>({r,k}))).sort((a,b)=>b.r.at-a.r.at)
  view=all.filter(({r,k})=>(!criteria||criteria===r.task)&&(!student||student===k.id)&&(!runKey||runKey===r.key))
  if(runKey&&view.length)return detail(view[0])
  runKey=''
  const tabs=[['nilai','Hasil belajar'],['anggota','Murid ('+children.length+')'],['tasks','Tugas'],['locks','Akses dunia']]
  const controls=`<div class="row wrap between"><div class="row wrap">${cs.filter(c=>!c.off).map(c=>act('class:'+c.id,e(c.label),selected===c.id?'primary':'')).join('')}${act('new','＋ Kelas','sun')}${act('archiveList','Arsip')}</div>${act('share','Salin tautan murid','primary')}</div>`
  out(`<div class="teacher">${top('Kelas saya')}${controls}
  ${current?`<section class="paper"><div class="row wrap between"><h2>Kelas ${e(current.label)} ${current.off?'· Arsip':''}</h2><div class="row">${act('rename','Ubah nama')}${current.off?act('restore','Pulihkan'):act('archive','Hapus kelas','danger')}</div></div>
  <nav class="menu">${tabs.map(([k,s])=>act('tab:'+k,s,k===tab?'primary':'')).join('')}</nav>
  ${({nilai:grades,anggota:members,tasks:tasks,locks:locks})[tab]()}</section>`:''}
  <small class="footer">Pilihan kelas murid mengikuti kelas aktif. Kelas yang dihapus tetap tersedia di arsip.</small>
  </main></div>`)
 }
 function grades(){
  return `<div class="row between wrap filters"><div class="row wrap">
  <select aria-label="Saring murid" data-filter="student">${option('','Semua murid',student)}${get().kids.filter(k=>k.room===selected||all.some(t=>t.k.id===k.id)).map(k=>option(k.id,k.name,student)).join('')}</select>
  <select aria-label="Saring tugas" data-filter="task">${option('','Semua tugas & latihan',criteria)}${current.tasks.map(t=>option(t.key,t.title,criteria)).join('')}</select></div>
  <div class="row">${exports()}</div></div>
  <p>${view.length} pengerjaan · ${new Set(view.map(x=>x.k.id)).size} murid mengerjakan</p>
  ${table(['Nama murid','Tugas / latihan','Benar pertama','Soal salah','Total salah','Nilai','Rincian'],view.map(({r,k})=>row(e(k.name),e(taskName(r))+'<small>'+date(r.at)+'</small>',(r.total-r.missed)+' / '+r.total,r.missed,r.errors,'<strong>'+(r.mark??r.score)+'</strong>',act('detail:'+r.key,'Lihat'))).join(''))}
  <p class="muted">Nilai awal dihitung dari jawaban pertama. Total salah juga menghitung percobaan ulang di soal yang sama. Pilih Lihat untuk memberi nilai dan catatan.</p>`
 }
 function members(){
  return table(['Nama lengkap','Nama pengguna','Misi selesai','Akun'],children.map(k=>row(e(k.name),e(k.username),k.runs.length,act('pin:'+k.id,'Atur PIN')+' '+act('move:'+k.id,'Pindah kelas'))).join(''))+(!children.length?'<p>Salin tautan murid dan bagikan kepada orang tua agar anak bisa bergabung.</p>':'')
 }
 function tasks(){
  return (current.off?'':act('newtask','＋ Beri tugas','sun'))+table(['Tugas','Misi','Batas waktu','Selesai','Status'],current.tasks.map(t=>row(e(t.title),games[t.level].world+' · '+games[t.level].title,t.due?date(t.due):'Tanpa batas',children.filter(k=>k.runs.some(r=>r.task===t.key)).length+' / '+children.length,act('toggle:'+t.key,t.closed?'Buka lagi':'Tutup'))).join(''))
 }
 function locks(){
  return table(['Dunia','Izin bermain'],book.map(([name],i)=>row(name,act('lock:'+i,current.locks.includes(i)?'Terkunci · Buka':'Terbuka · Kunci',current.locks.includes(i)?'danger':'soft'))).join(''))
 }
 function detail({k,r}){
  const questions=quiz(r.id)
  const rows=questions.map((q,i)=>row(i+1,e(q.prompt||q.word[1]),e(q.word[0]),e(r.wrong[i].join(' → ')||'Langsung benar'),r.wrong[i].length)).join('')
  out(`<div class="teacher">${top(e(k.name))}<div class="row wrap between">${act('back','← Kembali ke kelas')}<div class="row">${exports()}</div></div>
  <section class="paper"><h2>${e(taskName(r))}</h2><p>Kelas ${e(current.label)} · ${games[r.id].world} · ${games[r.id].title} · ${date(r.at)}</p>
  <div class="stats">${[[r.score+'/100','Nilai awal'],[(r.total-r.missed)+'/'+r.total,'Benar pertama kali'],[r.missed,'Soal yang salah'],[r.errors,'Total kesalahan']].map(([n,t])=>'<span><b>'+n+'</b> '+t+'</span>').join('')}</div>
  ${table(['Soal','Materi','Target','Pilihan keliru / catatan','Salah'],rows)}
  <form id="grade"><label>Catatan guru<textarea name="note" maxlength="500" rows="2">${e(r.note)}</textarea></label><label>Nilai akhir${field('mark','Nilai','number','min="0" max="100" value="'+(r.mark??r.score)+'"')}</label>${end('Simpan nilai')}
  </section></main></div>`)
 }
 function exportRows(){
  const result=[['Kelas','Nama murid','Nama pengguna','Tugas','Dunia','Permainan','Waktu','Benar pertama','Jumlah soal','Soal salah','Total salah','Nilai awal','Nilai akhir','Catatan guru','Nomor soal','Materi','Target','Jumlah kesalahan soal','Riwayat salah']]
  for(const {k,r} of view)quiz(r.id).forEach((q,i)=>result.push([current.label,k.name,k.username,taskName(r),games[r.id].world,games[r.id].title,date(r.at),r.total-r.missed,r.total,r.missed,r.errors,r.score,r.mark??r.score,r.note||'',i+1,q.prompt||q.word[1],q.word[0],r.wrong[i].length,r.wrong[i].join(' → ')]))
  return result
 }
 async function change(action,payload={}){
  const r=await sync(action,{room:selected,...payload})
  if(r.selected){selected=r.selected;criteria=student=runKey='';tab='nilai'}
  close();render();toast('Tersimpan.')
 }
 async function click(k,v){
  if(k==='class'){selected=v;student=criteria=runKey='';tab='nilai';close();return render()}
  if(k==='tab'){tab=v;return render()}
  if(k==='detail'){runKey=v;return render()}
  if(k==='back'){runKey='';return render()}
  if(k==='pdf'||k==='excel'){
   if(!view.length)return toast('Belum ada hasil yang bisa diunduh.')
   if(k==='excel')return download(excel(exportRows()),'Hasil-Piko-'+current.label.replace(/[^A-Za-z0-9]/g,'')+'.xlsx')
   const print=document.createElement('section');print.id='report'
   print.innerHTML='<h1>Hasil belajar • Kelas '+e(current.label)+'</h1><p>Bahasa Arab Kelas 1 MI · '+e(get().user.name)+'</p>'+view.map(({k,r})=>`<section><h2>${e(k.name)} · ${e(taskName(r))}</h2><p>${date(r.at)} · Nilai awal ${r.score} · Nilai akhir ${r.mark??r.score} · ${r.errors} kali salah pada ${r.missed} dari ${r.total} soal</p>${table(['No.','Materi','Target','Salah','Urutan kesalahan'],quiz(r.id).map((q,i)=>row(i+1,e(q.prompt||q.word[1]),e(q.word[0]),r.wrong[i].length,e(r.wrong[i].join(' → ')||'—'))).join(''))}<p>Catatan guru · ${e(r.note||'—')}</p></section>`).join('')
   $('#report')?.remove();document.body.append(print);window.addEventListener('afterprint',()=>print.remove(),{once:true});window.print();return
  }
  if(k==='share'){
   const url=location.origin+'/?guru='+get().user.id
   if(demo())return modal('<h2>Demo lokal</h2><p>Tautan hanya dapat dibuka pada browser dan perangkat ini. Hubungkan database agar dapat dibagikan kepada murid.</p><input readonly value="'+e(url)+'">'+act('copy','Salin tautan'))
   try{await navigator.clipboard.writeText(url);toast('Tautan berhasil disalin. Bagikan kepada murid.')}catch{modal('<h2>Tautan murid</h2><input readonly value="'+e(url)+'">')}
   return
  }
  if(k==='copy'){await navigator.clipboard.writeText($('#modal input').value);return toast('Tautan disalin.')}
  if(k==='new'||k==='rename')return modal('<form id="'+k+'"><h2>'+(k==='new'?'Tambah kelas':'Ubah nama kelas')+'</h2>'+field('label','Nama kelas','text','maxlength="24" value="'+e(k==='new'?'':current.label)+'"')+end())
  if(k==='archiveList')return modal('<h2>Arsip kelas</h2>'+(cs.filter(c=>c.off).map(c=>act('class:'+c.id,e(c.label))).join('')||'<p>Belum ada arsip.</p>'))
  if(k==='archive')return modal('<h2>Hapus kelas '+e(current.label)+'?</h2><p>Murid tidak bisa memilih atau bermain di kelas ini. Riwayat nilai tetap di arsip dan kelas bisa dipulihkan.</p>'+act('confirm','Hapus dari daftar','danger'))
  if(k==='confirm'){const old=selected;reset();return change('archive',{room:old})}
  if(k==='restore')return change('restore')
  if(k==='toggle')return change('taskClose',{key:v})
  if(k==='lock')return change('lock',{world:+v})
  if(k==='newtask')return modal('<form id="newtask"><h2>Tugas baru</h2>'+field('title','Judul tugas','text','maxlength="70"')+'<label>Pilih misi<select name="level">'+games.map(g=>option(g.id,g.world+' · '+g.title)).join('')+'</select></label><label>Batas waktu setempat (opsional)<input type="datetime-local" name="due"></label>'+end('Bagikan tugas'))
  if(k==='pin'||k==='move')return modal('<form id="'+k+'"><input name="student" type="hidden" value="'+v+'"><h2>'+e(children.find(c=>c.id===v).name)+'</h2>'+(k==='pin'?field('secret','PIN baru 4 angka','password','pattern="[0-9]{4}" maxlength="4" inputmode="numeric"'):'<select name="room">'+cs.filter(c=>!c.off).map(c=>option(c.id,c.label,selected)).join('')+'</select>')+end())
 }
 function submit(id,b){
  switch(id){
   case 'new':return change('roomAdd',b)
   case 'rename':return change('rename',b)
   case 'pin':return change('resetPin',b)
   case 'move':return change('move',b)
   case 'grade':return change('grade',{student:view[0].k.id,key:runKey,mark:Number(b.mark),note:b.note})
   case 'newtask':return change('task',{...b,level:Number(b.level),due:b.due?new Date(b.due).toISOString():null})
  }
 }
 function filter(key,v){if(key==='task')criteria=v;else student=v;render()}
 return {click,submit,filter,reset,render}
}
