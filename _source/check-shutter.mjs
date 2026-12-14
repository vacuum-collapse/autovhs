import assert from 'node:assert/strict'
import {motionMeter,shutterMotion,shutterTime} from './dist/shutter.js'
import {readFilm,filmSearch} from './dist/stock.js'
import {random} from './dist/plan.js'

// Compare the shader's velocity to a separately projected point in two
// complete poses. Roll rotates the off-centre rays about the optical axis.
const {sin,cos,hypot}=Math
const makePose=(yaw,pitch,roll,lx,ly)=>{
  const a=sin(yaw),b=cos(yaw),c=sin(pitch),d=cos(pitch),e=sin(roll),f=cos(roll)
  return {forward:[a*d,b*d,c],right:[b*f-a*c*e,-a*f-b*c*e,d*e],up:[-a*c*f-b*e,-b*c*f+a*e,d*f],lx,ly}
}
const dot=(u,v)=>u.reduce((a,b,i)=>a+b*v[i],0)
const r=random(0xd0eefc42),sign=()=>r()*2-1,delta=.0000001
let maxError=0
for(let k=0;k<20000;k++){
  const yaw=sign()*14,pitch=sign()*1.14,roll=sign()*.44
  const f={turn:sign()*5,tilt:sign(),bankRate:sign()*3,focalRate:sign()*.38,
    roll,pitch,vx:sign()*4,vy:sign()*4,vz:sign()*.86}
  const angle=.76+r()*1.44,x=.5*sign(),y=.5*sign(),z=.291+27*r()
  const shot=makePose(yaw,pitch,roll,angle,angle*1.333)
  const {spin,advance,scale}=shutterMotion(f,shot,'60',1)
  const [a,b,c,h]=spin
  const X=x/scale[0],Y=y/scale[1]
  const along=h+a*X+b*Y-advance[2]/z
  const dx=scale[0]*(a-c*Y+advance[0]/z+X*along)
  const dy=scale[1]*(b+c*X+advance[1]/z+Y*along)
  const point=shot.forward.map((u,i)=>(u+shot.right[i]*X+shot.up[i]*Y)*z)
  function project(t){
    const lens=angle*Math.exp(t*f.focalRate)
    const p=makePose(yaw-t*f.turn,pitch-t*f.tilt,roll-t*f.bankRate,lens,lens*1.333)
    const ray=[f.vx,f.vy,f.vz].map((v,i)=>point[i]+t*v)
    return [dot(ray,p.right)*p.lx/(2*dot(ray,p.forward)),dot(ray,p.up)*p.ly/(2*dot(ray,p.forward))]
  }
  const [a0,b0]=project(delta),[a1,b1]=project(-delta)
  maxError=Math.max(maxError,hypot(dx-(a0-a1)/(240*delta),dy-(b0-b1)/(240*delta)))
}
assert(maxError<1e-8,maxError)
assert.equal(shutterTime('auto',true,1.52,2.29),0)
assert.equal(shutterTime('off',false,1.52,2.29),0)
assert(shutterTime('auto',false,1.52,2.29)>shutterTime('auto',false,.78,2.29))
assert(shutterTime('auto',false,1.52,2.29)<1/30)
const measure=motionMeter()
const a=measure(1/72,1,55,1,54.95,1.5,.1,1)
assert.equal(a.vy,0)
const b=measure(1/72,2,37,1,.011,1.51,.1,1)
assert(Math.abs(b.vy-4.392)<1e-10)
assert(Math.abs(b.vz-.72)<1e-10)
assert.equal(b.bankRate,0)
for(const shutter of ['auto','off','30','60','120']){
  const q=new URLSearchParams(),p=readFilm(new URLSearchParams({shutter}))
  filmSearch(q,p)
  assert.equal(q.get('shutter'),shutter==='auto'?null:shutter)
  assert.equal(readFilm(q).shutter,shutter)
}
assert.equal(readFilm(new URLSearchParams('shutter=0xdead')).shutter,'auto')
console.log('Shutter passed 20,000 projected points, a doorway, five speeds and URL controls',{maxError})
