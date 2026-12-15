import {fitting} from './domestic.js'
import {borrowedThreshold} from './threshold.js'
import {serviceCounter} from './cabinetry.js'

const up=[0,0,1],down=[0,0,-1]
const dark=[.028,.03,.027],trim=[.259,.256,.238],glass=[.23,.29,.26]
const zinc=[.486,.493,.472],ivory=[.849,.805,.733],black=[.015,.014,.013]
const brass=[.573,.392,.189],wood=[.32,.161,.084]
const groove=[[0,.019],[.008,.034],[.018,.044],[.034,.045],[.038,.036],[.046,.029]]
const both=[-1,1]
const scale=(c,k)=>c.map(x=>x*k)
function doorway(api,p,tone,room){
  const {x,y,nx,ny,dir,half:w,label}=p
  const o=fitting(api,x,y,nx*dir,ny*dir)
  for(const s of both){
    o.box(s*w,0,0,.127,.254,2.24,tone,40)
    o.box(s*(w-.036),0,.015,.072,.287,2.176,trim,42)
    o.box(s*w,0,0,.146,.299,.163,zinc,42)
  }
  o.box(0,0,2.161,2*w+.14,.267,.078,tone,40)
  o.box(0,0,2.147,2*w-.139,.124,.02,trim,42)
  o.box(0,0,.001,2*w-.136,.222,.006,zinc,42)
  for(const s of both)o.box(0,s*.081,.007,2*w-.153,.018,.002,dark,12)
  if(label){
    const len=Math.min(w*1.9,.378+label.length*.126)
    o.box(0,.15,2.26,len+.066,.102,.311,zinc,42)
    o.panel(0,.203,2.277,len,.277,dark,40)
    o.text(label,-len*.048,.205,2.409,.141,ivory,len*.776,{tracking:.014,emissive:true})
    o.box(len*.43,.21,2.306,.068,.018,.201,tone.map(v=>v*3),21)
    o.box(0,.207,2.252,len-.032,.043,.012,ivory,21)
  }
  if(p.splice)borrowedThreshold(api,room,p)
  if(!p.shutter)return
  // The slats tuck away inside this case at the head of the *unused*
  // doorway. Each seam and the heavy final bar move with the belt.
  o.box(0,0,2.077,w*2-.035,.354,.192,trim,480)
  o.box(0,0,2.071,w*2-.094,.223,.028,black,40)
  for(const s of both){
    o.box(s*(w-.109),0,0,.074,.177,2.13,dark,40)
    o.box(s*(w-.098),.088,0,.077,.037,2.088,zinc,480)
  }
  const moving=p.shutter>0?1000:1001
  const l=w*2-.235
  for(let i=0;i<24;i++){
    const z=.126+i*.081
    const gray=scale(i===15||i===16?tone:zinc,i%5===1?.92:.82)
    o.box(0,0,z,l,.04,.078,gray,moving)
    o.box(0,0,z-.003,l,.061,.014,trim,moving)
  }
  o.box(0,0,.066,l,.068,.064,trim,moving)
  o.box(0,0,.038,l,.064,.03,dark,moving)
}

function serviceWindow(api,p){
  const {x,y,nx,ny,size:u,bottom:z,top:Z,glazed}=p
  const o=fitting(api,x,y,nx,ny)
  const width=2*u
  o.box(0,0,z,width+.18,.427,.054,wood,40)
  o.box(0,0,Z-.065,width+.057,.239,.066,zinc,42)
  for(const s of both){
    o.box(s*u,0,z,.075,.226,Z-z,trim,42)
    o.box(s*(u-.053),0,z+.054,.041,.134,Z-z-.094,dark,40)
  }
  if(!glazed){
    for(const s of both){
      o.box(s*(u-.24),.146,z-.096,.036,.034,.193,trim,42)
      o.bar([s*(u-.24),.165,z-.09],[s*(u-.24),.21,z],.007,zinc,42)
    }
    return
  }
  const count=Math.max(2,Math.round(width/1.26)),step=(width-.123)/count
  const sill=z+.054,upper=Z-.065
  for(let k=0;k<count;k++){
    const left=-u+.062+k*step,d=(k%2?1:-1)*.018
    const opening=k===Math.floor(count*.5)?.137:0
    api.face(o.at(left,d,sill+opening),o.vec([step,0,0]),[0,0,upper-sill-opening],[nx,ny,0],68,6,glass)
    o.box(left+.5*step,d,sill+opening,step,.032,.038,trim,42)
    for(const h of [left,left+step])o.box(h,d,sill+opening,.024,.035,upper-sill-opening,trim,42)
    o.box(left+.5*step,d,upper-.25,step,.033,.026,zinc,42)
    if(opening)o.box(left+.5*step,d+.024,sill+opening,.15,.058,.018,dark,42)
  }
}

function bench(o,w,tone){
  const n=Math.floor(w/.524),span=n*.524
  o.box(0,.4,.302,span-.24,.126,.058,zinc,42)
  for(const side of both){
    const h=side*(span*.5-.24)
    o.box(h,.4,.02,.062,.087,.284,zinc,42)
    o.box(h,.4,0,.078,.547,.038,dark,40)
  }
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*.524
    const color=scale(tone,.84+.143*Math.cos(u*7))
    o.box(u,.417,.352,.497,.455,.079,color,30)
    o.box(u,.183,.401,.497,.075,.417,color,30)
    for(const sign of both){
      const v=u+sign*.17
      o.bar([v,.383,.333],[v,.117,.353],.014,zinc)
      o.bar([v,.117,.353],[v,.139,.698],.014,zinc)
    }
    o.box(u,.419,.429,.484,.43,.014,scale(color,1.21),30)
  }
}
function roomDoor(o,tone,number){
  const w=1.006
  o.box(0,.018,.017,w,.035,2.046,dark,40)
  o.box(0,.039,.025,w-.023,.025,2.03,wood,40)
  o.frame(0,.044,0,w+.124,2.14,groove,tone,40)
  for(const [z,h] of [[.23,.59],[1.06,.788]]){
    o.frame(0,.047,z,w-.242,h,groove,wood,40)
    o.panel(0,.057,z+.039,w-.329,h-.078,scale(wood,.88),40)
  }
  const s=number%2?1:-1
  o.box(.394*s,.082,.905,.093,.069,.221,brass,43)
  o.bar([.394*s,.094,1.021],[.394*s,.153,1.021],.019,brass)
  o.bar([.394*s,.153,1.021],[.275*s,.153,1.021],.017,brass)
  o.box(0,.069,1.578,.242,.043,.108,brass,43)
  o.text(String(number+300),0,.092,1.626,.059,black,.177)
  o.disc(0,.057,1.413,.022,brass,43)
  o.disc(0,.059,1.413,.012,dark,40)
  o.box(-.61*s,.059,1.646,.092,.116,.218,brass,43)
  o.box(-.61*s,.12,1.676,.073,.021,.153,[1.38,1.011,.653],21)
}
function hatch(o,tone,number){
  o.box(0,.018,.882,1.61,.045,1.271,dark,40)
  o.frame(0,.026,.833,1.71,1.361,groove,tone,40)
  o.box(0,.18,.831,1.74,.346,.069,wood,40)
  for(let j=0;j<14;j++){
    const z=1.026+j*.079
    o.box(0,.059,z,1.582,.037,.074,trim,42)
    o.box(0,.077,z,1.585,.021,.011,zinc,42)
  }
  o.box(0,.068,.984,1.584,.07,.051,tone,40)
  o.box(0,.109,1.639,.438,.019,.138,black,40)
  o.text('POST '+number,0,.12,1.703,.067,ivory,.391)
}
function coatRail(o,w){
  const half=w*.5-.072
  for(const s of both){
    o.box(s*half,.324,.008,.062,.593,.064,trim,42)
    o.bar([s*half,.336,.034],[s*half,.336,1.73],.026,zinc)
    o.box(s*half,.336,1.69,.062,.062,.059,dark,40)
  }
  o.bar([-half,.336,1.715],[half,.336,1.715],.022,zinc)
  for(let i=0;i<Math.floor(w*2.7);i++){
    const u=-half+.095+.078*i
    o.bar([u,.336,1.74],[u,.298,1.712],.004,zinc)
    o.bar([u,.298,1.712],[u,.323,1.603],.004,zinc)
    for(const s of both)o.bar([u,.323,1.603],[u,.323+s*.19,1.497],.012,wood,40)
    o.bar([u,.133,1.497],[u,.513,1.497],.008,wood,40)
  }
}

export function buildPassages(room,api,tones){
  const {depth,width:W}=room
  const {slabs,sills,yards,fittings,pays}=room.custom
  const {box,face}=api
  face([-W,0,2.76],[W*2,0,0],[0,depth,0],down,2,.417)
  for(const [x,y,w,d,m] of yards)face([x,y,0],[w,0,0],[0,d,0],up,m,.279)
  // Carry the floor to the room seam under the two threshold plates.
  for(const [y,m] of [[0,yards[0][4]],[depth-.19,yards.at(-1)[4]]])
    face([-W,y,0],[W*2,0,0],[0,.19,0],up,m,.239)
  for(const [x,y,X,Y,z,Z,m] of slabs){
    box(x,y,z,X,Y,Z,m,.389)
    if(!z)box(x-.009,Math.max(0,y-.009),0,X+.009,Math.min(depth,Y+.009),.126,3,.853)
    if(Z<1.46)box(x-.024,y-.024,Z,X+.024,Y+.024,Z+.035,42,1.27)
  }
  for(const frame of pays)doorway(api,frame,tones[frame.tone],room)
  for(const panel of sills)serviceWindow(api,panel)
  for(const q of fittings){
    const {x,y,nx,ny,width:w,flip,type,number}=q
    const center=flip?1.07:0
    const o=fitting(api,x-ny*center,y+nx*center,nx,ny,flip?1.357:0,flip?Math.PI/2:0)
    const tone=tones[q.tone]
    if(type==='cupboard')serviceCounter(api,o,room,w,true)
    if(type==='rail')coatRail(o,w)
    if(type==='seats')bench(o,w,tone)
    if(type==='guest')roomDoor(o,tone,number)
    if(type==='hatch')hatch(o,tone,number)
  }
}
