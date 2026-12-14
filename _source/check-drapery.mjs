// Check every unsupported part of the hanging cloth. This is separate
// from the household mesh checks so both patterns can be swept cheaply.
import assert from 'node:assert/strict'
import {domesticSeed,fitting} from './dist/domestic.js'
import {wingCut} from './dist/drapery.js'
import {pleatedWing,sheers} from './dist/window-dress.js'

const rng=domesticSeed(0x14057535)
const {min,max,abs}=Math
let panels=0,probes=0,cords=0,belts=0,untied=0,meshes=0,peak=0
let lightSamples=0,skirts=0,hem=1,clear=1,lip=1
const sides=[-1,1]
for(let i=0;i<112;i++){
  const profile={family:(rng()*0x100000000)>>>0,ornament:rng(),disorder:rng()}
  const home={cloth:rng(),china:rng(),note:rng(),pattern:rng(),sill:rng()}
  const bay={head:1.961+rng(),sill:.59+.273*rng(),width:1.84+1.79*rng()}
  const cuts=sides.map(s=>wingCut(profile,home,bay,s))
  assert.notDeepEqual(cuts[0].drape(.63,.364),cuts[1].drape(.63,.364))
  for(const cut of cuts){
    const {drape,rows,loops,tied,cord,belt,side}=cut
    const copy=wingCut(profile,home,bay,side)
    assert.deepEqual(drape(.81,.321),copy.drape(.81,.321))
    if(!tied)untied++
    else if(cord)cords++
    else belts++
    panels++
    for(let i=0;i<=loops*7;i++){
      const a=i/(loops*7)
      let last=Infinity
      for(const t of rows){
        const [[x,d,z],gain,u,v,through]=drape(a,t)
        assert(Number.isFinite(gain+u+v+through)&&gain>0&&through>=0)
        hem=min(hem,z)
        lip=min(lip,d-.19)
        clear=min(clear,side*x)
        assert(z>0&&z<=bay.head+.031&&z<last,'pleat hangs downward')
        assert(d>.19&&d<.383,'sill and furniture')
        assert(side*x>.015&&abs(x)<bay.width*.5+.246,'stay on one side of rod')
        if(t===.5&&tied){
          const [X,D,Z]=belt(a)
          assert(abs(x-X)<.001&&abs(z-Z)<.005)
          assert(d<=D&&D-d<.083,'tie around folds')
        }
        last=z
        probes++
      }
    }
  }
  if(i>=16)continue
  let vertices=0,weighted=0,contacts=0,decals=0
  // Exercise the real garment and hardware builders, including bank
  // mixing inside a two-sided cloth sample, without generating a house.
  const api={
    light(x,y,z,n){
      lightSamples++
      const k=n[1]>.11?.203:.651
      const L=[.4,k,.7]
      L.banks=[k,0,.1,0]
      return L
    },
    vert(p,n,m,u,v,l){
      assert(p.every(Number.isFinite)&&n.every(Number.isFinite))
      assert(l.every(Number.isFinite)&&Number.isFinite(u+v+m))
      if(m===440&&l.banks&&l.banks[0]>.204&&l.banks[0]<.65)weighted++
      return vertices++
    },
    tube(){},quad(){},decal(){decals++},face(){contacts++}
  }
  const o=fitting(api,0,0)
  const room={profile,custom:{home}}
  for(const s of sides)pleatedWing(api,o,room,bay,s,[.12,.21,.23])
  sheers(api,o,room,bay)
  assert(vertices>4000&&vertices<13400)
  assert(contacts>0&&decals>0)
  assert(weighted>8,'no transmitted light')
  peak=max(peak,vertices)
  skirts+=contacts
  meshes++
}
assert(untied>0&&cords>0&&belts>0)
console.log({panels,cords,belts,untied,probes,meshes,skirts,hem,lip,clear,peak,lightSamples})

