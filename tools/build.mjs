import {rm,cp,writeFile,readdir} from 'node:fs/promises'
await rm('dist',{recursive:true,force:true})
await cp('public','dist',{recursive:true})
const files=(await readdir('public/suara')).filter(x=>/^[a-z0-9_-]+\.(mp3|ogg|m4a|webm|wav)$/i.test(x))
await writeFile('dist/suara/list.json',JSON.stringify(files))
console.log('Piko siap. '+files.length+' berkas suara kustom.')
