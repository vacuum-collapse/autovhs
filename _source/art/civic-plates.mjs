// Artwork for the six counter inserts under the original 1055 × 1491
// council prints. This compositor runs at build time with URW Base 35.
// node art/civic-plates.mjs > plates.svg
// inkscape --export-width=3165 --export-filename=plates.png plates.svg
// magick plates.png -filter Mitchell -resize 1055x557 inserts.png
// magick posters.png inserts.png -append -quality 91 print-civic.webp
import {readFileSync} from 'node:fs'

const faces=[
  ['NimbusSans-Regular','Nimbus Sans','normal'],
  ['NimbusSans-Bold','Nimbus Sans','bold'],
  ['NimbusSansNarrow-Bold','Nimbus Sans Narrow','bold'],
  ['NimbusRoman-Bold','Nimbus Roman','bold'],
  ['URWGothic-Demi','URW Gothic','bold'],
  ['NimbusMonoPS-Bold','Nimbus Mono PS','bold']
]
const metrics=faces.map(([name])=>{
  const table=[]
  const file=readFileSync('/usr/share/fonts/type1/urw-base35/'+name+'.afm','utf8')
  for(const [,n,w] of file.matchAll(/^C (\d+) ; WX (\d+)/gm))table[+n]=Number(w)/1000
  return table
})
const light='#f5ecd4',ivory='#fff9e8',ink='#171915',maroon='#84251c',coral='#bd4428'
const blue='#133651',fir='#144139',teal='#01686a',mint='#c5dcd5',leaf='#bcda5d'
let source='<svg xmlns="http://www.w3.org/2000/svg" width="1055" height="557" viewBox="0 0 1055 557">\n'
const write=t=>source+=t+'\n'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
function box(x,y,w,h,fill=ink,r=0,stroke='none',weight=1){
  write(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}" />`)
}
function path(d,fill=ink,stroke='none',weight=1){
  write(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round" />`)
}
function disc(x,y,r,fill=ink){
  write(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" />`)
}
function text(x,y,w,s,size,font=1,paint=ink,tracking=0,align=.5,expand=0){
  const [,family,weight]=faces[font]
  const width=[...s].reduce((v,c)=>v+(metrics[font][c.charCodeAt(0)]||.5)*size,0)
  const span=width+(s.length-1)*tracking
  const k=Math.min(w/span,1+expand)
  const X=x+(w-span*k)*align
  write(`<text transform="translate(${X} ${y}) scale(${k} 1)" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${paint}" letter-spacing="${tracking}">${esc(s)}</text>`)
}
const group=(x,y,k=1)=>write(`<g transform="translate(${x} ${y}) scale(${k})">`)
const end=()=>write('</g>')

// A small identifying mark on borough equipment. The three broad
// pen strokes echo the river symbol on the branch library doors.
function river(x,y,k,paint){
  group(x,y,k)
  path('M0 26 Q11 15 28 18 Q43 20 53 5 L74 2 Q61 9 56 23 Q34 32 19 24 Z',paint)
  path('M3 32 Q12 26 26 29 T55 30 L50 35 Q39 38 25 34 T1 36 Z',paint)
  path('M8 40 Q18 36 28 39 Q38 42 46 39 L43 43 Q32 45 24 42 Q17 40 8 43 Z',paint)
  end()
}

// Pointing finger printed down towards the amber push key. The cuff,
// knuckle hatching, nail and three curled fingers are separate cuts.
function hand(x,y,k){
  group(x,y,k)
  path('M16 3 H72 L68 20 H19 Z M20 22 H68 V29 H20 Z',ivory,ink,3.8)
  path('M24 7 H68 M23 10 H67 M23 14 H57 M22 17 H60', 'none',ink,2.2)
  disc(62,14,3.4)
  path('M26 30 Q21 37 17 42 C8 51 9 64 16 70 L22 73 Q21 82 30 82 Q39 83 40 76 Q40 85 48 85 Q57 85 56 74 L57 103 Q56 115 62 120 Q70 123 71 112 L73 85 L76 63 Q77 46 66 30 Z',ivory,ink,3.8)
  path('M19 48 Q18 58 22 65 L22 75 M35 49 L38 68 L40 77 M50 48 Q53 58 54 68 L56 76 M68 49 Q59 55 56 73 M24 45 Q24 40 29 38 M38 45 L43 40 M53 43 L56 39','none',ink,2.5)
  path('M13 54 Q13 62 16 65 M25 67 L31 69 M27 70 L32 72 M42 68 L49 69 M43 72 L50 73 M60 85 L67 85 M59 88 L67 88 M62 104 Q66 101 69 104 L69 114 Q65 116 62 113 Z','none',ink,1.9)
  path('M25 29 L19 40 L32 31 L33 28 M62 30 L72 47 L66 30 M24 77 Q28 83 36 78 M42 78 Q49 83 54 79',ink)
  end()
}

// 1980s enamelled legend, single button.
box(0,0,720,211,light)
box(14,13,692,185,'none',14,maroon,4)
box(21,20,678,171,'none',8,maroon,1.5)
river(37,25,.66,maroon)
text(107,52,451,'RIVERDALE BOROUGH COUNCIL',24,2,maroon,3.24,.5,.21)
box(35,63,526,3.4,maroon)
text(29,135,540,'TAKE A NUMBER',80,2,ink,.18,.5,.08)
text(36,174,525,'Keep your ticket until called',31,0,ink,.88,.5,.18)
hand(588,28,1.08)
text(582,177,107,'PRESS',26,2,maroon,2.2)

// 1990s self-adhesive transfer with a numbered service sequence.
group(0,211)
box(0,0,720,260,'#eff2ee')
box(12,11,696,238,blue,8)
box(16,15,688,230,'#f4f3e9',5)
box(16,15,688,49,teal,3)
river(33,15,.95,'#fff')
text(125,51,541,'Riverdale Borough Council',37,4,'#fff',1.8,0,.24)
for(const [i,t] of ['PRESS ONCE','TAKE YOUR TICKET','WATCH THE DISPLAY'].entries()){
  const y=98+i*57
  disc(59,y,23,i===0?teal:blue)
  text(37,y+12,44,''+(i+1),32,1,'#fff')
  text(104,y+14,429,t,42,1,blue,.12,0,.024)
  if(i<2)box(96,y+28,455,1.6,'#75948d')
}
path('M547 85 H657 L657 182 H682 L643 230 L601 182 H629 L629 112 H547 Z',teal)
path('M550 121 H615 V129 H550 Z',leaf)
end()

// The maker and telephone labels were printed separately.
group(0,471)
box(0,0,360,86,ivory)
box(8,8,344,70,fir,3)
disc(54,41,27,ivory)
disc(54,41,14,fir)
path('M52 43 H65 L92 67 H78 Z',ivory)
text(98,43,243,'CROWNWAY',34,4,ivory,1.48,.5,.13)
text(97,66,247,'QUEUING SYSTEMS',17,1,ivory,2.3,.5,.28)
box(360,0,360,86,'#fff8d5')
box(370,10,340,66,'none',3,coral,3)
text(374,34,331,'FOR SERVICE PLEASE RING',19,2,ink,2.27)
text(374,67,331,'01632  960 402',39,1,maroon,1.87)
end()

// Back of the hinged door. The pen marks cross two of the ruled lines.
group(720,0)
box(0,0,335,273,'#e6e3bc')
box(16,15,303,245,'none',0,fir,2)
box(15,14,305,34,fir)
text(19,38,297,'MAINTENANCE RECORD',23,2,ivory,1.45)
text(21,71,75,'DATE',17,1,fir)
text(101,71,135,'WORK',17,1,fir)
text(240,71,75,'BY',17,1,fir)
for(const x of [98,239])box(x,45,1.53,214,fir)
for(let i=0;i<5;i++)box(17,77+i*36,302,1.3,fir)
for(const [i,s] of ['CLEAN HEAD','TEST FEED','NEW ROLL'].entries()){
  const y=100+36*i
  text(21,y,73,['26-04','11-07','16-10'][i],19,5,blue)
  text(101,y,135,s,18,5,blue)
  group(252,y-19,1-.08*i)
  path('M-3 15 Q8 2 19 1 Q23 0 10 14 L3 22 Q10 13 32 4 Q40 2 25 20 L40 7 L36 15 Q43 11 49 14 M-3 25 Q11 20 54 16','none',blue,2.65)
  end()
}
text(20,249,72,'1996',17,5,fir)
end()

group(720,273)
box(0,0,335,284,'#eaede1')
box(10,11,315,261,'none',0,blue,3)
box(11,11,313,66,blue)
text(22,39,291,'WESTCROSS',25,1,'#fff',2.4)
text(20,64,295,'DISTRICT COUNCIL',17,1,'#fff',1.38)
text(23,110,289,'Reception and',33,3)
text(23,141,289,'visitor training',33,3)
box(32,153,271,2,blue)
text(22,180,291,'LATE SESSION',17,1,blue,1.36)
text(19,224,297,'4.02 pm',48,3,maroon)
text(19,258,297,'Please use side door',23,1,blue)
end()
write('</svg>')
process.stdout.write(source)
