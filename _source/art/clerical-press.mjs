// Original key caps, machine panels and documents for the lower 256 px
// of print-overflow. Generate once with node art/clerical-press.mjs out.svg.
// The runtime does not rasterize type or require installed fonts.
import {writeFileSync} from 'node:fs'
const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="256" viewBox="0 0 2048 256">']
const add=s=>parts.push(s)
const open=(x,y,r=0)=>add('<g transform="translate('+x+','+y+') rotate('+r+')">')
const close=()=>add('</g>')
const rect=(x,y,w,h,t,r=0)=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+t+'"/>')
const circ=(x,y,r,c)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>')
const path=(d,c,w=1)=>add('<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>')
const frame=(x,y,w,h,c,t=1)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,t)
const line=(x,y,w,c,t=1)=>path('M'+x+' '+y+'h'+w,c,t)
const blue='#283d5b',ink='#302f2f',forest='#245947',red='#9b322b',gold='#e2b65d'
const cream='#edead9',white='#f9f8ee'
const fonts=['Nimbus Sans','Nimbus Sans Narrow','Nimbus Mono PS','Nimbus Roman','URW Bookman','Z003']
function type(s,x,y,size,c=ink,f='0',anchor='start'){
  let label=String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  add('<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+
    '" style="font-family:'+fonts[+f[0]]+';font-size:'+size+'px;font-weight:'+(f.includes('b')?'bold':'normal')+
    ';font-style:'+(f.includes('i')?'italic':'normal')+'">'+label+'</text>')
}
const centre=(s,x,y,size,c,f)=>type(s,x,y,size,c,f,'middle')
const keyPalette=[
  ['#958e7f','#fcf8eb','#d8d4c7',ink],
  ['#756f66','#ded9cc','#b0ada3',ink],
  ['#404349','#8d9190','#686c6c',white],
  ['#665345','#e69585','#a74439',white],
  ['#50595b','#b6c1bb','#51767c',white]
]
function key(x,y,w,h,t,tone=0){
  const [shadow,rim,face,c]=keyPalette[tone]
  rect(x-.5,y-.5,w+1,h+1,'#494741',2.4)
  rect(x+.7,y+.6,w-1.6,h-1.6,shadow,2.1)
  rect(x+1.6,y+.7,w-3.5,h-5.7,rim,2.6)
  rect(x+2.6,y+1.9,w-5.5,h-7.4,face,2.1)
  if(Array.isArray(t)){
    type(t[0],x+5,y+h*.37,9.3,c,'0b')
    type(t[1],x+5,y+h*.716,9.3,c,'0b')
  }else if(t.length<2){
    type(t,x+5,y+13,10,c,'0b')
  }else{
    const size=Math.min(9.2,(w-5)/(.47*t.length))
    centre(t,x+w*.5,y+h*.5+.14*size,size,c,'1b')
  }
}
function bank(rows,x,y,pitch,dy=pitch){
  for(const [j,row] of rows.entries()){
    let left=x
    for(const entry of row){
      const [legend,k,t]=typeof entry==='string'?[entry,1,0]:entry
      const w=pitch*k
      if(legend!=null)key(left,y+j*dy,w,dy,legend,t)
      left+=w
    }
  }
}
const mod=(s,k=1)=>[s,k,1]
const cap=(a,b)=>[[a,b],1,0]
const digits='1234567890'.split('').map((d,i)=>cap('!@#$%^&*()'[i],d))
const strike='QWERTYUIOP'.split(''),home='ASDFGHJKL'.split(''),low='ZXCVBNM'.split('')
const tail=[cap('<',','),cap('>','.'),cap('?','/')]
const full=[
  [cap('~',String.fromCharCode(96)),...digits,cap('_','-'),cap('+','='),mod('Backspace',2)],
  [mod('Tab',1.5),...strike,cap('{','['),cap('}',']'),['|',1.5,0]],
  [mod('Caps Lock',1.75),...home,cap(':',';'),cap('"',"'"),mod('Enter',2.25)],
  [mod('Shift',2.25),...low,...tail,mod('Shift',2.75)],
  [mod('Ctrl',1.5),[null,1],mod('Alt',1.5),['',7,0],mod('Alt',1.5),[null,1],mod('Ctrl',1.5)]
]
const base='#c3bfae'
rect(0,0,2048,256,'#d7d1bd')
rect(0,0,692,256,base)
rect(13,72,441,151,'#524e46',3)
rect(14,206,439,13,base)
bank(full,16,75,29)
for(const x of [59.5,378.5])rect(x+.4,191,28,30,base,1)
for(let i=0;i<3;i++){
  const x=73+130.5*i
  bank([[0,1,2,3].map(j=>mod('F'+(1+j+4*i)))],x,31,29)
}
key(16,31,29,29,'Esc',1)
bank([[mod('Print'),mod('Scroll'),mod('Pause')],[mod('Insert'),mod('Home'),mod('PgUp')],[mod('Delete'),mod('End'),mod('PgDn')]],465,31,29,29)
rect(465,60,87,76,base)
bank([[mod('Insert'),mod('Home'),mod('PgUp')],[mod('Delete'),mod('End'),mod('PgDn')]],465,75,29)
for(const [x,y,a] of [[494,162,0],[465,191,-90],[494,191,180],[523,191,90]]){
  key(x,y,29,29,'',1)
  open(x+14.5,y+13,a)
  path('M-3.5 0L0 -4L3.5 0 M0 -4V5',ink,1.3)
  close()
}
bank([[mod('Num'),mod('/'),mod('*'),mod('-')],['7','8','9'],['4','5','6'],['1','2','3'],[['0',2,0],'.']],562,75,29)
key(649,104,29,58,'+',1)
key(649,162,29,58,'Enter',1)
const labels=['Num','Caps','Scroll']
rect(562,31,115,29,'#aaa99d',2)
for(let i=0;i<3;i++){
  const x=579.5+i*39
  rect(x-4,38,8,4,'#40503d',1)
  centre(labels[i],x,53,8,ink,'1b')
}
type('IVORY',16,19,10.6,blue,'0bi')
type('ENHANCED KEYBOARD',53,19,7.3,ink,'1')
line(16,234,661,'#aca997',1)
line(16,235.6,661,'#e1ddc9',1)
for(let i=0;i<25;i++)line(478+i*7.9,239,3.8,'#92907f',1.6)

// Electronic typewriter with dedicated lift-off correction controls.
open(692,0)
rect(0,0,512,164,'#aaa99f')
rect(10,9,492,147,'#373530',3)
const narrow=full.map((r,j)=>[mod(['Line','Reloc','Indent','Code','Index'][j]),...r,mod(['Tab','Clear','Lock','Caps','Erase'][j])])
narrow[4]=[mod('Index'),mod('Alt',2),mod('Code',1.5),['',8.5,0],mod('TabSet',1.5),mod('Corr',1.5),mod('Erase')]
bank(narrow,13.75,11.5,28.5,28.2)
rect(0,164,512,40,'#b4b1a6')
type('Clerica',14,188,15.8,white,'0bi')
type('510',72,188,10,ink,'1b')
rect(137,170,237,27,'#272927',2)
rect(142,174,227,19,'#41483d',1)
for(let i=0;i<40;i++)rect(146+i*5.5,179,3,7,'#393e36')
type('Electronic Memory',401,187,10.5,blue,'0i')
line(403,191,92,blue,1.6)
rect(0,204,512,52,base)
rect(14,209,94,42,'#b5b2a1')
type('IVORY',20,229,13,blue,'0bi')
type('S E R I E S   4',21,242,7.8,ink,'1')
for(let i=0;i<22;i++)rect(114+i*5,214,2.1,30,'#6a665b',.8)
rect(232,209,113,41,'#8e897b',1.2)
rect(234,211,109,37,base,1.1)
rect(241,222,93,4.7,'#37332d')
rect(266,219,28,9,'#292824')
rect(312,236,16,6,'#a39d8d',1.5)
rect(243,236,5.5,2.5,'#4e5e3d')
rect(352,209,152,42,'#858073')
rect(354,211,148,38,base)
rect(361,214,133,18,'#8b887c')
rect(362,214.8,131,16,'#c4c0ad')
type('COMPACT',365,224,6.6,ink,'1b')
circ(369,241,3,ink)
rect(479,236,13,6,'#a19c8f',1.6)
close()

// Reception's paper directory strip and the outside-line keys.
open(1204,0)
rect(0,0,200,256,'#bdb9ac')
rect(10,9,180,69,'#696a64',2)
rect(14,13,172,61,cream)
for(const [i,t] of ['RECEPTION','CLAIMS','REGISTRY','ROOM 402'].entries()){
  const y=25+13.5*i
  for(const x of [19,102]){
    type(x<50?t:['NORTH','PHOTOCOPY','STORES','NIGHT'][i],x,y,8.5,blue,'2b')
    line(x,y+2,74,'#bdbcae',.69)
  }
}
path('M98 15V70','#aaa492')
for(let i=0;i<5;i++){
  const x=11+i*36
  rect(x,82,32,14,'#5d594f',3);rect(x+1.6,83,29,9.5,'#dfddca',2)
  rect(x+22,85,5,4,i===4?'#8a2421':'#514c43',1)
}
for(const [n,s] of ['1','2','3','4','5','6','7','8','9','*','0','#'].entries()){
  const x=12+n%3*41,y=102+Math.floor(n/3)*36
  key(x,y,39,34,'',1)
  type(s,x+5.5,y+19,15,ink,'0b')
  type(['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER',''][n],x+16,y+18,7,ink,'1b')
}
for(const [i,t] of ['Line 1','Line 2','Conf.','Transfer','Redial','Hold'].entries()){
  key(143,102+i*24,47,22,t,i===5?3:2)
}
close()

// Top of a half-typed notice in the carriage. Filed copies carry a
// smaller folded watermark and the same room and extension as the phones.
open(1404,0)
rect(0,0,192,256,white)
for(let i=0;i<3;i++)path('M14 '+(30-i*5)+'l4 4 4 -4 4 4 4 -4',forest,2.4)
type('Westcross',36,27,17,forest,'3b')
type('Public Hearings',37,35,7.8,forest,'0b')
type('16 OCT 1996',177,26,8.2,blue,'2b','end')
line(14,41,164,forest,1.1)
centre('H E A R I N G   L I S T',95,58,8.7,ink,'2b')
centre('North Annex   •   Room 402',95,68,7,blue,'0')
for(const [i,t] of ['The following items will be heard','at the next meeting of the Board.','Please report to the clerk on','arrival. Keep your receipt.'].entries()){
  type(t,14,87+i*8,7.1,ink,'2')
}
line(14,122,164,ink,.68)
for(const [i,t] of ['TIME    FILE       MATTER','09.00   025-96     Transfer','09.15   046-96     Renewal','09.30   102-96     Appeal','10.00   402-96     Continuance'].entries()){
  type(t,14,133+i*12,7,blue,'2b')
  line(14,136+i*12,164,'#b6b9b1',.46)
}
open(103,193,-8)
frame(0,0,63,20,red,1.4)
centre('DEFERRED',31.5,14,12.5,red,'1b')
close()
type('Clerk of the Board',15,219,7.8,ink,'1b')
type('Direct enquiries to Ext. 402',15,229,6.6,ink,'2')
line(14,238,164,forest,.8)
close()

// The dictation deck, VCR and appliance service label.
open(1596,0)
rect(0,0,192,162,'#454341')
rect(9,8,174,90,'#1b191a',3)
rect(13,11,166,83,'#545450',3)
rect(20,16,152,69,'#272b2c',1)
rect(29,20,134,55,'#817970',2)
rect(31,21,130,16,'#cac5af')
line(34,32,124,red,1.2)
type('SIDE  1',36,30,7.6,ink,'1b')
type('MC - 60',149,30,7.1,ink,'0b','end')
for(const x of [55,137]){
  circ(x,53,15.2,ink);circ(x,53,12.5,'#e1decb');circ(x,53,9.3,'#211f1f')
  for(let i=0;i<6;i++)circ(x+8*Math.cos(i*Math.PI/3),53+8*Math.sin(i*Math.PI/3),1.9,cream)
}
rect(75,46,42,13,'#49463d',3)
for(let i=0;i<7;i++)rect(80+i*5,49,1.7,i%3===0?7:4,cream)
type('AUTOMATIC LEVEL',16,112,8.5,white,'1b')
for(let i=0;i<11;i++)rect(133+i*4.4,104,2.8,6,i<7?'#294230':'#632923')
for(const [i,label] of ['STOP','PLAY','REW','CUE','REC'].entries())key(11+i*34,118,32,33,label,i===4?3:2)
rect(0,162,192,46,'#322f2c')
rect(7,171,94,24,'#1f2021',2)
rect(9,173,90,20,'#373633',1)
centre('HQ      4 HEAD',54,185,7.5,'#ada79c','1b')
rect(107,170,45,24,'#151616',1)
centre('88:88',129,185,12,'#243731','2b')
for(let j=0;j<3;j++)rect(158+j*9,173,6.5,7,'#827c71')
rect(158,183,25,9,'#736d65')
rect(0,208,192,48,'#ccc6b5')
frame(5,213,181,38,ink,.85)
type('MODEL   A-1850',10,225,9.3,ink,'0b')
type('120 V     60 Hz     85 W',10,236,8.2,ink,'1b')
type('INSPECTED   10.95',10,246,7.8,ink,'2')
for(let i=0;i<26;i++)rect(110+i*2.71,220,i%4<2?1.6:.8,20,ink)
close()

// Carbonless deposit slips, a punched commuter pass and a message pad.
open(1788,0)
rect(0,0,260,128,'#f1e9d8')
type('Borough Savings',12,24,16,forest,'3b')
type('CREDIT SLIP',12,36,9.1,forest,'0b')
type('NO.  69412',239,23,11,red,'2b','end')
frame(12,44,235,62,forest,.98)
for(const y of [59,74,89])line(12,y,235,forest,.68)
for(const x of [141,196,230])path('M'+x+' 44V106',forest,.74)
for(const [i,t] of ['Account number','Name','Branch','Date'].entries()){
  type(t,16,50+15*i,6.2,forest,'1b')
  type(['Cash','Cheques','Less cash','Total'][i],148,54+15*i,8,forest,'0b')
}
type('Retain the stamped copy of this slip.',12,116,7.2,ink,'1')
type('02  564   9018',244,117,7.7,blue,'2b','end')
rect(0,128,140,84,'#e1c080')
rect(6,134,128,28,'#285d59',1)
for(let i=0;i<4;i++)path('M12 '+(141+i*4)+'H44L52 '+(135+i*4),cream,1.8)
type('WESTCROSS',58,148,11.9,white,'1b')
type('MUNICIPAL TRANSIT',57,156,6.8,cream,'0b')
type('OCT 96',9,184,18,red,'0b')
type('040298',128,180,10,ink,'2b','end')
type('ALL ZONES',128,192,10,forest,'1b','end')
for(let i=0;i<12;i++)circ(12+i*10.4,201,2.3,i===9?ink:'#ba944f')
rect(140,128,120,128,'#f4ccb9')
centre('WHILE YOU WERE OUT',200,146,9.5,red,'1b')
for(const [i,t] of ['TO','FROM','TEL.','MESSAGE'].entries()){
  type(t,149,162+i*19,6.8,red,'0b')
  line(149,168+i*19,101,red,.66)
}
type('Reception',172,165,14,blue,'5')
type('402',178,205,16,blue,'5')
type('Call again',161,238,16,blue,'5')
line(149,241,101,red,.66)
rect(0,212,140,44,cream)
frame(5,216,130,35,red,1.1)
rect(7,218,25,31,red)
centre('A',20,240,20,cream,'0b')
type('BOARD  •  OCT. 96',39,232,9.5,ink,'1b')
type('ROOM 402',39,244,10,blue,'2b')
close()
add('</svg>')
writeFileSync(process.argv[2],parts.join('\n'))
