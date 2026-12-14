import {learnerCues,learnerMotion,learnerDrive,learnerMix,learnerPanels,learnerField,learnerStep} from './learner-audio.js'
import {poolHeight} from './pool.js'
import {poolCeiling} from './pool-plan.js'

// The tiled baths. The open water and the wall telephone share a dry
// pressure signal. Their paths to the microphone are quite different.
const tau=2*Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
function smooth(t,a,b){
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
export function poolCues(room){
  const c=room.custom,p=c.waterCue,basin=c.basins[0]
  const key=room.profile?.seed??room.seed
  const shared={span:3.37,variant:key,id:room.id,bath:true,mechanical:true,
    depth:basin.d,gap:Math.max(.4,basin.b-p.y),board:!!c.board}
  const splash={...shared,kind:'water',at:.09,level:1.03,x:p.x,y:p.y,z:p.z}
  if(c.learner)return learnerCues(room,splash)
  const queue=[splash]
  if(c.receiver){
    const {x,y,z}=c.receiver
    queue.push({x,y,z,at:96.24,kind:'lineClick',variant:key,id:room.id,
      level:.75,mechanical:true,bath:true,earpiece:true})
    queue.push({...shared,x,y,z,kind:'lineWater',at:96.54,level:.74,earpiece:true,original:splash})
  }
  return queue
}

export function poolMotion(s,c,age){
  if(s.learner)return learnerMotion(s,c,age)
  if(!s.board||s.earpiece)return
  const u=smooth(age,1.72,2.14),p=c.waterCue,b=c.board
  return {x:p.x+(b.x-p.x)*u,y:p.y+(b.y-p.y)*u,z:p.z+(b.z-p.z)*u}
}
export function poolSpeaker(filter,tone){
  const high=filter('lowpass',3060,.68,tone)
  const shell=filter('peaking',1520,1.91,high)
  shell.gain.value=5.1
  return filter('highpass',419,.69,shell)
}

// Small air cavities ring after the surface closes over them. For the
// fundamental, f times radius in metres is about 3.28 in shallow water.
// A damped chirp models the pinching neck of the cavity. Depth affects
// both the pitch of submerged bubbles and the return from the pool bed.
export function poolDrive(q,n,rate,impulse,wave,rand){
  if(q.learner&&q.kind!=='water')return learnerDrive(q,n,rate,impulse,wave,rand)
  const modes=[[97,2,.17],[183,3,.212],[282,4,.184],[604,5,.19],[1364,4,.159],[2370,4,.111]]
  const target=.0226
  const bubbles=[],wash=[]
  function cavity(t,radius,amp,rise,life,depth=0){
    const freq=3280*Math.sqrt(1+.097*depth)/radius
    const start=Math.floor(t*rate)
    const span=Math.min(n-start,Math.ceil(rate*life))
    if(span<6)return
    bubbles.push({start,end:start+span,amp,w:tau*freq/rate,slope:.5*rise/span})
  }
  function splash(t,k,spray){
    const z=q.depth*(.27+.29*rand())
    // The impact, spray and the inward collapse have separate envelopes.
    for(const [a,width,v,r] of [[.002,.225,1,.48],[.023,.497,.58,.91],[.094,.39,.56,.63],[.171,.648,.48,.78],[.289,.531,.22,.93],[.411,.466,.19,.53],[.595,.419,.089,.37],[.78,.397,.036,.11]]){
      const on=t+a*(.85+.22*rand())
      wash.push({on,end:on+width*(.72+.57*rand()),level:v*k,hiss:r*spray})
    }
    const back=.053+.073*rand()
    cavity(t+.011,18+7*rand(),.153*k,.226,.097,z)
    cavity(t+back,9+4*rand(),.166*k,.522,.081,z)
    cavity(t+back+.037,5.3+2.6*rand(),.124*k,.491,.074,z)
    for(let i=0;i<Math.round(216*spray);i++){
      const radius=.856+5.25*rand()**3
      const level=(.006+.063*rand()**2)*k*Math.sqrt(radius/3.3)
      const delay=.011+.536*rand()**2*(1+.69*rand())
      cavity(t+delay,radius,level,.019+.188*rand(),(.008+.0062*radius)*(.49+.93*rand()),z*rand())
    }
    for(let i=0;i<4;i++){
      const radius=3.12+rand()*2.49
      cavity(t+.34+.084*i+.091*rand(),radius,.083*k,.142+.18*rand(),.067+.037*rand())
    }
    for(let i=0;i<33;i++){
      const radius=1.89+4.71*rand(),delay=.092+.963*rand()
      cavity(t+delay,radius,k*(.006+.026*rand()),.036+.113*rand(),.016+.037*rand(),z)
    }
  }
  splash(0,1,.98)
  splash(1.63,.68,.59)
  if(q.board){
    splash(2.05,.31,.33)
    // The wet lower edge meets the surface again on the way down.
    wash.push({on:2.271,end:2.691,level:.216,hiss:.156})
    cavity(2.286,11,.039,.159,.112)
  }
  const floor=Math.round(2*q.depth*rate/1483),wall=Math.round(2*q.gap*rate/343)
  let low=0,mid=0,sheet=0,previous=0
  const emit=(first,last)=>{
    for(let i=first;i<last;i++){
      const t=i/rate,x=rand()-.5
      sheet+=.659*(x-sheet)
      mid+=.206*(sheet-mid)
      low+=.047*(mid-low)
      let spray=0,force=0
      for(const b of wash){
        if(t<b.on||t>=b.end)continue
        const u=(t-b.on)/(b.end-b.on)
        const a=b.level*Math.min(1,u*19)*(1-u)**2
        force+=a
        spray+=b.hiss*a
      }
      impulse[i]=force*(.187*low+.053*mid)+spray*.033*x
      wave[i]=force*(.78*low+.263*mid)+spray*(.014*(x-previous)+.096*x+.284*(sheet-mid)+.198*mid)
      previous=x
    }
    for(const b of bubbles){
      if(b.start>=last||b.end<=first)continue
      const end=Math.min(last,b.end),span=b.end-b.start
      for(let i=Math.max(first,b.start);i<end;i++){
        const j=i-b.start,u=j/span,a=(1-u)**4*Math.min(1,u*42)
        wave[i]+=b.amp*a*Math.sin(b.w*j*(1+b.slope*j))
      }
    }
    // A very short return through water and a longer reflection from
    // the near tiled edge. The finite impulse tail dies before the end.
    for(let i=Math.max(first,floor,wall);i<last;i++)
      wave[i]+=.103*wave[i-floor]+.137*wave[i-wall]
  }
  return {emit,target,modes}
}

// The plaster reveal slips past the mic before the open tiled room.
// Inside the last rack bay, enamel doors and hanging clothes absorb
// some of the long return. The entrance matches the school's tile send.
export function poolMix(f,r){
  const c=r.custom,x=f.x,y=f.y
  let roof=poolCeiling(r,x,y)
  if(c.learner)return learnerMix(f,c,roof)
  for(const p of c.openings)if(p.y<=y&&y<=p.y+p.deep&&Math.abs(x-p.x)<p.radius){
    const u=(x-p.x)/p.radius
    roof=Math.min(roof,p.top-p.rise*(1-Math.sqrt(1-u*u)))
  }
  for(const p of c.shafts)
    if(Math.abs(x-p.x)<p.width*.5&&Math.abs(y-p.y)<p.depth*.5)roof=Math.min(roof,2.668)
  const h=c.court,g=c.gallery
  const locker=h?smooth(y,h.a-1.11,h.a+.81)*(1-smooth(y,h.b-.71,h.b+1.32)):0
  const open=.5+.5*smooth(y,0,2.5),raised=c.roof&&c.roof.kind!=='low'
  const high=raised?smooth(y,c.roof.a-1.08,c.roof.a+1.31)*(1-smooth(y,c.roof.b-.96,c.roof.b+1.31)):0
  const benches=g?smooth(y,g.a-1.16,g.a+.56)*(1-smooth(y,g.b-.91,g.b+1.04))*
    (1-smooth(Math.abs(x-g.x)-g.width,.27,7.36)):0
  const wood=c.roof?.kind==='fold'?high:0
  return {space:.36+.55*open-.284*locker-.063*high,
    tail:.068+.246*open-.171*locker+.064*high-.051*wood-.026*benches,
    bright:.978-.301*locker-.186*wood-.18*benches,roof}
}

export function poolPanels(f,c,add){
  if(c.learner)return learnerPanels(f,c,add)
  const g=c.gallery,h=c.court
  if(g&&f.y>=g.a&&f.y<g.b)add(g.x-g.dir*g.width,g.a,0,g.b-g.a,.47)
  if(h&&f.y>h.a-1&&f.y<h.b+1){
    for(const dir of [-1,1]){
      if(dir===h.side)add(h.x+h.half*dir,h.a,0,h.b-h.a,.84)
      else add(h.x+1.45*dir,h.a+.11,0,h.b-h.a-.22,.68)
    }
  }
}

export function poolField(c,air,lights,id){
  if(c.learner)learnerField(c,air,lights,id)
  for(const p of c.vents||[])air(p.x+(p.nx??0)*.06,p.y+(p.ny??0)*.06,p.z,1.14,341,.81)
  for(const q of c.basins){
    const y=.5*(q.a+q.b)
    air(.5*(q.l+q.r),y,.086,.71,771,.086)
  }
  if(c.island){
    const {x,a,b}=c.island
    air(x,.5*(a+b),.119,1.3,654,.39)
  }
}

// At the footbath the heel pushes a low ridge of water forward. The
// shallower slap under the forefoot and an upward spray at lift-off
// separate in time. Keep the same number of random draws per wet step.
export function poolStep(t,d,f,r,level,foot,{ring,rush,uni}){
  const wet=r?.kind==='pool'&&f?clamp((r.custom.waterCue.z-poolHeight(r,f.x,f.y))/.06):1
  const speed=clamp(Math.abs(d.speed)*.71)
  const k=uni(.844,1.14),press=uni(.031,.077)
  const lift=uni(.227,.341)*(1-.26*speed),weight=level*uni(.79,1.1)*(.33+.67*Math.sqrt(wet))
  const side=d.side*.21
  rush(t,563*k,186,.81,.288*weight,.014,.348,foot)
  rush(t+.011,1734*k,773,.79,.103*weight,.023,.24,side)
  rush(t+press,3387*k,1136,.86,.084*weight,.017,.427,side*1.21)
  rush(t+lift,783*k,1783,.88,.084*weight,.017,.329,side*.73)
  for(let i=0;i<4;i++){
    const a=uni(.006,.078)+(i<2?press:lift),hz=uni(391,1356)
    ring(t+a,hz,hz*(i?1.31:1.55),weight*uni(.006,.021),i?.088:.13,side)
  }
}

export function poolPrint(t,f,c,amp,foot,{ring,rush,dry}){
  if(c.learner)learnerStep(t,f,c,amp,foot,{ring,rush,dry})
  if(!c.wash||Math.abs((c.learner?(c.wash.l+c.wash.r)*.5:c.A)-f.x)>.88)return
  const last=c.wet.find(b=>b[0]===c.wash.l&&b[2]===c.wash.r)
  if(!last||f.y<=last[3]||f.y>last[3]+3.41)return
  const damp=amp*(1-smooth(f.y-last[3],0,3.41))
  // A damp sole first sticks to the tiled lip, then peels away.
  const shift=Math.abs(Math.sin(f.y*3.91))
  rush(t+.076,1414,412,.83,.104*damp,.014,.179,foot,dry,3.74*shift)
  ring(t+.131,374+94*shift,761,.012*damp,.076,foot,dry,.004)
}
