import {random,clamp} from './plan.js'
const {sin,cos,min,max}=Math
const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const pulse=(a,u,v,d)=>smooth((a-u)/d)*smooth((v-a)/d)

// Only cues which own a piece of the way out may insist on stopping
// the operator. They keep the ordinary door clock and the correct latch.
export function passageCue(q){
  if(!q)return false
  switch(q.type){
    case 'release':case 'barred':case 'enfilade':case 'foldingRoom':
    case 'flatGate':case 'flatRibbon':return true
    default:return false
  }
}

// A stretch of fear is measured in tape time. Changing rooms, a pause,
// a lunge at a lock and a long seek all leave the same clock running.
export function flightClock(seed){
  const r=random(seed^0xb47c6d41),motion=random(seed^0xd45fa26c)
  let next,frequency,began=-1000,span=0,glance,check=0,sign=1,force
  let palm=null,serial=0
  function move(t,profile){
    if(next===undefined){
      frequency=profile?.panic??.22
      force=profile?.runAt
      const delay=(.22/max(.001,frequency))**.61
      const quick=1-smooth((frequency-.22)/.78)
      next=!frequency?Infinity:force??(5+quick*(164+208*r())*delay)
    }
    if(t>=next){
      began=next;span=51.4+16.8*r()
      serial++
      // Little runs and long runs have independent clocks. Leave time
      // for real exploration between two sustained bursts.
      next=began+span+59+(248+244*r())*(.22/frequency)**.87
      glance=null;check=began+.39+motion()*.67;palm=null
    }
    const a=t-began,age=a>=0&&a<span?a:-1
    if(age<0)return null
    if(t>=check){
      const large=motion()<.166
      sign=motion()<.743?-sign:sign
      const duration=large?1.197+.49*motion():.59+.495*motion()
      glance={t,sign,duration,pan:large?1.397+.58*motion():.234+.819*motion(),
        nod:motion()>.49?.148*motion():-.306*motion()}
      check=t+duration+1.106+motion()*3.716
    }
    let scan=0,nod=0
    if(glance){
      const f=(t-glance.t)/glance.duration
      const weight=pulse(f,0,1,.408)
      scan=weight*glance.sign*glance.pan
      nod=weight*glance.nod
    }
    const amount=smooth(a/.938)*smooth((span-a)/2.13)
    const fatigue=smooth((a-.34*span)/(.66*span))
    // The operator cannot keep the opening pace for an entire minute.
    const pace=4.263+.144*cos(a*1.98)+.202*sin(a*.82+.6)+.28*sin(a*.28)-.759*fatigue
    return {age,span,amount,pace,scan,nod,fatigue,serial}
  }
  function contact(t,room,line,s,stride,x,y,run,allow){
    if(allow&&line?.pushes&&stride>0&&run>.76&&(!palm||t-palm.t>1.55)){
      for(const q of line.pushes)if(q.s<=s&&q.s>s-stride){
        const d=Math.hypot(x-q.x,y-q.y)
        if(d>=.326&&d<=.726){palm={...q,id:room.id,t};break}
      }
    }
    if(!palm||palm.id!==room.id||t-palm.t>1.32)return null
    const age=t-palm.t,k=palm.side
    // First the palm checks the sideways motion. The shoulder turns
    // away and the camera lags behind the body on the rebound.
    const shove=sin(min(age/.438,1)*Math.PI)
    const jolt=Math.exp(-10*age)*sin(31*age)
    return {age,side:k,x:palm.x,y:palm.y,z:palm.z,material:palm.material,
      bank:k*(.134*shove+.076*jolt),turn:-k*.296*shove,drop:-.084*shove+.046*jolt}
  }
  return {move,contact}
}
