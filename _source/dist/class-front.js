import {random} from './plan.js'
import {chalk,slateSize} from './class-chalk.js'
import {wallPoint} from './class-catalogue.js'
import {schoolFitting,steel,ink,tin,seal,ivory,brass,tone,ash,cream,warm} from './class-fit.js'

// Flush steel back, brass angle to catch the dust and a shallow felt
// eraser. A paired counterweight guide runs past either end of the slate.
function slate(api,b,c){
  const wet=b.use==='cook'||b.use==='wash'
  const mobile=b.use==='assembly'
  const [w,base,h]=slateSize(b)
  const p=b.board,f=schoolFitting(api,p)
  const oak=c.style%2?[.372,.192,.071]:[.216,.099,.034]
  const stone=c.style===2?[.024,.039,.037]:c.style===1?[.022,.025,.023]:[.028,.051,.041]
  if(!mobile&&!wet){
    for(const s of [-1,1]){
      const a=s*(w*.5-.056)
      f.block(a,-.087,.643,.056,.046,1.534,646,tin)
      f.block(a,-.061,.687,.021,.022,1.45,646,steel)
      f.block(a,-.065,.621,.074,.071,.04,644,ink)
    }
  }
  if(mobile){
    for(const s of [-1,1]){
      const x=s*(w*.42)
      f.block(x,.013,.342,.042,.063,.831,645,ash)
      f.block(x,.091,.321,.061,.345,.034,645,ash)
    }
  }
  f.block(0,-.045,base-.037,w+.072,.079,h+.074,645,oak)
  f.front(0,-.002,base-.011,w+.022,h+.022,644,seal)
  // Sample the broad writing surface at intervals. The chalk has its own
  // stochastic width and timeline. Adding a lamp needn't move a stroke.
  const nu=Math.ceil(w/.353),nv=4
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv,pt=f.to([(u-.5)*w,0,base+v*h])
    const L=api.light(...pt,f.frontN)
    const col=L.map((v,k)=>v*stone[k]);col.banks=L.banks
    const k=api.vert(pt,f.frontN,647,u,v,col)
    if(i&&j)api.quad(k-nu-2,k-nu-1,k-1,k)
  }
  for(const s of [-1,1]){
    f.block(s*(.5*w+.021),-.001,base-.039,.038,.045,h+.078,645,oak,0,true)
    f.block(0,-.001,base+(s>0?h+.001:-.04),w,.045,.039,645,oak,0,true)
    f.front(s*(w*.5+.021),.022,base+h-.027,.011,.011,646,brass)
  }
  const len=Math.min(w-.075,2.553),z=base-.02
  f.block(0,.061,z-.018,len,.113,.018,646,tin)
  f.block(0,.118,z-.011,len,.012,.029,646,steel,0,true)
  const pos=len*.307
  f.block(pos,.072,z,.182,.067,.017,651,ink)
  f.block(pos,.072,z+.017,.181,.074,.016,645,warm,.004)
  const r=random(b.seed^0x70027c)
  for(let i=0;i<5;i++){
    const x=-len*.32+r()*.422,v=.037+i*.014
    f.rod([x,v,z+.006],[x+.027+r()*.063,v,z+.006],.006,657,i===1?[.761,.446,.09]:ivory,6)
  }
  chalk(f,b,c,w,base,h)
}

// The ring has a square mounting plate and a circular spun lip. The
// three hands are one shader, including an independently reversing second
// hand. Numerals follow the face transform and stay upright.
export function schoolClock(api,b,c){
  const {hour,minute}=c.exercise
  const f=schoolFitting(api,b.clock)
  const z=b.clock.z
  if(b.clockReach){
    const len=b.clockReach
    f.block(0,-len-.066,z-.141,.184,.067,.282,645,tone(ash,.77))
    f.block(0,-len*.5-.084,z-.049,.108,len,.098,645,tone(ash,.678))
    f.block(0,-.106,z-.164,.337,.042,.328,645,ash,.008)
    for(const s of [-1,1]){
      f.rod([s*.043,-len-.066,z-.127],[s*.043,-.119,z-.019],.013,646,tin,6)
    }
  }
  const seq=b.primary==='classClock'?b.cue*192:2048
  const phase=[(hour-1)*10+b.seed%10,minute,seq]
  const rim=c.style%2?ink:tone(c.paint.trim,.667)
  f.block(0,-.079,z-.135,.234,.047,.271,644,tin)
  f.rod([0,-.061,z],[0,.005,z],.216,644,rim,28)
  f.rod([0,-.011,z],[0,-.004,z],.2176,646,steel,28)
  const n=36
  for(let i=0;i<=n;i++){
    const angle=i*2*Math.PI/n,s=Math.sin(angle),t=Math.cos(angle)
    const edge=f.axis([s*.563,.822,t*.563])
    const v=api.vert(f.to([s*.216,.005,z+t*.216]),edge,644,i/n,0,f.mix(rim))
    api.vert(f.to([s*.189,.007,z+t*.189]),f.frontN,644,i/n,1,f.mix(rim,.688))
    if(i)api.quad(v-2,v-1,v,v+1)
  }
  let k
  for(const j of [0,1])for(const i of [0,1]){
    k=api.vert(f.to([.386*(i-.5),.004,z+.386*(j-.5)]),f.frontN,649,i,j,phase)
  }
  api.quad(k-3,k-2,k-1,k)
  for(let i=1;i<=12;i++){
    const angle=i*Math.PI/6
    f.label(i,.14*Math.sin(angle),.009,z+.14*Math.cos(angle),.0255,ink,.046,{tracking:.031,emissive:true})
  }
}

// Steel sectional radiator, exposed pair of risers to the floor, screw
// valve and folded brackets fixed against the return wall.
function register(api,b){
  const f=schoolFitting(api,b.register)
  const p=tone(cream,.846),z=b.register.z
  const count=Math.floor(Math.min(28,(b.w-2)/.088)),step=.071,span=step*count
  const left=-span*.5
  f.shadow(0,0,.001,span+.34,.378,.235,.284)
  for(const s of [-1,1]){
    const x=.322*s*span
    f.block(x,-.069,z-.291,.059,.127,.512,644,tin,0,true)
    const u=.5*s*span
    f.rod([-span*.5-.067,-.015,z+.186*s],[span*.5+.067,-.015,z+.186*s],.037,644,tone(p,.71),6)
    const U=u+s*.108
    f.rod([U,-.028,.006],[U,-.028,z+s*.186],.014,644,p,6)
    f.rod([U,-.028,z+s*.186],[u,-.028,z+s*.186],.018,646,steel,6)
    f.rod([U,-.028,z+s*.186-.029],[U,-.028,z+s*.186+.028],.029,646,steel,8)
    f.rod([U,-.028,0],[U,-.028,.016],.039,646,steel,8)
    if(s>0)f.rod([U,-.028,z+.202],[U,-.028,z+.278],.038,644,ivory,9)
  }
  const profile=[[-.026,-.249],[-.006,-.282],[.046,-.279],[.072,-.247],[.071,.243],[.047,.286],[-.046,.286],[-.077,.244]]
  for(let i=0;i<count;i++){
    const x=left+(i+.5)*step
    for(const s of [-1,1]){
      for(let j=0;j<profile.length;j++){
        const [v,h]=profile[j]
        const [a,A]=profile[Math.max(0,j-1)],[d,D]=profile[Math.min(j+1,profile.length-1)]
        const l=Math.hypot(D-A,d-a)
        const n=[s*.448,.894*(D-A)/l,(a-d)*.894/l]
        const g=.724+n[2]*.291+n[1]*.288
        const k=api.vert(f.to([x+.028*s,v,z+h]),f.axis(n),644,0,0,f.mix(p,g))
        if(s===1&&j)api.quad(k-profile.length-1,k-profile.length,k-1,k)
      }
    }
    for(const side of [-1,1]){
      f.face([x+.028*side,-.068,z-.249],[0,.138,0],[0,0,.492],[side,0,0],644,p,.44)
    }
  }
}

function poster(api,b,c){
  const p=wallPoint(b,b.returnWall)
  const f=schoolFitting(api,p)
  const id={lesson:0,high:0,music:1,cook:2,wash:3,assembly:3}[b.use]
  const w=id===3?1.029:1.492,h=w/1.5,z=1.644-h*.5
  f.block(0,.024,z-.027,w+.063,.047,h+.048,645,ash,0,true)
  f.front(0,.049,z-.014,w+.023,h+.024,657,cream)
  f.poster(id,0,.051,z,w,h,600)
  for(const s of [-1,1]){
    f.rod([-.5*w-.029,.068,z+(s>0?h+.009:-.011)],[.5*w+.03,.068,z+(s>0?h+.009:-.011)],.012,645,ash,7)
  }
}

export function teachingFront(api,b,c){
  if(!['wash','assembly'].includes(b.use)||b.primary==='classChalk')slate(api,b,c)
  schoolClock(api,b,c)
  register(api,b)
  poster(api,b,c)
}

