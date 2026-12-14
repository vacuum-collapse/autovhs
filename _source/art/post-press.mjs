// Original printing masters. The resident hall uses one WebP with mipmaps.
// Supply the separately generated 3 x 2 illustration plate for the notices.
// Usage: node art/post-press.mjs output.svg illustrated-plate.png
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const parts=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2048" height="1792" viewBox="0 0 2048 1792">']
const add=s=>parts.push(s)
const open=(x,y,r=0)=>add('<g transform="translate('+x+','+y+') rotate('+r+')">')
const close=()=>add('</g>')
const rect=(x,y,w,h,t,r=0)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+t+'"/>')
const circ=(x,y,r,c)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>')
const path=(d,c,w=1)=>add('<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>')
const fill=(d,c)=>add('<path d="'+d+'" fill="'+c+'"/>')
const frame=(x,y,w,h,c,t=1)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,t)
const line=(x,y,w,c,t=1)=>path('M'+x+' '+y+'h'+w,c,t)
const blue='#24456b',ink='#212122',forest='#105c49',red='#a3201d',gold='#eab747'
const cream='#edead9',white='#fcfbf2',navy='#142030',pencil='#939286'
const fonts=['Nimbus Sans','Nimbus Sans Narrow','Nimbus Mono PS','Nimbus Roman','URW Bookman','Z003']
function type(s,x,y,size,c=ink,f='0',anchor='start'){
  let label=String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  add('<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+
    '" style="font-family:'+fonts[+f[0]]+';font-size:'+size+'px;font-weight:'+(f.includes('b')?'bold':'normal')+
    ';font-style:'+(f.includes('i')?'italic':'normal')+'">'+label+'</text>')
}
const centre=(s,x,y,size,c,f)=>type(s,x,y,size,c,f,'middle')
const number=(n,x,y,size,c,f='0b')=>centre((''+n).padStart(2,'0'),x,y,size,c,f)
const pad=(s,n)=>(''+s).padStart(n,'0')
function bars(x,y,w,h,s=51,c=ink){
  for(let i=0;i<w-3;){
    s=(29*s+413)%3791
    let d=s%3===0?2.45:1.04
    rect(x+i,y,d,h,c)
    i+=d+1.12*(s%7===0?2:1)
  }
}
function diamond(x,y,r,c){
  fill('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',c)
}
function division(x,y,s,c=red){
  add('<g transform="translate('+x+','+y+') scale('+s+')">')
  for(let i=0;i<3;i++)line(1+2*i,4+4*i,15,c,2)
  fill('M10 1h16Q34 1 32 7Q30 12 23 12H18L17 16H11L15 5H25Q21 9 23 9H25Q29 9 29 6Q29 4 25 4H9Z',c)
  type('County Post',36,15,18,c,'3b')
  close()
}
function counterfoil(x,y,name,n,c=blue){
  open(x,y)
  rect(0,0,224,215,white)
  frame(8,8,208,198,c,1.3)
  division(14,14,.91,c)
  line(8,35,208,c)
  centre(name,112,54,17,c,'1b')
  for(let i=0;i<7;i++){
    const y=65+i*16
    line(8,y,208,c,.67)
    type(['Office','Walk','Date','Tied at','For','By','Seal'][i],14,y+11,9,c,'0b')
    type(['W. CROSS','17 / '+(n?'B':'A'),'16 OCT 96','04.02','REC 402',n?'  M S':'   –',n?'7414':'7417'][i],65,y+12,14,ink,[0,1,2].includes(i)?'2b':'5')
  }
  path('M60 65v112',c)
  line(8,177,208,c)
  type('P. 96   /   2    (Rev. 8/93)',13,194,8,c)
  bars(110,182,97,17,29+n)
  close()
}
function art(i,x,y,d){
  if(!process.argv[3])return
  const scale=d/498
  add('<defs><clipPath id="crop'+i+'"><rect x="'+x+'" y="'+y+'" width="'+d+'" height="'+d+'"/></clipPath></defs>')
  add('<g clip-path="url(#crop'+i+')"><image x="'+(x-(i%3*512+7)*scale)+'" y="'+
    (y-(Math.floor(i/3)*512+7)*scale)+'" width="'+(1536*scale)+'" height="'+(1024*scale)+
    '" preserveAspectRatio="none" xlink:href="file://'+resolve(process.argv[3])+'"/></g>')
}
const campaign=[
  ['Lift with care','Bend your knees. Keep the load close.','Ask for help with heavy mail.'],
  ['Stop the belt first','Hands and sleeves clear of the rollers.','Isolate before clearing jams.'],
  ['Push the cage','Stack below eye level. Keep both hands','on the bar and go at walking pace.'],
  ['The last collection','Christmas posting dates are on display','at your local post office.'],
  ['One line matters','Write the postcode clearly on the last','line of the address. It saves time.'],
  ['First light','Every morning begins the night before.','Thank you to all our early shift staff.']
]
for(const [i,[heading,line1,line2]] of campaign.entries()){
  open(i*304,0)
  const safe=i<3,body=safe?white:cream,spot=[blue,red,forest,red,blue,navy][i]
  rect(0,0,304,430,body)
  if(safe){
    rect(0,0,304,33,spot)
    type('SAFETY AT WORK',15,24,16,white,'0b')
    type('S / 0'+(i+5),287,22,10,white,'2b','end')
    art(i,37,42,230)
    centre(heading,152,309,35,spot,'1b')
    line(15,324,274,spot,2)
    centre(line1,152,348,14,ink,'1')
    centre(line2,152,367,14,ink,'1')
    line(15,387,274,spot,1)
    type('Operations Division   9 / 89',287,409,9,spot,'0b','end')
    division(15,394,.86,spot)
  }else{
    rect(0,0,304,279,spot)
    art(i,23,11,258)
    type(heading,14,318,32,spot,'3b')
    type(line1,15,340,14,ink,'0')
    type(line2,15,357,14,ink,'0')
    line(14,375,275,spot,1)
    division(130,386,1.14,red)
    type('MP 96 / '+(21+i),14,412,8,ink,'0')
  }
  close()
}
counterfoil(1824,0,'INLAND   •   RECEIPT',0)
counterfoil(1824,215,'INLAND   •   TRANSFER',1,red)
// Sign enamel. Number strokes are composed in a single plane.
open(0,430)
rect(0,0,464,320,'#fcf9e9')
frame(13,13,438,294,navy,7)
frame(22,22,420,276,navy,1.4)
centre('17',229,277,324,'#151921','0b')
close()
for(let i=0;i<4;i++){
  const bay=i<2,sgn=i%2?1:-1
  open(464+400*(i%2),430+160*(i>>1))
  rect(0,0,400,160,forest)
  frame(11,10,378,140,white,2)
  centre(bay?'17':'Way out',sgn>0?129:268,bay?132:103,bay?136:57,white,bay?'0b':'1b')
  open(sgn>0?301:99,80,sgn>0?0:180)
  fill('M-65 -9H28L-4 -41L10 -55L66 0L10 55L-4 41L28 9H-65Z',white)
  close()
  close()
}
for(let i=0;i<4;i++){
  open(1264+392*(i%2),430+160*(i>>1))
  const c=[red,red,blue,navy][i]
  rect(0,0,392,160,c)
  line(14,47,364,white,1.4)
  division(16,13,1.22,white)
  type('INLAND  /  '+(5+i),374,32,15,white,'0b','end')
  type(['Inward letters','Outward mail','Packet office','Parcels'][i],15,114,50,white,'0b')
  line(15,136,362,white,2.4)
  close()
}
// Screen-print stencil applied to both sides of UV-unwrapped hessian.
for(let i=0;i<2;i++){
  open(i*512,750)
  rect(0,0,512,360,'#fafafa')
  for(let j=0;j<2;j++){
    open(j*256,0)
    for(const x of [38,218])for(const d of [0,5]){
      rect(x+d,8,2.5,344,'#776f63')
    }
    const c=i?'#151718':'#231f18'
    type(i?'MB 84':'GH 69',57,99,10,c,'1b')
    type(i?'10 / 93':'06 / 82',57,111,10,c,'1b')
    type('154',178,105,14,c,'2b')
    if(i){
      centre('MAX. LOAD  11 KG',128,139,17,c,'1b')
      rect(49,155,158,36,c)
      centre('County Post',128,182,27,white,'3b')
      centre('GREAT BRITAIN',128,218,23,c,'1b')
      centre('INLAND',128,247,11,c,'0b')
    }else{
      centre('POST OFFICE',128,168,28,c,'1b')
      line(59,178,138,c,3)
      centre('GREAT BRITAIN',128,207,23,c,'1b')
      centre('LETTERS',128,242,17,c,'1b')
      for(let k=0;k<8;k++)rect(67+k*17,113,2,115,'#fafafa')
    }
    close()
  }
  close()
}

const destinations=[
  ['Secretary', '9 Carden Place','ALDERSEA','AR2 7BB'],
  ['The Warden','Dunley Court','DUNLEY','D9 1PE'],
  ['Customer Accounts','PO Box 96','WESTCROSS','WX4 0TT'],
  ['The Porter','Station Approach','BRETTON','BN8 1LA'],
  ['Room 402','Borough Offices','WESTCROSS','WX4 0HQ'],
  ['Records Office','5 Cooper Lane','HARLOWBY','HB8 3PU'],
  ['The Works Manager','North Depot','BRIDLE','B4 6TN'],
  ['Night Reception','Arcade House','WESTCROSS','WX4 0HQ']
]
function cancel(x,y,s,r,c){
  open(x,y,r)
  for(const d of [23,21,14]){
    circ(0,0,d*s,c)
    circ(0,0,d*s-1.1,'#e1d8c6')
  }
  centre('WESTCROSS',0,-15*s,5*s,c,'1b')
  centre('16 X',0,-2*s,11*s,c,'2b')
  centre('1996',0,8*s,9*s,c,'2b')
  centre('M S C',0,19*s,5*s,c,'1b')
  for(let i=0;i<5;i++){
    const y=s*(i*6-12)
    path('M'+(26*s)+' '+y+'q'+(8*s)+' -5 '+(18*s)+' 0t'+18*s+' 0t'+18*s+' 0',c,.74*s)
  }
  close()
}
for(let i=0;i<8;i++){
  if(i>=6)add('<g transform="translate('+(1536+174*(i-6))+' 930) scale(.6796875 .67777778)">')
  else open(1024+256*(i%4),750+180*(i>>2))
  const colour=[white,'#e0c290','#ebf0f3',cream,'#f3e7d8','#a7c8da','#e1bf8e',cream][i]
  rect(0,0,256,180,colour)
  if(i===2||i===5){
    for(let n=0;n<16;n++)for(const y of [0,171]){
      fill('M'+(n*16-4)+' '+(y+9)+'l6 -9h12l-6 9Z',n%2?red:blue)
    }
    for(let n=0;n<10;n++)for(const x of [0,247])fill('M'+x+' '+(n*17+10)+'l9 6v11l-9 -6Z',n%2?blue:red)
    rect(17,21,49,21,blue)
    centre('AIR MAIL',41,30,7.8,white,'0b')
    centre('PAR AVION',41,39,7.8,white,'1')
  }
  if(i%3===0){
    rect(65,64,147,80,'#afaea7',7)
    rect(68,67,142,75,white,6)
    division(13,17,.57,blue)
    type('Customer Services',13,39,8,blue,'1')
  }
  const stamp=['#6c4a6b',red,blue,forest][i%4]
  open(208-i%2*4,15+i%3*3,i%2?1.8:-4.3)
  rect(0,0,29,36,white)
  for(let a=0;a<8;a++)for(const b of [0,36])circ(a*4,b,1.4,colour)
  for(let a=0;a<10;a++)for(const b of [0,29])circ(b,a*4,1.4,colour)
  rect(2,2,25,32,stamp)
  diamond(18,15,9,white)
  diamond(18,15,7,stamp)
  type(i%3?'26':'20',4,31,9,white,'3b')
  close()
  add('<g opacity=".63">')
  cancel(166,33+i%2*3,.91,i%3*9-6,'#26252a')
  close()
  const pen=i%3===1
  open(78,82,pen?-2.8:0)
  for(let q=0;q<4;q++)type(destinations[i][q],0,q*15,pen?14:11,pen?blue:ink,pen?'5':'2')
  close()
  if(i%2===0)for(let k=0;k<37;k++)rect(43+k*3,151,1.21,k%4===0?8:4,'#e88d68')
  close()
}
// A dial and the visible crowns of the two time cards share the margin
// of the last pair of smaller envelopes. The hands are separate geometry.
open(1884,930)
rect(0,0,164,164,ink)
circ(82,82,76,'#7b6951')
circ(82,82,74,'#dfd6bf')
circ(82,82,70,cream)
for(let i=0;i<60;i++){
  open(82,82,i*6)
  path('M0 -69v'+(i%5===0?7:3.5),ink,i%5===0?2.45:.9)
  if(i%5===0){
    open(0,-50,-i*6)
    centre(i/5||12,0,6,18,ink,'1b')
    close()
  }
  close()
}
centre('HARCROFT',82,61,8,ink,'3b')
centre('LEEDS',82,67,5,ink,'0')
centre('ELECTRIC',82,111,6,ink,'1b')
circ(82,82,5,ink)
close()
for(let i=0;i<2;i++){
  open(1536+80*i,1052)
  const c=i?red:blue
  rect(0,0,80,58,i?'#efe2b9':cream)
  type('No.',7,23,11,c,'1b')
  type(i?'417':'402',29,25,20,ink,'2b')
  line(6,29,68,c,1)
  type('W/E  19 OCT 96',9,39,7,ink,'2')
  type('04.02',34,51,11,c,'2b')
  close()
  open(1696+94*i,1052)
  rect(0,0,94,58,cream)
  frame(6,6,82,46,c,1.5)
  centre(i?'OUT':'IN',47,40,30,c,'0b')
  close()
}
const labels=['North East','Midlands','Wales','South West','Scotland','Westcross','London E.C.','East Anglia']
for(let i=0;i<8;i++){
  open((i%4)*240,1110+(i>>2)*96)
  rect(0,0,240,96,cream)
  frame(8,8,224,80,ink,1.7)
  rect(13,13,51,70,i%2?blue:red)
  number(i+11,38,61,33,white,'1b')
  type('INLAND   •   SORTING OFFICE',72,26,10,ink,'1b')
  line(72,34,152,ink,.88)
  type(labels[i],72,60,26,ink,'1b')
  type('CLOSE '+pad(2+(i>>1),2)+' '+(i%2?'45':'15'),72,77,12,ink,'2b')
  close()
}
// Pin-fed daily duty sheet and calibrated parcel scale.
open(960,1110)
rect(0,0,128,192,white)
division(14,11,.66,red)
type('Night despatch',14,37,14,ink,'1b')
for(let i=0;i<14;i++){
  if(i%2===0)rect(12,48+i*9,104,9,'#dbe5e1')
  type('D'+(12+i)+'   '+pad(2+i%4,2)+' '+pad(13+i*3,2)+'   '+pad(328+i*23,4),16,55+i*9,6.8,ink,'2')
  for(const x of [8,120])circ(x,53+i*9,1.52,pencil)
}
frame(13,91,104,11,red,1.1)
close()
open(1088,1110)
rect(0,0,192,192,'#222422')
for(const [r,c] of [[91,pencil],[87,ink],[84,cream]])circ(96,96,r,c)
for(let i=0;i<=80;i++){
  const a=-142+284*i/80
  open(96,96,a)
  path('M0 -80v'+(i%10===0?11:i%5===0?8:5),ink,i%10===0?1.6:.76)
  if(i%10===0){
    open(0,-57,-a)
    centre(i/5,0,5,14,ink,'1b');close()
  }
  close()
}
centre('WILTON',96,77,10,red,'3b')
centre('16 kg',96,129,13,ink,'0b')
centre('CLASS III',96,141,7,ink,'0')
path('M96 96L43 137',red,3)
circ(96,96,6,ink);circ(96,96,3,pencil)
close()
open(1280,1110)
rect(0,0,256,192,gold)
frame(9,9,238,174,ink,4)
fill('M45 31L80 96H10Z',ink)
fill('M45 44L69 89H21Z',gold)
centre('!',45,82,35,ink,'0b')
type('KEEP',89,60,43,ink,'1b')
type('CLEAR',89,98,43,ink,'1b')
line(18,110,220,ink,1.7)
centre('Isolate before lifting guard',128,139,19,ink,'1b')
centre('REPORT ANY DEFECT',128,162,14,ink,'0b')
close()
for(let i=0;i<4;i++){
  open(1536+256*(i%2),1110+(i>>1)*96)
  const c=[navy,forest,red,blue][i]
  rect(0,0,256,96,cream)
  frame(6,6,244,84,c,2)
  centre(['THIS WAY UP','RETURN TO SENDER','FRAGILE','INLAND POST'][i],128,51,[32,22,44,32][i],c,'1b')
  line(19,60,218,c,1.4)
  centre(['KEEP DRY','INSUFFICIENT ADDRESS','HANDLE WITH CARE','TARE   44 kg'][i],128,79,13,c,'0b')
  close()
}
for(let i=0;i<4;i++){
  const c=[red,forest,gold,blue][i],v=i===2?ink:white
  open(144*i,1302)
  rect(0,0,144,208,cream)
  rect(0,0,144,67,c)
  circ(72,18,10,'#b4995f');circ(72,18,6,'#332e29')
  centre(['REGISTERED','SECOND CLASS','LATE FEE','AIR MAIL'][i],72,53,18,v,'1b')
  number([16,18,17,14][i],72,131,75,ink,'0b')
  line(13,144,118,ink,1)
  centre('WESTCROSS',72,165,18,ink,'1b')
  centre('WX4   /   402',72,185,14,ink,'2b')
  close()
  open(576+128*i,1302)
  rect(0,0,128,208,i===0?'#eadcaf':white)
  frame(8,9,112,190,c,2)
  circ(64,22,7,pencil);circ(64,22,4,'#372e21')
  rect(13,36,102,25,c)
  centre(['MAIL 17','PACKETS','T. P. O.','INLAND'][i],64,55,18,v,'1b')
  for(let j=0;j<4;j++){
    type(['BAG NO.','DATE','ROUTE','OFFICER'][j],16,72+j*22,7,ink,'0b')
    type([417+i+'-8','16 OCT 96','04.02','M. S.'][j],38,83+j*22,12,blue,j===3?'5':'2b')
    line(13,86+j*22,102,c,.7)
  }
  bars(15,159,99,29,23+i)
  close()
}
open(1088,1302)
rect(0,0,576,208,cream)
frame(9,9,558,190,red,4)
rect(15,15,546,47,red)
division(28,24,1.85,white)
type('WESTCROSS   /   N',545,49,19,white,'0b','end')
type('Inward',24,154,97,ink,'0b')
type('packets',354,151,57,ink,'1b')
type('NIGHT DUTY    •    SECTION B',29,184,19,ink,'1b')
close()
open(1664,1302)
rect(0,0,196,208,white)
division(11,14,.91,red)
type('Revised duties',11,56,22,blue,'3b')
type('From 14 October 1996',11,71,11,blue,'0')
for(let i=0;i<10;i++){
  const y=79+i*11
  line(11,y,174,ink,.68)
  type('TO '+(14+i)+'     '+pad(1+i%4,2)+' '+pad(7+4*i,2)+'     '+pad(212+137*i,4),13,y+8,8.5,ink,'2')
}
frame(10,122,174,12,red,1.1)
close()
open(1860,1302)
rect(0,0,188,208,white)
rect(0,0,188,47,red)
centre('OCTOBER   1996',94,32,19,white,'0b')
for(let j=0;j<7;j++)centre('MTWTFSS'[j],23+j*24,68,13,ink,'1b')
for(let k=1;k<=31;k++){
  const x=23+(k%7)*24,y=92+Math.floor(k/7)*23
  centre(k,x,y,15,k%7===6?red:ink,'1b')
  if(k===16)path('M'+(x-12)+' '+(y-5)+'a12 11 0 1 0 24 0a12 11 0 1 0 -24 0',red,1.6)
}
close()
// Drop-in destination cards and worn route headers.
const names=['York','Cardiff','Bristol','Oxford','Sheffield','Derby','Reading','Carlisle','Liverpool','Leeds','Durham','Dundee','Glasgow','Edinburgh','Stirling','Exeter','Worcester','Bath','Leicester','Lancaster','Westcross','Reception','Office 402','Infirmary']
for(let i=0;i<24;i++){
  open(i%8*256,1510+(i>>3)*70)
  const bg=[cream,white,'#f5df99','#e9e9dc','#eadcc8','#f4e4cc'][i%6]
  rect(0,0,256,70,bg)
  rect(10,10,42,50,i%5?ink:red)
  number(11+i,31,45,23,white,'1b')
  type(names[i],62,47,34,ink,'1b')
  close()
}
for(let i=0;i<16;i++){
  open(i*128,1720)
  rect(0,0,128,72,i%2===0?white:'#ffe285')
  frame(8,7,112,58,ink,2)
  centre((i%2?'B':'A')+' '+(8+i),64,54,49,ink,'1b')
  close()
}
add('</svg>')
writeFileSync(process.argv[2],parts.join('\n'))
