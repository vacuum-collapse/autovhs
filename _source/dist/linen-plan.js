// The processing floor can sit in line with the old folding room or
// turn into an extra bay. Choose the roads between columns first and fit
// each piece of plant in the remaining spans. Keep the two entrance
// approaches and the view from the clean side of the glass.
const pitch=2.58
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function shifts(p,seed,controls){
  if(controls?.layout==='original')return []
  const linked=controls?.layout==='linked'
  if(!linked&&(seed===2592||p.seed%13<4||p.complexity<.156))return []
  const n=1+Math.min(3,Math.floor(p.complexity*2.56+((p.seed>>>8)%83)/100))
  return Array.from({length:n},(_,i)=>6.6+1.2*((p.seed>>>(3*i+1))%3))
}
export function linenBounds(seed,p,controls){
  const sections=shifts(p,seed,controls)
  return [sections.length?16:13,28.8+sections.reduce((s,n)=>s+n,0)]
}
function generator(seed){
  return ()=>{
    let a=seed=(seed+0x9e3779b9)|0
    a=Math.imul(a^(a>>>16),0x21f0aaad);a=Math.imul(a^(a>>>15),0x735a2d97)
    return ((a^(a>>>15))>>>0)/4294967296
  }
}
export function finishingLine(ctx,c){
  const {seed,profile:p,controls,wall,depth,sign}=ctx
  const sections=shifts(p,seed,controls)
  if(!sections.length)return null
  const r=generator(p.seed^0x646e6c45)
  const pick=a=>a[Math.floor(r()*a.length)],m=sections.length
  const bays=[],steps=[],sources=[],bounds=[],stock=[]
  const start=24.6
  let A=start,inlet=0,outlet=0,previous={lo:c-1.56,hi:c+1.56,H:2.76}
  const X=j=>c+pitch*j
  const gate=(a,b,Y,x,H,w)=>{
    wall(a,Y-.108,x-w,Y+.108,0,H)
    wall(x+w,Y-.108,b,Y+.108,0,H)
    wall(x-w,Y-.108,x+w,Y+.108,2.283,H)
  }
  let conveyor=null
  for(let i=0;i<m;i++){
    const D=sections[i],B=A+D,span=1+(r()<.32?1:0)
    const loLane=Math.min(inlet,0)-span-(r()<.15?1:0)
    const hiLane=Math.max(inlet,0)+1+(r()<.42?1:0)
    const l=clamp(loLane,-3,-1),h=clamp(hiLane,1,3)
    const lanes=Array.from({length:h-l+1},(_,j)=>l+j)
    const hi=X(h+.5),lo=X(l-.5),w=.94+.256*r()
    const tall=(i===0&&p.scale>.38)||r()<.48
    const H=tall?pick([4.32,4.87,5.46]):pick([2.62,2.81,3.14])
    const final=i===m-1
    const possible=lanes.filter(a=>!final||Math.abs(X(a))<5.13)
    const options=possible.filter(a=>a!==inlet)
    outlet=r()<.24||options.length===0?pick(possible):pick(options)
    const others=lanes.filter(a=>a!==inlet&&a!==outlet)
    const cross=others.length&&r()<.6
    const path=cross?pick(others):pick([inlet,outlet])
    const a=X(inlet),b=X(outlet),track=X(path),Y=(A+B)*.5
    // A module may return through its entry lane after walking around a
    // bank of rolling stock. The transverse alleys stay clear at both ends.
    steps.push([a,A,.61])
    const turn=1.36+r()*.217
    if(a!==track)steps.push([a,A+turn,1.11],[track,A+turn,1.16])
    if(track!==b)steps.push([track,B-turn,1.16],[b,B-turn,1.11])
    const gateH=Math.max(H,previous.H)
    gate(Math.min(lo-.08,previous.lo),Math.max(hi+.08,previous.hi),A,a,gateH,w)
    wall(lo-.119,A+.095,lo,B-.095,0,H)
    wall(hi,A+.095,hi+.119,B-.095,0,H)
    const beam=pick([.195,.226,.208])
    const mark=r(),style=mark<.31?'feed':mark<.62?'rail':mark<.83?'bags':'press'
    const bay={i,A,B,D,lo,hi,H,beam,tall,style,a,b,c:track,w,
      in:inlet,out:outlet,path,Y,lanes,plants:[],fixtures:[],bags:[]}
    if(tall){
      bay.air=pick([lo+.646,hi-.646])
      bay.line=(r()<.38?-.545:-.218)
      const n=Math.max(2,Math.floor((hi-lo)/2.16))
      for(let j=0;j<n;j++){
        const x=lo+(j+.53)*(hi-lo)/n,xx=x-track
        const reach=Math.abs(xx)<1.213
        if(reach&&H<4.64)continue
        const depth=.936+r()*.402
        const z=H-.621
        const length=Math.min(depth,z-2.557)
        // A single trolley can coast along the overhead carrier in the
        // open interval left between two parked slings.
        const mobile=!conveyor&&!reach&&H>4&&p.weirdness>.153&&j>0&&j<n-1
        const sling={x,y:Y+bay.line,z,length,seed:Math.floor(65536*r()),mobile,
          depth:.681+.173*r(),width:.607+.178*r(),letter:mobile?17:(i*5+j)%8+14,fold:r()}
        if(mobile)conveyor={...sling,bay:i}
        bay.bags.push(sling)
      }
    }
    const available=lanes.filter(j=>j!==path)
    const anchor=pick(available)
    for(const lane of available){
      const x=X(lane)
      if(lane!==anchor&&r()<.49*(1-p.density))continue
      const tag=lane===anchor&&i===0?'press':pick(style==='press'||style==='feed'?['press','rail','press','bin','bin']:['rail','rail','bin','press'])
      const extent=tag==='press'?[1.058,.98,2.41]:tag==='bin'?[.695,.59,1.11]:[.784,.68,1.759]
      const [rx,ry,z]=extent
      const skew=.17*(r()-.5),dx=.17*(r()-.5)
      const plant={x:clamp(x+dx,lo+.325+rx,hi-.325-rx),y:Y+skew,rx,ry,z,lane,tag,clean:r(),fill:r()*.58+.42*p.density,seed:Math.floor(r()*65536)}
      bay.plants.push(plant)
      bounds.push({x:plant.x-rx,y:plant.y-ry,X:plant.x+rx,Y:plant.y+ry,z:0,Z:z})
      stock.push(plant)
      if(tag==='rail'&&D>8.42&&r()<p.density){
        const t={...plant,y:plant.y+1.36,fill:r(),seed:plant.seed+1}
        bay.plants.push(t)
        bounds.push({x:t.x-rx,y:t.y-ry,X:t.x+rx,Y:t.y+ry,z:0,Z:z})
        stock.push(t)
      }
    }
    const gap=(hi-lo)/(Math.floor((hi-lo)/3.66)+1)
    for(const y of [A+1.313,B-1.311]){
      for(let x=lo+.51*gap;x<hi-.54;x+=gap){
        const dead=Math.abs(track-x)>2.47&&r()<.182*(.42+.86*p.wear)
        const z=H-(tall?.671:.074),e=dead?0:(tall?.94:.648)*(.748+.51*r())
        const tint=(i+p.paintRun)%3===0?[.78,1.061,1.171]:[1.07,1.056,.743]
        bay.fixtures.push({x,y,z,e,tint})
        if(e)sources.push([x,y,z-.048,e,...tint,.652,.165])
      }
    }
    previous=bay
    bays.push(bay)
    A=B;inlet=outlet
  }
  const exit=X(outlet)
  gate(Math.min(previous.lo-.08,exit-1.56),Math.max(previous.hi+.08,exit+1.56),A,exit,Math.max(2.76,previous.H),1.249)
  steps.push([exit,A,.67],[exit,depth-1.48],[exit,depth])
  return {start,end:A,exit,bays,steps,sources,bounds,stock,conveyor}
}
