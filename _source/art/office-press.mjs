// Rebuild the Office Supply plate with node art/office-press.mjs supplied-sheet.png office.svg
// Requires Inkscape, ImageMagick, URW Base 35 and the eight-panel 1536 x 1024
// source illustration. No artwork is downloaded or required at runtime.
import {readFileSync,writeFileSync} from 'node:fs'
const source=readFileSync(process.argv[2]).toString('base64')
const svg=['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1536" height="1632" viewBox="0 0 1536 1632">',
  '<image xlink:href="data:image/png;base64,'+source+'" width="1536" height="1024"/>',
  '<g transform="translate(0,1024)">']
let state=1196492
const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const black='#232122',blue='#253a5e',felt='#1d396b',red='#a5261f',green='#215144'
const white='#fbfaf1',buff='#efe1bc',oat='#faebd0',maroon='#781820'
const face=['Nimbus Sans Narrow','Nimbus Sans','Nimbus Roman','Nimbus Mono PS','URW Bookman','Z003']
const add=v=>svg.push(v)
const rect=(x,y,w,h,c,extra='')=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+extra+'/>')
const stroke=(d,c=black,w=1,e='')=>add('<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+e+'/>')
const line=(x,y,a,b,c,w,e)=>stroke('M'+x+' '+y+' L'+a+' '+b,c,w,e)
const frame=(x,y,w,h,c,s=1,e)=>stroke('M'+x+' '+y+' h'+w+' v'+h+' h-'+w+' Z',c,s,e)
const word=(text,x,y,size,c=black,font='1',pos='start',space=0,extra='')=>{
  add('<text x="'+x+'" y="'+y+'" style="font-family:'+face[+font[0]]+';font-size:'+size+'px;text-anchor:'+pos+';letter-spacing:'+space+'px;fill:'+c+(font.includes('b')?';font-weight:bold':'')+(font.includes('i')?';font-style:italic':'')+'" '+extra+'>'+text+'</text>')
}
const centre=(txt,x,y,size,c,f,s,e)=>word(txt,x,y,size,c,f,'middle',s,e)
const begin=(x,y,z=0)=>add('<g transform="translate('+x+','+y+') rotate('+z+')">')
const end=()=>add('</g>')
const typed=(txt,x,y,h,c=blue)=>word(txt,x+rand()*.7,y+rand()*.6,h,c,'3b','start',0,'opacity="'+(.912+.084*rand())+'"')
function stamp(txt,x,y,theta,col=red,s=1){
  begin(x,y,theta)
  add('<g transform="scale('+s+')" opacity=".86">')
  frame(-47,-12,94,24,col,2)
  frame(-44.5,-9.6,89,19,col,.6)
  centre(txt,0,6,16,col,'0b',.65)
  end()
  end()
}
function wc(x,y,size,c=blue){
  begin(x,y)
  add('<g transform="scale('+size/21+')">')
  for(let j=0;j<3;j++)stroke('M0 '+(15-j*6)+' l5 5 l5 -5 l5 5 l5 -5',c,3)
  end()
  end()
}
function bars(x,y,w,h,i=0){
  let p=0
  while(p<w-3){
    const t=.7+.59*Math.floor(rand()*3)
    rect(x+p,y,t,h,black)
    p+=t+.59+Math.floor(rand()*3)*.65
  }
  centre(String(i).padStart(6,'0')+'   72  6',x+w*.5,y+h+9,8,black,'3')
}
function form(x,base,stock){
  begin(256*x,0)
  rect(0,0,256,320,base)
  for(const z of [38,158,277]){
    add('<circle cx="10" cy="'+z+'" r="3" fill="'+stock+'" opacity=".65"/>')
    add('<circle cx="10.6" cy="'+(z-.8)+'" r="2.67" fill="'+stock+'" opacity=".83"/>')
  }
}
form(0,'#eef5ef','#635947')
wc(22,16,19,green)
word('Westcross',48,31,20,green,'2b')
word('Central Stores',49,40,8,green,'1b')
word('No.  047861',153,34,13,red,'3b')
line(21,46,242,46,green,1.9)
word('STORES ISSUE RECORD',22,62,15,green,'0b','start',.57)
word('S. 18 •  Rev. 5/90',185,61,7.5,green,'0')
frame(22,71,218,156,green,1.15)
for(const [y,x,key,value] of [
  [80,26,'Department','Estates'],[80,151,'Order date','16 OCT 96'],
  [102,26,'Deliver to','NORTH ANNEX  /  ROOM 402']
]){
  word(key,x,y,7,green,'1b')
  typed(value,x+8,y+10,10)
}
line(145,71,145,93,green,.72)
for(const y of [93,116,128,143,158,173,188,203,218])line(22,y,240,y,green,.66)
for(const x of [51,100,208])line(x,116,x,227,green,.66)
for(const [x,t] of [[37,'Qty'],[75,'Stock No.'],[154,'Description'],[224,'Chk.']])centre(t,x,125,8,green,'1b')
for(const [i,[q,id,desc]] of [
  ['4','IT-111','Tray, letter, black'],['2','AF-210','File, expanding'],['1','ST-200','Stapler, std.'],['6','TP-300','Tape, clear'],['1','BK-194','Day book']
].entries()){
  const y=139+i*15
  typed(q,32,y,10)
  typed(id,58,y,10)
  typed(desc,105,y,8)
  if(i<3)stroke('M216 '+(y-3)+' l4 4 q6 -8 12 -11',felt,1.36)
}
word('Received in good order',22,239,8,green,'1b')
word('Signed',22,267,8,green,'1b')
line(53,268,236,268,green,.64)
word('M.  Rowlands',66,264,19,felt,'5i')
stamp('ISSUED',190,242,-12,red,.84)
line(22,282,240,282,green,1)
word('GREEN COPY • RETURN TO STORES',22,296,8.5,green,'1b')
word('Page 1 of 1',200,296,8,green,'0')
end()

form(1,'#faf9ef','#a39273')
line(18,42,242,42,black,1.2)
word('Estates Department',20,54,9,black,'1b')
wc(152,19,15,black)
word('Westcross',171,32,14,black,'2b')
word('MEMORANDUM',22,31,13,black,'0b','start',.49)
for(const [key,value,x,y] of [
  ['To','J. Grant',21,74],['From','M. Rowlands',137,74],
  ['Re','North Annex',21,92],['Date','9/10/96',137,92]
]){
  word(key,x,y,7.5,black,'1b')
  typed(value,x<100?45:162,y,9.3,black)
}
line(20,103,238,103,black,.7)
for(const [i,t] of [
  'The cupboard keys which came back from',
  'the North Annex have been checked. The',
  'numbers agree with the floor plan Mr',
  'Dale left in the post room in August.','','I can account for all of them except',
  'the four marked 402. Could you send',
  'someone to try the doors once more?','','Please hold the order for new ones',
  'until he reports.','','Many thanks,'
].entries())typed(t,24,124+10.2*i,9.1,black)
word('Margaret',34,275,19,felt,'5i')
begin(153,260,-7)
word('Still outstanding',0,0,13,felt,'5i')
stroke('M-3 5 q48 -5 83 0',felt,1)
end()
word('ED • 12  (3/84)',22,304,6.6,black,'0')
end()

form(2,'#f8f2d5','#735d45')
word('PROPERTY REGISTER',20,26,13,maroon,'2b','start',.29)
word('Folio  73',198,26,9,maroon,'2i')
word('North Annex',25,46,15,blue,'5i')
word('1991–93',175,45,11,blue,'3b')
line(21,50,239,50,maroon,.6)
frame(20,55,219,232,maroon,.9)
for(const [x,t] of [[47,'RECEIVED'],[116,'PARTICULARS'],[187,'REF.'],[218,'NO.']])centre(t,x,66,8,maroon,'0b',.3)
for(const x of [74,166,169,202])line(x,55,x,287,maroon,.63)
for(const [i,t] of [
  'Filing cabinet','Card indexes','Cupboard','Steel shelving','Chairs','Door numbers','Clothes stands','Door keys','Spare keys','','','Notice board','Visitor chairs','Clerk’s desks','Cabinet'
].entries()){
  const y=70+i*14.45
  line(20,y,239,y,i===0?maroon:'#789086',.73)
  if(!t)continue
  const col=i<9?felt:'#554c39'
  word(String(Math.floor(2+rand()*22))+' '+(i<9?'Jun 91':'Aug 93'),24,y+10.4,8.9,col,'5i')
  word(t,80,y+11,11,col,'5i')
  word('B '+(15+i),173,y+11,9,col,'5i')
  centre([2,4,1,6,12,36,3,44,4,0,0,2,6,2,2][i]+'',218,y+11,10,col,'5i')
}
stroke('M29 224 l71 -8 l92 -3 M61 226 l117 -7',felt,.82)
word('Recorded by',24,303,7,maroon,'2i')
word('A. Dale',72,304,11,blue,'5i')
word('Carried to folio',149,303,7,maroon,'2i')
word('74',206,304,10,blue,'5i')
end()

form(3,'#f6dfd3','#a8876f')
const brown='#7d3530'
rect(19,15,220,28,brown)
wc(24,18,19,white)
word('TIME RECORD',54,35,18,white,'0b','start',.76)
word('Form  T.47',193,34,9,white,'0b')
for(const [x,y,t,v]of [[22,56,'NAME','N. Vogel'],[136,56,'PAYROLL NO.','00473'],[22,79,'WEEK ENDING','18 OCT 1996'],[136,79,'DEPARTMENT','Maintenance']]){
  word(t,x,y,7,brown,'1b')
  typed(v,x+5,y+10,10,brown)
  line(x,y+13,x+102,y+13,brown,.7)
}
frame(21,102,217,129,brown,.91)
for(const [x,t] of [[40,'Day'],[77,'In'],[112,'Out'],[146,'In'],[180,'Out'],[218,'Total']])centre(t,x,113,9,brown,'0b')
for(const x of [60,95,129,163,197])line(x,102,x,231,brown,.63)
for(const [i,day] of ['MON','TUE','WED','THU','FRI','SAT','SUN'].entries()){
  const y=116+i*16.4
  line(21,y,238,y,brown,.6)
  word(day,25,y+11,8,brown,'1b')
  if(i<3)for(const [j,t] of ['8.0'+i,'12.00','1.00','5.0'+i].entries()){
    if(i===2&&j>0)continue
    centre(t,77+34*j,y+11,8,j%2?brown:blue,'3b')
  }
}
line(21,247,238,247,brown,.9)
word('APPROVED',21,263,7,brown,'1b')
line(78,265,233,265,brown,.7)
word('Forward the pink copy to payroll immediately.',23,292,9,brown,'0')
stamp('INCOMPLETE',162,224,-11,brown,1.23)
end()

// Carton inventories, one for each destination. Their right edges carry
// a machine mark or a local stamp so the same stock can travel between bays.
const racks=[
 ['ARCHIVE','Payroll summaries','1984 – 1986',blue,'#fff7dd'],
 ['REGISTRY','Works orders','1989 – 1991',green,'#ecf5f0'],
 ['CENTRAL STORES','Delivery notes','1994 – 1995',maroon,'#fff9ef'],
 ['ESTATES','Locks and keys','North Annex',black,'#ebd3a6'],
 ['ACCOUNTS','Petty cash vouchers','1987 – 1989',blue,'#f3edf6'],
 ['RETURNS','Unclaimed property','1980 – 1994',maroon,'#f7e9ec']
]
for(const [i,[cap,what,when,c,p]] of racks.entries()){
  begin(1024+256*(i%2),96*(i>>1))
  rect(0,0,256,96,p)
  frame(8,7,240,82,c,1.56)
  rect(8,7,240,24,c)
  wc(13,10,16,p)
  word(cap,36,25,16,p,'0b','start',.49)
  word('W.C.   '+(6+i),191,24,10.5,p,'3b')
  word(what,14,53,14,c,'2b')
  line(14,59,160,59,c,.72)
  typed(when,15,78,15,c)
  line(167,31,167,89,c,.7)
  if(i%2===0)bars(175,40,67,30,17988+i*4083)
  else stamp(i===3?'B / 17':i===1?'HOLD':'RETURN',208,62,-8,i===5?blue:maroon,.69)
  end()
}
for(const [i,[cap,c,p]] of [
  ['FILE COPY',maroon,'#f5e5c4'],['ON HOLD',blue,'#cfe8ea'],['RECEIVED',green,'#f5f1d8'],['PENDING',black,'#e6b968']
].entries()){
  begin(1024+128*i,288)
  rect(0,0,128,32,p)
  frame(5,5,118,22,c)
  centre(cap,64,22,17,c,'0b',1.4)
  end()
}

const spines=[
  ['ACCOUNT','Vouchers','A – E','1989',green,'#f8f6df'],
  ['PLANNING','Estates','F – J','1990',blue,'#e9ebd9'],
  ['INWARD','Goods','K – M','1991',maroon,'#faedce'],
  ['APPEALS','Cases','N – Q','1993',green,'#f8f6df'],
  ['RETURNS','Keys','R – T','1994',blue,'#e9ebd9'],
  ['SUPPLIES','Accounts','U – Z','1995',maroon,'#faedce']
]
for(const [i,[cap,name,section,year,c,p]] of spines.entries()){
  begin(i*64,320)
  rect(0,0,64,192,p)
  frame(5,5,54,182,c,.82)
  rect(5,5,54,17,c)
  centre(cap,32,17,9,p,'0b')
  wc(23,31,18,c)
  centre(name,32,72,12,c,'2b')
  for(let k=0;k<6;k++)line(9,78+12*k,55,78+12*k,c,.39)
  centre(section,32,88,10,blue,'3b')
  begin(33,111,-11)
  centre(year,0,0,15,felt,'5i')
  end()
  rect(5,147,54,22,c)
  centre(year,32,164,18,p,'0b',1.2)
  centre('W. C.  /  ED',32,182,7,c,'1b')
  end()
}

for(const [i,[cap,detail,c,p]] of [
  ['River Mill','500   •   8½ × 11',blue,white],
  ['South Lake','Ivory   100 sheets','#ffe2a0','#1b4034'],
  ['Kingsway','100   MANILA','#fbcb69','#9f201c'],
  ['Kestrel','Office Supply  1996',maroon,oat]
].entries()){
  begin(384,320+i*48)
  rect(0,0,256,48,p)
  for(const z of [7,41])line(0,z,256,z,c,1)
  word(cap,9,33,26,c,'2bi')
  word(detail,246,30,14,c,'0b','end')
  end()
}
function packet(j,cap,info,c,p){
  begin(640+(j%3)*160,320+Math.floor(j/3)*96)
  rect(0,0,160,96,p)
  rect(0,0,160,32,c)
  word('Kestrel',12,25,25,p,'2bi')
  word('®',91,15,9,p,'1')
  word('ST–10'+j,150,22,10,p,'0b','end')
  line(0,35,160,35,c,1)
  word(cap,10,60,j===1?17:j===0?19:21,c,'0b')
  word(info,11,82,13,c,'0b')
}
packet(0,'GOLD PENCILS','ONE DOZEN','#673533','#ffd36b')
for(let i=0;i<3;i++)line(72+i*4,88,112+i*4,68,maroon,1.6)
add('<circle cx="136" cy="73" r="13" fill="'+maroon+'"/>')
centre('2',136,80,20,buff,'2b')
end()
packet(1,'PAPER CLIPS','No. 1  •  100',blue,white)
for(let i=0;i<2;i++)stroke('M 108 '+(47+i*12)+' l 30 -4 a8 8 0 0 1 2 16 l-31 4 a6 6 0 0 1 -2 -12 l25 -3.4 a4 4 0 0 1 2 8 l-22 3.2',blue,1.24,'transform="rotate(-32 128 59)"')
end()
packet(2,'STANDARD','5,000   ¼ in.',maroon,'#f3e5c9')
word('STAPLES',148,82,16,maroon,'0b','end')
for(let i=0;i<6;i++)stroke('M '+(108+1.9*i)+' '+(60-.91*i)+' v-10 h29 v10',maroon,1.08)
end()
begin(640,416)
rect(0,0,160,96,'#faf9ed')
rect(0,0,160,22,blue)
word('Central Systems',9,17,14,white,'0b')
word('HD',150,17,13,white,'0b','end')
for(const z of [47,70])line(9,z,151,z,blue,.56)
word('Registry – Annex',12,44,16,blue,'5i')
word('Backup  /  9.10.96',18,66,15,black,'5i')
rect(0,78,160,18,maroon)
word('DOUBLE SIDED • HIGH DENSITY',9,90,9,white,'0b')
word('1.44',148,90,10,white,'0b','end')
end()
begin(800,416)
rect(0,0,160,96,'#fff396')
begin(13,34,-8)
word('Call ext. 402',5,9,26,blue,'5i')
word('after six',26,37,23,blue,'5i')
stroke('M6 17 q70 -7 116 2',blue,1.1)
end()
end()
begin(960,416)
rect(0,0,160,96,white)
wc(11,10,21,blue)
word('CENTRAL STORES',40,24,13,blue,'1b')
line(9,38,151,38,black,1.2)
word('VIA REGISTRY',12,54,10,black,'1b')
word('BAY 17',9,81,22,black,'2b')
bars(90,45,60,28,317629)
end()
for(const [i,[label,c,p]] of [
  ['No. 2   •   GOLD   •   12','#663439','#fbd161'],
  ['100   STANDARD',blue,'#f7f8ea'],
  ['5,000   •   ¼ in.',maroon,'#f4e3bf']
].entries()){
  begin(1120,320+32*i)
  rect(0,0,160,32,p)
  rect(4,4,50,24,c)
  centre('Kestrel',29,21,14,p,'2bi')
  centre(label,106,21,12,c,'0b')
  end()
}

// Promotional pen stand, brushed dial and a separate tear-off leaf.
begin(1120,416)
rect(0,0,96,96,'#e1d8b8')
for(const [r,w,c] of [[44,1,'#584838'],[39,.62,'#66594d'],[31,1,black],[29,.6,black]])
  add('<circle cx="48" cy="48" r="'+r+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>')
for(let j=0;j<60;j++){
  begin(48,48,j*6)
  line(0,-44,0,j%5===0?-39:-41,black,j%5===0?1.2:.69)
  end()
}
for(const [i,v] of 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ').entries()){
  begin(48,48,i*30)
  centre(v,0,-33,6.1,i===9?maroon:black,'0b')
  end()
}
wc(42,23,11,maroon)
centre('WESTCROSS',48,40,6.5,black,'2b')
rect(29,43,38,16,'#292724','rx="1"')
frame(30,44,36,14,'#806444',.72)
centre('1970 – 2000',48,67,6,black,'0b')
end()
begin(1216,416)
rect(0,0,64,96,'#fff9e8')
rect(0,0,64,18,maroon)
centre('OCTOBER',32,14,10,white,'0b',.42)
centre('WEDNESDAY',32,30,8.5,black,'0b')
centre('16',32,65,41,black,'2b')
line(7,70,57,70,maroon,1)
centre('1996',32,86,14,maroon,'0b',1.62)
end()

for(const [i,[title,c,p]] of [
  ['Ledger Works  •  194','#e7bf6a','#701d27'],
  ['THE COUNTY SURVEY',green,'#ebe2c6'],
  ['CENTRAL  REGISTRY',blue,'#ece8d1'],
  ['ORDER  DEPARTMENT',white,'#174439']
].entries()){
  begin(1280,320+i*48)
  rect(0,0,256,48,p)
  for(const dx of [11,14,241,244])line(dx,0,dx,48,c,1.8)
  centre(title,128,31,i===0?19:16,c,i===0?'2bi':'2b',i===0?1.13:.77)
  end()
}

// Distant grouped stock. Only the six small head-on elevations are flat.
// Side boards, shelf lips, depth and all lighting remain in the room mesh.
const grain=['#534037','#773130','#243847','#284337','#63634d','#b99b62','#6c7567']
for(let j=0;j<6;j++){
  begin(256*j,512)
  rect(0,0,256,96,'#2d2925')
  if(j<2){
    const count=j===0?13:19
    const width=254/count
    let tint=grain[j+1]
    for(let k=0;k<count;k++){
      if(rand()<.38)tint=grain[Math.floor(rand()*grain.length)]
      const x=1+k*width,w=width-.4,y=j?3+rand()*11:2+rand()*4
      rect(x,y,w,97-y,tint)
      line(x+1.4,y+1,x+1.4,92,'#e5dcc4',.66,'opacity=".44"')
      line(x+w-1,y+1,x+w-1,92,'#1d1510',1,'opacity=".74"')
      if(!j){
        rect(x+2.4,11,w-5,41,'#eee4c9')
        rect(x+3.1,13,w-6.2,6,'#697468')
        centre(1980+k,x+w*.5,27,5,black,'0b')
        for(let l=0;l<3;l++)line(x+4,30+l*4,x+w-4,30+l*4,'#a3988a',.67)
        centre(String.fromCharCode(65+k),x+w*.5,49,7,maroon,'2b')
        add('<circle cx="'+(x+w*.5)+'" cy="72" r="3" stroke="#978962" stroke-width="1" fill="#171514"/>')
      }else{
        const o='#caaa63'
        for(const z of [y+8,y+10,81,84])line(x+1,z,x+w-1,z,o,.75)
        begin(x+w*.5+1.7,48,-90)
        centre(['REGISTER','ESTATES','ACCOUNTS'][Math.floor(k/7)],0,0,5,o,'2b',.5)
        end()
        centre(k+4,x+w*.5,76,6,o,'2b')
      }
    }
  }else if(j===2){
    for(let i=0;i<2;i++){
      const x=i*128+7,c=i?'#b68b53':'#b8aa87'
      rect(x,16,114,80,c)
      rect(x,19,114,5,'#5e492c')
      rect(x-3,3,120,17,c)
      rect(x-3,3,120,2,'#d7c292')
      rect(x+36,29,42,10,'#48372b','rx="4"')
      rect(x+12,51,61,24,'#ede6d7')
      rect(x+14,53,57,6,blue)
      word(i?'ESTATES':'REGISTRY',x+18,58,5,white,'0b')
      word('B  '+(17+i),x+18,70,7,black,'3b')
      rect(x+84,51,19,11,maroon)
      centre('COPY',x+94,59,5,'#e9dcba','0b')
    }
  }else if(j===3){
    for(let i=0;i<3;i++){
      const count=[7,5,6][i],dy=11+rand()*1.28
      for(let k=0;k<count;k++){
        const x=i*84+rand()*5+4,y=96-(k+1)*dy
        rect(x,y,78,dy-.8,k%4===0?'#697864':'#cfa962')
        rect(x+1,y+2,76,dy-5,'#d3c7ac')
        for(let v=0;v<3;v++)rect(x+1,y+2+v*1.6,76,.43,'#8e7456')
        rect(x+7+20*(k%3),y+dy-5,21,5,'#efe0b3')
      }
    }
  }else if(j===4){
    for(let i=0;i<12;i++){
      const x=1+(i%6)*42.4,y=1+Math.floor(i/6)*47
      rect(x,y,41,46,'#756955')
      rect(x+1,y+1,39,43,'#5f5545')
      rect(x+7,y+6,27,13,'#b09a65')
      rect(x+8,y+7,25,11,'#ddd2b5')
      centre(String(i+60),x+20,15,7,black,'3b')
      rect(x+9,y+29,23,11,'#31271e','rx="3"')
      rect(x+10,y+28,21,8,'#a9935f','rx="3"')
      line(x+13,y+29,x+28,y+29,'#ddc286',.71)
    }
  }else{
    for(let i=0;i<7;i++){
      const x=4+i*35.4
      rect(x,50,2,46,'#696453')
      const X=x+19
      add('<circle cx="'+X+'" cy="76" r="14" fill="#ae8758"/>')
      add('<circle cx="'+X+'" cy="76" r="12" stroke="#eadcb7" stroke-width="2" fill="#453327"/>')
      add('<circle cx="'+X+'" cy="76" r="10" stroke="#ab996f" stroke-width=".76" fill="#3a2b20"/>')
    }
    rect(0,48,256,5,'#676756')
    for(let i=0;i<3;i++){
      const X=i*84+7
      rect(X,33,73,14,'#c89e63')
      rect(X+1,36,71,7,'#e5d7b6')
    }
  }
  rect(0,0,256,8,'#190e09','opacity=".19"')
  rect(0,90,256,6,'#160d08','opacity=".22"')
  end()
}

// A little variation in ink transfer. Large stains and wear derive from
// the room's material profile in the renderer.
for(let j=0;j<5700;j++){
  const x=rand()*1536,y=rand()*512
  rect(x.toFixed(2),y.toFixed(2),(.48+rand()*1.08).toFixed(2),.73,rand()<.52?'#553527':'#ffedd7','opacity=".118"')
}
end()
add('</svg>')
writeFileSync(process.argv[3],svg.join('\n'))
