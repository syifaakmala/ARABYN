export const $=s=>document.querySelector(s)
export const safe=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
export const btn=(a,text,cls='',props='')=>`<button type="button" data-do="${safe(a)}" class="${cls}" ${props}>${text}</button>`
export const img=(n,alt='',cls='')=>`<img class="${cls}" src="/art/${n}.jpg" alt="${safe(alt)}" draggable="false">`
export const arab=v=>`<b lang="ar" dir="rtl">${safe(v)}</b>`
export const pic=(v,alt='')=>typeof v==='number'?img(v,alt,'pic'):v.startsWith('#')?`<i class="swatch" style="background:${v}"></i>`:`<span class="emoji">${v}</span>`
export const field=(name,hint,type='text',props='')=>`<input name="${name}" type="${type}" aria-label="${hint}" placeholder="${hint}" required ${props}>`
export const out=html=>{$('#app').innerHTML=html;window.scrollTo(0,0)}
export const modal=(html,cl='')=>{
 const el=$('#modal');el.className=cl;el.innerHTML=btn('close','×','x','aria-label="Tutup"')+html
 if(!el.open)el.showModal();el.scrollTop=0
}
export const close=()=>$('#modal').close()
let timer
export function toast(txt){const el=$('#toast');el.textContent=txt;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),3600)}
export const date=t=>new Date(t).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'})+' WIB'
export const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const controls=()=>btn('sounds','♫','round','aria-label="Atur suara"')+btn('help','?','round','aria-label="Bantuan"')
export const back=(to='home')=>btn(to,'←','round','aria-label="Kembali"')
export const head=(title,action='home',tail='')=>`<header>${back(action)}<strong>${safe(title)}</strong><div class="row">${tail}${controls()}</div></header>`
export const frame=(content,cls='')=>out(`<div class="view ${cls}">${content}</div>`)
