// Kelompok dan urutan kosakata mengikuti Arabic Learning Adventure hlm. 5–118.
export const book = [
['Gerbang Sahabat','التَّعَارُفُ','أب','5–20','Sapa Ahmad dan Nadia agar gerbang madrasah terbuka!',[
['أَنَا','Saya',100],['اِسْمِي','Nama saya',101],['تِلْمِيذٌ','Murid laki-laki',104],['تِلْمِيذَةٌ','Murid perempuan',105],['مُدَرِّسٌ','Guru laki-laki',95]]],
['Album Keluarga','أُسْرَتِي','مف','21–36','Foto keluarga Luqman tertiup angin. Ayo, kembalikan ke album!',[
['أَبٌ','Ayah',149],['أُمٌّ','Ibu',150],['أَخٌ','Saudara laki-laki',151],['أُخْتٌ','Saudara perempuan',152],['جَدٌّ','Kakek',155],['جَدَّةٌ','Nenek',156],['أُسْرَةٌ','Keluarga',157]]],
['Taman Hobi','هِوَايَتِي','نلج','37–53','Pentas segera dimulai. Bantu teman menemukan alat untuk hobinya!',[
['هِوَايَةٌ','Hobi','🎭'],['قِرَاءَةٌ','Membaca',196],['غِنَاءٌ','Bernyanyi',197],['رَسْمٌ','Menggambar',198],['رَقْصٌ','Menari',199],['رِيَاضَةٌ','Olahraga',202],['كُرَةٌ','Bola',203],['سِبَاحَةٌ','Berenang',204],['جَرْيٌ','Berlari',205]]],
['Kampung Angka','بَيْتِي','رسد','59–77','Ada surat untuk rumah nomor sembilan. Mari cari jalannya!',[
['بَيْتٌ','Rumah',254],['بَابٌ','Pintu',265],['نَافِذَةٌ','Jendela',266],['رَقْمٌ','Nomor','🔢'],['شَارِعٌ','Jalan',267],['مِصْبَاحٌ','Lampu',270],['غُرْفَةُ نَوْمٍ','Kamar tidur',271],['مَطْبَخٌ','Dapur',272],['حَمَّامٌ','Kamar mandi',273],
...['وَاحِدٌ','اِثْنَانِ','ثَلَاثَةٌ','أَرْبَعَةٌ','خَمْسَةٌ','سِتَّةٌ','سَبْعَةٌ','ثَمَانِيَةٌ','تِسْعَةٌ','عَشَرَةٌ'].map((x,i)=>[x,['Satu','Dua','Tiga','Empat','Lima','Enam','Tujuh','Delapan','Sembilan','Sepuluh'][i],['١','٢','٣','٤','٥','٦','٧','٨','٩','١٠'][i]])]],
['Kebun Buah','أَسْمَاءُ الْفَوَاكِهِ','طك','78–93','Nadia membuka kios. Siapkan pesanan dan isi keranjang buah!',[
['فَوَاكِهُ','Buah-buahan','🧺'],['تُفَّاحٌ','Apel',326],['مَوْزٌ','Pisang',328],['عِنَبٌ','Anggur',327],['أَنَانَاسٌ','Nanas',329],['بِطِّيخٌ','Semangka',332],['بُرْتُقَالٌ','Jeruk',333],['جَوَافَةٌ','Jambu biji',334],['فَرَاوِلَةٌ','Stroberi',335]]],
['Studio Pelangi','الْأَلْوَانُ','هي','94–109','Kuas ajaib Piko kehilangan warnanya. Ayo, lukis kembali pelangi!',[
['أَحْمَرُ','Merah','#f43f42'],['أَبْيَضُ','Putih','#fff'],['أَخْضَرُ','Hijau','#38b558'],['أَزْرَقُ','Biru','#2984ff'],['أَسْوَدُ','Hitam','#16181e'],['أَصْفَرُ','Kuning','#ffdf17'],['رَمَادِيٌّ','Abu-abu','#94979e'],['بُنِّيٌّ','Cokelat','#8d4829'],['وَرْدِيٌّ','Merah muda','#ff92bd'],['كِتَابٌ','Buku',213],['قَلَمٌ','Pena',416],['كُرْسِيٌّ','Kursi',380],['ثَوْبٌ','Baju',379],['وَرَقٌ','Daun',381]]]
]
export const dialogues=[
['السَّلَامُ عَلَيْكُمْ','وَعَلَيْكُمُ السَّلَامُ','Jawaban salam'],
['مَا اسْمُكَ؟','اِسْمِي أَحْمَدُ','Nama Ahmad'],
['مَا اسْمُكِ؟','اِسْمِي نَادِيَةُ','Nama Nadia'],
['كَيْفَ الْحَالُ؟','بِخَيْرٍ، الْحَمْدُ لِلّٰهِ','Menanyakan kabar']]
export const levels=['Kotak Suara','Cari Kata','Kartu Kembar','Balon Kata','Petualangan','Jejak Huruf','Bengkel Kata','Misi Kristal']
export const specials=['Saling Menyapa','Album Luqman','Pentas Hobi','Antarkan Surat','Pesanan Nadia','Kuas Pelangi']
export const games=Array.from({length:50},(_,id)=>{
 const w=Math.min(5,Math.floor(id/8)),l=id%8
 return {id,w,l:id>=48?8:l,title:id===48?'PAS · Dunia 1–3':id===49?'PAT · Dunia 4–6':(l===4?specials[w]:levels[l]),world:id>=48?'Evaluasi':book[w][0]}
})
export const avatars=[104,105,151,152,196,199,12,205]
export const bare=x=>x.normalize('NFC').replace(/[\u064b-\u065f\u0670]/g,'').replace(/ /g,'')
const q=(type,word,pool,extra={})=>({type,word,pool:pool.filter(e=>e[1]!==word[1]),...extra})
export function quiz(id){
 const g=games[id],{w,l}=g, words=book[w][5]
 const list=(size,offset=0,from=words)=>Array.from({length:size},(_,i)=>from[(i+offset)%from.length])
 if(l===8){
  const units=id===48?[0,1,2]:[3,4,5]
  return units.flatMap((n,i)=>{
   const dict=book[n][5]
   return (n===3?[1,6,13,18]:n===5?[3,5,9,11]:[1,2,3,4]).map((idx,j)=>q(['listen','read','pop','spell'][j],dict[idx],dict))
  })
 }
 if(l===5) return [...book[w][2]].map(ch=>q('trace',[ch,'Huruf '+ch,ch],[]))
 if(l===6)return list(4,1,words.filter(x=>!x[0].includes(' '))).map(word=>q('spell',word,words))
 if(l===2)return list(4,w===3?9:1).map(word=>q('memory',word,words))
 if(l===4){
  if(w===0)return dialogues.map(([prompt,a,b],i)=>q('dialog',[a,b,i],dialogues.map(([,s,t],j)=>[s,t,j]),{prompt}))
  if(w===1)return words.slice(0,6).map((word,i)=>q('listen',word,words,{prompt:['هَذَا أَبِي','هَذِهِ أُمِّي','هَذَا أَخِي','هَذِهِ أُخْتِي','هَذَا جَدِّي','هَذِهِ جَدَّتِي'][i]}))
  if(w===2){
   const tools=[[1,'📚'],[2,'🎤'],[3,'🎨'],[5,'⚽'],[7,'🥽']].map(([i,icon])=>[words[i][0],words[i][1],icon])
   return tools.map(word=>q('tool',word,tools))
  }
  if(w===3)return words.slice(9,18).map(word=>q('path',word,words.slice(9)))
  if(w===4)return [4,8,2,1,5,7].map(i=>q('fruit',words[i],words.slice(1)))
  if(w===5)return [1,5,7,3,2].map((i,j)=>q('paint',words[i],words.slice(0,9),{target:[379,328,380,213,381][j]}))
 }
 const n=l===7?10:Math.min(words.length,6)
 return list(n,l===7&&w===3?5:l===3?(w===3?13:3):l===1?(w===3?6:2):0).map((word,i)=>q(l===7?['listen','read','pop','read','spell'][i%5]:['listen','read','','pop'][l],word,words))
}
export function measure(id,events){
 const qs=quiz(id)
 if(!Array.isArray(events)||qs.length!==events.length)throw Error('Misi belum selesai.')
 const wrong=events.map(a=>{
  if(!Array.isArray(a)||a.length>200||a.some(t=>typeof t!=='string'||t.length>64))throw Error('Jawaban tidak valid.')
  return a
 })
 const missed=wrong.filter(a=>a.length).length, errors=wrong.flat().length
 return {id,wrong,missed,errors,total:qs.length,score:Math.round((qs.length-missed)*100/qs.length)}
}
