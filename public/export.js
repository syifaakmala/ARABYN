// Minimal OOXML workbook. All user input is inline text, never formulas.
export function archive(files){
 const u16=x=>[x&255,x>>8&255],u32=x=>[...u16(x),...u16(x>>>16)]
 const bytes=s=>typeof s==='string'?new TextEncoder().encode(s):s
 const local=[],index=[]
 let offset=0,count=0,size=0
 for(const [key,data] of Object.entries(files)){
  const path=bytes(key),payload=bytes(data)
  let crc=-1
  for(const b of payload){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^(crc&1?0xedb88320:0)}
  const info=[...u16(20),0,8,0,0,0,0,33,0,...u32(~crc),...u32(payload.length),...u32(payload.length),...u16(path.length),0,0]
  const header=new Uint8Array([80,75,3,4,...info,...path])
  const line=new Uint8Array([80,75,1,2,20,0,...info,...Array(10).fill(0),...u32(offset),...path])
  local.push(header,payload);index.push(line);size+=line.length
  offset+=header.length+payload.length;count++
 }
 return new Blob([...local,...index,new Uint8Array([80,75,5,6,0,0,0,0,...u16(count),...u16(count),...u32(size),...u32(offset),0,0])],{type:'application/zip'})
}
export function excel(rows){
 const xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const office='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
 const link=(type,target)=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`
 const cols=rows[0].map((s,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.min(54,Math.max(12,...rows.slice(0,100).map(r=>String(r[i]??'').length*1.25+4)))}" customWidth="1"/>`).join('')
 const sheet=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{
  const ref=String.fromCharCode(65+j)+(i+1)
  return typeof v==='number'?'<c r="'+ref+'"><v>'+v+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>'
 }).join('')+'</row>').join('')
 return archive({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':link('officeDocument','xl/workbook.xml'),
 'xl/workbook.xml':`<workbook xmlns="${office}" xmlns:r="${rel}"><sheets><sheet name="Hasil" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':link('worksheet','worksheets/sheet1.xml'),
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${office}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${sheet}</sheetData><autoFilter ref="A1:${String.fromCharCode(64+rows[0].length)}${rows.length}"/></worksheet>`
 })
}
export function download(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
