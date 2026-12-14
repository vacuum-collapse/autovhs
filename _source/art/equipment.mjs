// Original two-colour equipment transfers for Westcross Linen Service.
// The inset plates and control faces line up with the parts in washer.js.
// The two blank rectangles are reserved for illustrations and packaging.
import {writeFileSync} from 'node:fs'
const body=['<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" viewBox="0 0 2048 2048">']
const dark='#1a2726',tea='#164040',umber='#43362a',vinyl='#0a1617',grey='#819298'
const silver='#cfccbc',cream='#fff9de',paper='#e8e4ce',gold='#eba337',red='#bc3523',blue='#193668'
const fonts=['Nimbus Sans Narrow','Nimbus Sans','Nimbus Mono PS','URW Bookman','Nimbus Roman']
const push=s=>body.push(s)
const rect=(x,y,w,h,c,r=0)=>push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>')
const rule=(x,y,X,Y,w,c)=>push('<path d="M'+x+' '+y+' L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>')
const arc=(x,y,r,w,c,fill='none')=>push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>')
const path=(d,c)=>push('<path d="'+d+'" fill="'+c+'"/>')
function text(x,y,label,size,c=dark,font=0,weight=700,align='start',spacing=0,style='normal'){
  push('<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="'+fonts[font]+'" font-size="'+size+'" text-anchor="'+align+'" font-style="'+style+'" letter-spacing="'+spacing+'" font-weight="'+weight+'">'+label+'</text>')
}
function middle(x,y,label,size,c,font=0,spacing=0){text(x,y,label,size,c,font,700,'middle',spacing)}
const group=(x,y,s,t=s)=>push('<g transform="translate('+x+' '+y+') scale('+s+' '+t+')">')
const end=()=>push('</g>')
function badge(x,y,s,c,field){
  group(x,y,s)
  // Two passes of the same ribbon through a mangle.
  path('M0 64L15 0H35L62 40L71 0H88L74 64H53L27 25L17 64Z',c)
  path('M-3 72H74L71 79H-5Z',c)
  text(99,55,'NORFIELD',57,c,1,700,'start',-2,'italic')
  rule(98,66,398,66,6,c)
  if(field)text(100,91,'LAUNDRY EQUIPMENT',20,c,1,700,'start',2.93)
  end()
}
function screw(x,y){
  arc(x,y,11,1.8,dark,'#bdbeb1')
  arc(x,y,8,2,cream)
  rule(x-6,y+3,x+6,y-3,3,vinyl)
}
function board(y,n){
  group(0,y,2048/1646,1)
  const bg=n?'#cac9bd':'#113e3d',fg=n?dark:paper
  rect(0,0,1646,256,bg)
  rect(0,0,1646,11,n?blue:dark)
  rect(0,245,1646,11,n?blue:dark)
  rect(0,11,1646,5,n?red:paper)
  rect(0,239,1646,6,n?red:paper)
  if(!n){
    rect(0,20,1646,5,gold)
    rect(0,230,1646,5,gold)
  }
  for(const x of [25,1621])for(const y of [42,214])screw(x,y)
  badge(54,58,.81,fg,true)
  text(53,207,n?'H Y D R A   4 5   •   E':'H Y D R A   4 0   •   S',26,fg,1)
  text(53,168,'WASHER EXTRACTOR',23,fg,1,400,'start',2.3)
  rule(424,41,424,219,3,fg)
  if(n){
    // Behind smoked acrylic. A separate light-emitting ribbon counts
    // down on the working machine. These screens remain silent when off.
    rect(466,59,321,121,vinyl,12)
    rect(478,70,297,100,dark,8)
    text(484,56,'TIME',28,fg)
    text(688,56,'PROGRAM',24,fg)
    for(let i=0;i<4;i++)text(505+66*i,157,'8',92,'#30332a',2)
    middle(627,209,'MINUTES REMAINING',24,fg,1,1.3)
  }else{
    // Dial centre (630,130), selector body radius 64. Tick marks and
    // raised knob meet in physical coordinates, including the pointer.
    arc(630,130,68,4,vinyl,'#0b292a')
    for(let j=0;j<=32;j++){
      const a=(-131+j*262/32)*Math.PI/180
      const x=r=>630+Math.sin(a)*r,z=r=>130-Math.cos(a)*r
      const major=j%4===0
      rule(x(71),z(71),x(major?85:78),z(major?85:78),major?4:2,fg)
      if(major)middle(x(101),z(93)+8,String(j/4+1),26,fg,1)
    }
    middle(630,221,'CYCLE',24,fg,1,1.4)
    text(454,134,'OFF',22,fg)
    text(755,134,'END',22,fg)
  }
  rect(813,41,274,177,n?blue:paper,3)
  const type=n?cream:vinyl
  text(826,67,'PROGRAMME',24,type,1)
  rule(823,74,1073,74,3,type)
  const rows=['1   WHITES              95°C','2   LINEN                85°C','3   COLOURS           60°C','4   SHIRTS              40°C','5   WOOL                30°C','6   RINSE           7  SPIN']
  rows.forEach((v,i)=>text(827,96+i*21.9,v,20,type,2,700,'start',-1))
  const labels=n?['UP','DOWN','STOP']:['FILL','RUN','STOP']
  for(let i=0;i<3;i++){
    const a=1160+i*103
    rect(a-43,87,86,99,vinyl,6)
    rect(a-39,91,78,91,'#59564c',5)
    middle(a,69,labels[i],23,fg,1,.4)
    if(i===2)rect(a-33,189,66,10,red)
  }
  text(1120,219,n?'PRESS RUN TO START':'PUSH TO OPERATE',20,fg,1,700,'start',.9)
  rule(1444,41,1444,218,3,fg)
  arc(1530,127,49,6,fg,vinyl)
  middle(1530,63,'IN USE',22,fg,1,.5)
  middle(1530,212,'LOCKED',20,fg,1,.7)
  end()
}
function roomSign(x,y,label,arrow,tint=false){
  group(x,y,1)
  const field=tint?cream:tea,ink=tint?tea:cream
  rect(0,0,512,128,field)
  rect(0,119,512,9,tint?tea:gold)
  if(arrow){
    group(arrow<0?65:448,60,arrow*.93,.93)
    path('M-43 -9H6V-32L44 0L6 32V9H-43Z',ink)
    end()
    middle(arrow<0?298:218,84,label,64,ink,1,-1.7)
  }else{
    middle(256,86,label,label.length>10?55:67,ink,1,-.49)
  }
  end()
}
function plates(){
  group(1024,256,1)
  rect(0,0,342,256,vinyl)
  badge(15,10,.482,cream,false)
  text(216,32,'No. 3647',16,cream,2)
  text(216,48,'1984',16,cream,2)
  rule(10,58,330,58,3,cream)
  const rows=[['MODEL','HX-40 / A'],['MOTOR','3 ph   50 Hz'],['SUPPLY','415 V    62 A'],['DISCHARGE','80 mm'],['RATED LOAD','40 kg   DRY']]
  rows.forEach(([a,b],k)=>{
    text(13,88+k*30,a,18,cream)
    rect(119,66+k*30,208,26,'#d7d4be')
    text(124,86+k*30,b,20,vinyl,2)
  })
  middle(166,235,'NORFIELD LTD.  LEEDS  •  ENGLAND',16,cream,1)
  end()
  group(1366,256,1)
  rect(0,0,341,256,'#e9b33a')
  rect(7,7,327,242,vinyl,9)
  rect(13,13,315,230,'#faca56',7)
  path('M32 89L68 30L101 89Z',dark)
  text(62,82,'!',43,cream)
  text(111,79,'CAUTION',51,vinyl)
  rule(24,103,316,103,4,dark)
  middle(170,139,'OPEN DOOR ONLY',31,dark,1)
  middle(170,180,'WHEN CYLINDER',31,dark,1)
  middle(170,219,'HAS STOPPED',31,dark,1)
  end()
  group(1707,256,1)
  rect(0,0,341,256,paper)
  rect(6,6,329,76,red)
  middle(170,45,'INSPECTED',32,cream,1,1)
  middle(170,69,'ELECTRICAL SERVICES',17,cream,1)
  for(const [x,y,t] of [[15,115,'FITTER'],[15,159,'DATE'],[15,203,'NEXT TEST']]){text(x,y,t,22);rule(106,y+3,326,y+3,2,blue)}
  text(142,112,'L. Massey',29,'#253553',4,400,'start',1,'italic')
  text(139,154,'17 / 10 / 96',27,blue,2)
  text(139,199,'17 / 10 / 96',27,blue,2)
  middle(171,239,'WC  DEPOT     04—02',18,red,1,1.9)
  end()
  for(let n=0;n<8;n++){
    group(1024+n*128,512,1)
    rect(0,0,128,128,dark)
    rect(6,6,116,116,cream,11)
    rect(9,9,110,110,dark,10)
    middle(64,85,String(14+n),78,cream,1,-2)
    middle(64,110,'MACHINE',13,cream,1,1.9)
    end()
  }
  for(let n=0;n<2;n++){
    group(1024+n*512,768,1)
    rect(0,0,512,84,paper)
    rect(0,0,512,18,n?tea:blue)
    rect(0,70,512,14,n?tea:red)
    middle(256,57,n?'WORKS     04  •  02     M.E.D.':'WESTCROSS LINEN SERVICE',28,n?tea:blue,1,1.05)
    end()
  }
}
rect(0,0,2048,2048,paper)
board(1536,0)
board(1792,1)
roomSign(1024,0,'Linen B',0)
roomSign(1536,0,'Folding',0)
roomSign(1024,128,'Service',-1)
roomSign(1536,128,'Service',1)
roomSign(1024,640,'Soiled linen',0,true)
roomSign(1536,640,'Clean linen',0,true)
plates()
push('</svg>')
writeFileSync(process.argv[2],body.join('\n'))
