// Architectural contacts use the real light survey and unmodified walker.
// Run with node check-overlook.mjs. No GPU or audio device needed.
import assert from 'node:assert/strict'
import {walker} from './dist/walker.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {lightPlan} from './dist/fittings.js'
import {sectionSpec} from './dist/cue.js'
import {roomField,footSurface} from './dist/field.js'
import {reflections,transmission} from './dist/acoustic.js'
import {sectionMix,shaftSource} from './dist/overlook.js'
import {rampHeight,rampLights,grilleContacts,grilleImpact} from './dist/ramp.js'

const distance=tap=>(tap.delay*343-.12)*.5
const close=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`)
let tests=0,steps=0,poses=0
for(const kind of ['atrium','ramp','sorting','narrow','stairs']){
  const surfaces=new Set(),signs=new Set()
  for(const seed of [0,2592,4194304,3571908897]){
    const {first,choose}=opening(new URLSearchParams({seed,start:kind}),{})
    const controls={density:seed%2,lighting:seed%2,wear:seed%2,complexity:seed%2}
    const route=itinerary(seed,first,choose,controls)
    const room=prior=>lightPlan(sectionSpec(prior,first,route,seed,controls)).room
    const a=room(null),r=room(a),rooms=[a,r,room(r)]
    assert.equal(r.kind,kind)
    const c=r.custom,id=r.id
    const f={id,kind,x:r.entry,y:2,z:1.55,yaw:0,encounter:-1}
    const image=q=>reflections({...f,...q},r)
    if(kind==='atrium'){
      const point={x:c.A,y:c.liftY}
      const path=image(point)
      close(distance(path[0]),1.64)
      close(distance(path[1]),1.64)
      assert(path[0].level>.04&&path[1].level>.04)
      const cross=image({x:(c.A+c.B)/2,y:c.mid})
      close(distance(cross[2]),1.64)
      close(distance(cross[3]),1.64)
      const s={id,kind,x:c.liftX,y:c.liftY,z:-4.15}
      const start=transmission(s,{...f,...point,encounter:.04},rooms)
      const end=transmission(s,{...f,...point,encounter:2.81},rooms)
      assert(start.distance>end.distance&&end.glass>.2)
      const p=shaftSource(s,{encounter:1.425},c)
      close(p.z,-1.45)
      close(s.z,-4.15)
    }
    if(kind==='ramp'){
      for(const p of c.arcs){
        const x=p.cx+7.24*p.dx,y=p.cy,z=1.55+rampHeight(r,x,y)
        const taps=image({x,y,z})
        close(distance(taps[4]),2.2)
        const outer=p.dx>0?0:1,inner=1-outer
        close(distance(taps[outer]),(p.siding?.width?8.068:9.62)-7.24)
        close(distance(taps[inner]),p.siding?.wall==='screens'?7.24-4.867:4.86+7.24)
        if(p.siding?.width){
          const X=p.cx+11*p.dx,outside=image({x:X,y,z})
          close(distance(outside[4]),2.2)
          close(distance(outside[outer]),9.62+p.siding.width-11)
          close(distance(outside[inner]),11-9.441)
        }
        const q=roomField({...f,x,y,z},[r])
        assert(q.draft>.09,q.draft)
      }
      close(distance(image({x:0,y:26,z:-1.55})[4]),.764+1.55)
      for(const t of [0,.45,1.79,2.56,2.86,3.28,4.36,5.63]){
        const s=shaftSource({kind,id},{encounter:t},c)
        const a=Math.atan2(c.sign*(s.x-c.centerX),c.centerY-s.y)*4.86
        const d=1-Math.max(0,1-t/2.56)**1.54
        close(a+6.85-7.9*d,0)
        const [along,z]=rampLights(t)
        close(a,along)
        close(s.z,z)
        if(t===2.56)close(z,-5.506)
        if(t===2.86)assert(z>-5.32,'no suspension rebound')
        if(t>=3.28)close(z,-5.32,.01)
      }
      const positions=grilleContacts.map(t=>rampLights(t)[2])
      for(let j=1;j<positions.length;j++){
        close(positions[j-1]-positions[j],.289)
        if(j>1)assert(grilleContacts[j]-grilleContacts[j-1]<grilleContacts[j-1]-grilleContacts[j-2])
      }
      close(rampLights(grilleImpact)[2],-6.26)
      assert(rampLights(grilleImpact+.06)[2]>-6.21)
      close(rampLights(5.36)[2],-6.26,.001)
    }
    if(kind==='ramp'||kind==='sorting'){
      const w=kind==='ramp'?.53:.62
      const emitters=r.emitters.filter(e=>e.practical&&e.z<1.92&&
        (e.w===w||kind==='sorting'&&(e.h===.62||e.h===.591)))
      assert(emitters.length>0)
      const sizes=new Map(emitters.map(l=>[l.w+','+l.h,l]))
      for(const l of sizes.values()){
        const ear={...f,x:l.x,y:l.y,z:l.z-1.6}
        assert(roomField(ear,[{...r,emitters:[l]}]).lamp>.01)
        assert.equal(roomField(ear,[{...r,emitters:[{...l,energy:0}]}]).lamp,0)
      }
    }
    if(kind==='sorting'){
      close(distance(image({x:r.entry,y:11.5})[2]),13.12-11.5)
      const low=sectionMix({...f,x:c.cart.x,y:c.cart.y,z:-1.6},r)
      assert(low.tail>sectionMix(f,r).tail*3)
    }
    if(kind==='narrow'){
      const q={x:r.entry,y:(r.ceiling.y+r.ceiling.Y)*.5,z:r.ceiling.z-.27}
      close(distance(image(q)[4]),.27)
      assert(sectionMix({...f,...q},r).space<sectionMix(f,r).space)
    }
    const w=walker(seed,key=>{if(key==='step')steps++},first)
    let begun=false,departed=false
    for(let i=0;i<30*110;i++){
      const v=w.advance(1/30,rooms)
      if(v.id!==first){departed=true;break}
      if(i%3)continue
      const mix=sectionMix(v,r)
      const paths=reflections(v,r,mix)
      assert.equal(paths.length,5)
      for(const p of paths){
        assert(p.level>=0&&p.level<.15&&Math.abs(p.pan)<.8&&p.delay>0&&p.delay<.14)
        tests++
      }
      assert(mix.roof>v.z-.02&&mix.space>0&&mix.space<1&&mix.tail>0&&mix.tail<.32)
      if(!begun){begun=true;signs.add(c?.sign)}
      surfaces.add(footSurface(r,v))
      poses++
    }
    assert(departed)
  }
  if(kind==='stairs')for(const s of ['rubber','quarry','carpet'])assert(surfaces.has(s))
  if(kind==='atrium'||kind==='ramp'||kind==='sorting')assert.equal(signs.size,2)
}
console.log({tests,steps,poses})
