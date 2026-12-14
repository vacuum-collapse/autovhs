import assert from 'node:assert/strict'
import {lotModel,lotColor} from './dist/lot-kit.js'
import {lotBody,lotDrop,lotStable,lotIntersection} from './dist/lot-contact.js'
import {lotBasis} from './dist/lot-basis.js'
import {printUV} from './dist/printing.js'
import {smallLots} from './dist/lot-small.js'

const ids=new Set(),triangles={}
const artwork={
  'street-directory':['lotDirectory',.75],atlas:['lotAtlas',.75],
  'broadsheet':['lotNews',.75],'magazine-bundle':['lotMagazine',.75],
  'archive-box':['lotCarton',1.63],'parcel':['lotCartonB',1.63],'ring-file':['lotFile',.2]
}
let prints=0
function printCheck(tag,id,lod,v){
  const found=[]
  for(let i=0;i<v.length;i+=12)if(v[i+9]===16)found.push(i)
  if(!artwork[id])return assert.equal(found.length,0,tag+' unexpected print')
  const sheets=[[...artwork[id],false]]
  if(!lod&&id==='street-directory')sheets.push(['lotBarcode',1.63,true])
  if(lod<2&&id==='magazine-bundle')sheets.unshift(['lotAdvert',1.072,true],['lotBarcode',1.63,true])
  assert.equal(found.length,4*sheets.length,tag+' print count')
  for(const [key,aspect,rear] of sheets){
    const points=[]
    for(const xy of [[0,0],[1,0],[1,1],[0,1]]){
      const k=found.shift(),uv=printUV(key,...xy)
      assert(Math.abs(v[k+6]-uv[0])<1e-6&&Math.abs(v[k+7]-uv[1])<1e-6,tag+' UV '+key)
      points.push(position(v,k/12))
    }
    const [a,b,,d]=points,width=Math.hypot(...sub(b,a)),height=Math.hypot(...sub(d,a))
    assert(Math.abs(width/height-aspect)<.006&&(rear?b[0]<a[0]:b[0]>a[0]),tag+' readable '+key)
    assert(d[1]<a[1]||d[2]<a[2],tag+' paper orientation')
    prints++
  }
}
let samples=0,probes=0,floor=0,contacts=0,vertices=0
let maxGap=0,penetration=0,highGap=0
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c
const axes=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]
function position(v,i,k=0){
  const n=i*12+k
  return [v[n],v[n+1],v[n+2]]
}
function corner(v,[x,y,z]){
  let s=-Infinity
  for(let i=0;i<v.length;i+=12)s=Math.max(s,v[i]*x+v[i+1]*y+v[i+2]*z)
  return s
}
function support(c,[x,y,z]){
  return c[0]*x+c[1]*y+c[2]*z+
    .5*(c[3]*Math.abs(x)+c[4]*Math.abs(y)+c[5]*Math.abs(z))
}
const outside=(p,c)=>Math.max(...p.map((x,j)=>Math.abs(x-c[j])-.5*c[j+3]))
for(const item of smallLots){
  const {id,mass,colors,size,com=[0,0,size[2]*.5],cells}=item
  assert(!ids.has(id)&&/^[a-z-]+$/.test(id))
  ids.add(id)
  assert(mass>0&&mass<100&&colors.length>=4&&colors.every(x=>lotColor(x).length===3))
  assert(com[2]>0&&com[2]<size[2]&&cells.length>0&&cells.length<=10)
  assert(cells.every(c=>c.length===6&&c.every(Number.isFinite)&&c.slice(3).every(x=>x>0)))
  triangles[id]=[]
  for(let lod=0;lod<3;lod++){
    const tag=id+' level '+lod
    const model=lotModel(item,lod)
    assert.deepEqual(model,lotModel(item,lod),tag+' repeatability')
    const {vertices:v,indices:t}=model
    assert(v instanceof Float32Array&&t instanceof Uint16Array&&v.length%12===0)
    assert(t.length%3===0&&t.length/3<=[1100,320,96][lod],tag+' budget')
    triangles[id].push(t.length/3)
    if(item.kind==='book')assert(t.length/3<=[48,24,12][lod],tag+' booklet budget')
    printCheck(tag,id,lod,v)
    const feet=[],inks=new Set()
    for(let i=0;i<v.length;i+=12){
      const p=position(v,i/12),n=position(v,i/12,3)
      assert(p.every(Number.isFinite)&&Math.abs(Math.hypot(...n)-1)<1e-5,tag+' vertex')
      assert(v.subarray(i+6,i+9).every(x=>x>=0&&x<=1),tag+' albedo')
      assert(Number.isInteger(v[i+9])&&v[i+9]>=0,tag+' finish')
      assert(v[i+10]>=0&&v[i+10]<=1&&v[i+11]>0&&v[i+11]<=1,tag+' lighting')
      inks.add(v[i+10])
      assert(cells.some(c=>outside(p,c)<.007),tag+' unsheltered vertex '+p)
      if(p[2]<.00001)feet.push(p)
      vertices++
    }
    assert(inks.has(1),tag+' finish variation')
    for(let i=0;i<t.length;i+=3){
      const [a,b,c]=t.subarray(i,i+3)
      assert(Math.max(a,b,c)<v.length/12)
      const p=position(v,a)
      const n=cross(sub(position(v,b),p),sub(position(v,c),p))
      const q=position(v,a,3).map((w,j)=>w+v[b*12+3+j]+v[c*12+3+j])
      const area=Math.hypot(...n)
      assert(area>1e-10&&dot(n,q)>.1*area*Math.hypot(...q),tag+' reversed face '+i/3)
    }
    // A real patch of each contact cell at the bottom touches the
    // floor. The centre of mass projects inside their convex hull.
    for(const c of cells.filter(a=>a[2]-a[5]*.5<1e-6)){
      assert(feet.some(p=>outside(p,c)<.0025),tag+' empty foot '+c)
      floor++
    }
    for(let i=0;i<48;i++){
      const n=[Math.cos(i*Math.PI/24),Math.sin(i*Math.PI/24),0]
      assert(Math.max(...feet.map(p=>dot(p,n)))>dot(com,n)+.17*Math.min(size[0],size[1]),tag+' stability')
    }
    // All three representations must touch the same floor when placed
    // on any of the six principal faces.
    for(const [i,n] of axes.entries()){
      const target=[size[0]/2,size[1]/2,size[2],size[0]/2,size[1]/2,0][i]
      const bound=Math.max(...cells.map(c=>support(c,n)))
      assert(Math.abs(bound-target)<1e-6&&Math.abs(corner(v,n)-target)<1e-6,tag+' extent '+n)
      contacts++
    }
    // Sample oblique tumbles as well. Curved radios and folded corners
    // have a bounded gap to the small set of boxes used by the solver.
    for(let i=0;i<1000;i++){
      const z=1-(2*i+1)/1000,u=Math.sqrt(1-z*z),phi=2.39996323*i
      const n=[u*Math.cos(phi),u*Math.sin(phi),z]
      const gap=Math.max(...cells.map(c=>support(c,n)))-corner(v,n)
      assert(gap>-.002&&gap<.0065,tag+' support at '+n+' '+gap)
      maxGap=Math.max(maxGap,gap)
      penetration=Math.max(penetration,-gap)
      if(!lod)highGap=Math.max(highGap,gap)
      probes++
    }
    samples++
  }
}
assert.equal(ids.size,16)
assert.equal(prints,26)

// Rehearse insertion into open carriers and a few plausible mixed lots.
// These use the production contact solver and its own loading limits.
const catalog=Object.fromEntries(smallLots.map(item=>[item.id,item]))
const turn=(x=0,y=0,z=0)=>lotBasis.spin([x,y,z])
let drops=0,stable=0
function drop(stack,id,axes=turn(),x=0,y=0){
  const next=lotDrop(lotBody(catalog[id],x,y,axes),stack)
  assert(next.z>=-1e-8&&Number.isFinite(next.Z),id+' crosses ground')
  for(const other of stack)assert(!lotIntersection(other,next),id+' crossed '+other.item.id)
  stack.push(next)
  drops++
  if(lotStable(stack))stable++
  return next
}
for(const [i,{id}] of smallLots.entries()){
  const stack=[]
  drop(stack,id,turn(0,0,i*.273))
  assert(lotStable(stack),id+' must stand upright')
  for(const [j,other] of smallLots.entries()){
    const pair=[stack[0]]
    drop(pair,other.id,turn(0,0,j*.329),.002,-.006)
    // Tipped samples need not balance, but even rejected candidates
    // must stop clear of solid geometry.
    const tilted=turn(.094*(j%3-1),.177*(i%3-1),i+j*.411)
    drop([stack[0]],other.id,tilted,.016,-.025)
  }
}
for(const sequence of [
  ['open-tote','magazine-bundle','street-directory','cloth-book','clock-radio'],
  ['archive-box','shoe-box','clock-radio'],
  ['parcel','atlas','magazine-bundle','cloth-book','paperback'],
  ['archive-box','broadsheet','ring-file','street-directory','paperback'],
  ['magazine-bundle','travel-alarm'],
  ['archive-box','flip-radio']
]){
  const stack=[]
  for(const id of sequence){
    const axes=id==='ring-file'?turn(0,Math.PI*.5):turn()
    const item=drop(stack,id,axes)
    assert(lotStable(stack),sequence.join(' / ')+' unstable at '+id)
    if(sequence[0]==='open-tote'&&stack.length>1){
      assert(item.Z<stack[0].Z&&item.z>=.016-1e-6,id+' should fit inside the crate')
    }
  }
}
console.log({samples,triangles,vertices,prints,contacts,floor,probes,highGap,maxGap,penetration,drops,stable})
