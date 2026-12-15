// Some side apartments contain a flight that outlived its upper floor.
// Only the chamber across a real opening can take it. Nobody has to
// climb it and the operator can go past without noticing it at all.
import {fitting,domesticSeed} from './domestic.js'

const {min,ceil}=Math
const brass=[.573,.353,.128],ebony=[.062,.056,.049]
const red=[.338,.047,.033],green=[.042,.157,.117],straw=[.665,.496,.318]
const tint=(c,k)=>c.map(x=>x*k)

export function sideStair(custom,q,p,{fit,tilt}){
  if(!q.annex||!q.use||q.narrow)return
  const {apartment:A,occluders}=custom
  const g=A.links.find(g=>g.b===q.id&&g.branch&&g.kind==='opening')
  if(!g)return
  const r=domesticSeed(q.seed^0x73c2787d)
  if(r()>=.357*p.weirdness+.679*p.decoherence)return
  const f=q.faces.find(f=>f.nx===g.nx&&f.ny===g.ny)
  const n=ceil(q.h/(.202+.014*r()))
  const tread=min(.276,(f.w-.583)/n)
  if(tread<.193)return
  const depth=1.336
  for(const light of [q.fixture,q.second])if(light){
    const d=(light.x-f.x)*f.nx+(light.y-f.y)*f.ny
    if(d<depth+.761)return
  }
  const span=tread*n
  const u=(g.x-f.x)*f.ux+(g.y-f.y)*f.uy
  const a=fit('flight',[f],span+.183,depth,.793,u)
  if(!a)return
  const side=r()<.5?1:-1
  const rise=(q.h-.024)/n
  q.flight={...a,tread,rise,n,side,runner:q.paris||r()<.36}
  q.use='flight'
  q.office=false
  for(let i=0;i<5;i++){
    const u=a.u+side*span*(i-2)/5
    occluders.push([tilt(f,u,a.d),span*.199,1.173,0,q.h*(i+.54)/5])
  }
}

export function sealedStair(api,q,c,home){
  const a=q.flight
  const o=fitting(api,a.x,a.y,a.nx,a.ny)
  const {rise,tread,n,side:s}=a,span=tread*n
  const trim=c.arch,wood=c.wood,paint=c.trim
  const cloth=home.cloth<.517?red:green
  const at=t=>s*span*(t/n-.5)
  o.shade(0,0,.003,span+.496,1.577)
  // Waxed nosings, runner stitched around the leading edge and
  // separate brass stair rods with a button at either end.
  for(let i=0;i<n;i++){
    const z=(i+1)*rise,u=at(i+.5),end=at(i+1)
    o.box(u,0,.001,tread+.0004,1.106,z-.038,paint,668)
    o.box(u,.557,.009,tread-.008,.018,z-.049,tint(trim,.836),668)
    o.box(u-.011*s,0,z-.041,tread+.024,1.196,.041,wood,668)
    const v=at(i)-s*.019
    o.bar([v,-.592,z-.019],[v,.592,z-.019],.019,trim,668,8)
    if(!a.runner)continue
    for(const [d,b,k] of [[0,.688,cloth],[-.356,.024,straw],[.356,.024,straw]]){
      o.box(u-.014*s,d,z,tread+.024,b,.006,k,447)
      o.box(at(i)-s*.004,d,z-rise,.009,b,rise-.038,k,447)
      o.box(v-s*.017,d,z-.038,.007,b,.044,k,447)
    }
    const root=end-.021*s
    if(i===n-1)continue
    o.bar([root,-.386,z+.019],[root,.386,z+.019],.01,brass,31,8)
    for(const d of [-.395,.395])o.turn(root,d,z,[[.022,.001],[.023,.022],[.014,.042]],brass,31,8)
  }
  // Both rails run into the existing ceiling at the same rake as the
  // stair. End their profiles inside the room, including the last cap.
  const h=.896
  for(const side of [-1,1]){
    const d=side*.532
    for(let i=0;i<n-1;i++){
      const u=at(i+.5),z=(i+1)*rise,H=min(h,q.h-z-.014)
      if(!i){
        o.box(u,d,z,.09,.09,h+.034,wood,668)
        o.box(u,d,z,.127,.127,.171,trim,668)
        o.box(u,d,z+h-.101,.132,.132,.167,trim,668)
        o.turn(u,d,z+h+.066,[[.033,0],[.023,.021],[.055,.052],[.051,.109],[.003,.133]],brass,31,11)
      }else{
        o.bar([u,d,z],[u,d,z+H],.014,ebony,442,8)
        o.turn(u,d,z,[[.032,.001],[.041,.02],[.021,.067],[.016,.087]],brass,31,8)
        if(H>.474)o.turn(u,d,z+.381,[[.017,0],[.029,.026],[.014,.061],[.022,.077]],brass,31,7)
      }
    }
    const rail=(b,e,rad,col)=>{
      const top=min(q.h-rad-.001,b+rise*(e-.5))
      const x=at(.5+(top-b)/rise)
      o.bar([at(.5),d,b],[x,d,top],rad,col,668,10)
    }
    rail(rise+h,n-.5,.041,wood)
    rail(rise+h-.046,n-.5,.017,trim)
    rail(rise-.061,n-.5,.069,trim)
  }
}
