// The carrier only travels while the cam is between its two dwells.
// Use the film clock, including on a second pass or a late unmute.
const unit=x=>Math.min(1,Math.max(0,x))
const rise=u=>{u=unit(u);return u*u*(3-2*u)}
const omega=.3141593
export function slingTravel(t){
  const u=unit((Math.sin(t*omega)+.534)/1.068)
  return {x:1.17*(rise(u)-.5),v:1.17*6*u*(1-u)*omega*Math.cos(t*omega)/1.068}
}

// Estimate equivalent absorption in each finishing bay. Hanging cotton
// and racks of folded linen take more energy than stove-enamel presswork.
const responses=new WeakMap()
function finishBay(b){
  let a=responses.get(b)
  if(a)return a
  const w=b.hi-b.lo,area=w*b.D
  let fabric=0,shell=0
  for(const p of b.plants){
    if(p.tag==='rail')fabric+=2.93*(.44+.56*p.fill)
    else if(p.tag==='bin')fabric+=.818*(.28+.72*p.fill)
    else shell+=.894
  }
  for(const p of b.bags)fabric+=.87*(p.width+p.depth)*p.length
  const absorb=.114*area+.119*(w+b.D)*b.H+6.84*b.w+fabric+shell
  const life=Math.min(2.78,Math.max(.776,.161*area*b.H/absorb))
  const soft=unit(fabric/absorb)
  a={space:.396+.149*(life-.73)-.108*soft,tail:(life-.39)/8.8,bright:.934-.72*soft}
  responses.set(b,a)
  return a
}
export function linenMix(f,c){
  const shop=c.annex
  if(!shop||f.y<shop.start-.91||f.y>shop.end+.91)return
  let space=.56,tail=.204,bright=.93,roof=2.76
  for(const b of shop.bays){
    const d=Math.min(f.y-b.A,b.B-f.y)
    if(d<-.91)continue
    if(d>=0)roof=b.H
    const a=finishBay(b),share=rise(.5+d/1.82)
    space+=share*(a.space-.56)
    tail+=share*(a.tail-.204)
    bright+=share*(a.bright-.93)
  }
  return {space,tail,bright,roof}
}
export function linenPanels(f,c,add){
  for(const b of c.annex.bays){
    if(f.y<b.A||f.y>b.B)continue
    for(const p of b.plants){
      if(f.z>p.z)continue
      const k=p.tag==='press'?.862:p.tag==='bin'?.537:.434-.26*p.fill
      const u=f.x<p.x?-p.rx:p.rx,v=f.y<p.y?-p.ry:p.ry
      add(p.x+u,p.y-p.ry,0,2*p.ry,k)
      add(p.x-p.rx,p.y+v,2*p.rx,0,k)
    }
    break
  }
}

// Pick a single short movement near the glance. If the trolley is
// parked throughout, only its loaded webbing can be heard settling.
export function slingContact(seconds,range){
  const delay=.201+range/343
  for(let i=0;i<6;i++){
    const lag=delay+i*.134
    const v=Math.abs(slingTravel(seconds+lag).v)
    if(v>.096)return {lag,speed:v}
  }
  return {lag:delay,speed:0}
}
export function makeSling({pan,gain,filter,position,ring,rush,dry}){
  let heard,active
  return function carrier(f,t,c){
    const p=c?.annex?.conveyor
    if(active){
      if(f.id!==active.id||!p||c.silent||f.t>=active.end)active=null
      else{
        active.x=p.x+slingTravel(f.t).x
        position(active,f)
      }
    }
    if(!p||c.silent||heard===f.id)return
    const facing=c.slingAt!=null
    const gap=facing?f.progress-c.slingAt:f.y-(p.y-1.6)
    if(!Number.isFinite(gap)||gap<-.165)return
    heard=f.id
    if(gap>.317)return
    const dx=p.x+slingTravel(f.t).x-f.x
    const distance=Math.hypot(dx,p.y-f.y,p.z-.063-f.z)
    const {lag,speed}=slingContact(f.t,distance)
    const at=t+lag,level=(facing?1:.697)*(.92+.119*(p.fold??.5))
    const ear=pan(0,dry),range=gain(0,ear),tone=filter('lowpass',3100,.74,range)
    active={id:f.id,x:f.x+dx,y:p.y,z:p.z-.063,level,ear,range,tone,end:f.t+lag+1.09}
    position(active,f)
    const slip=(p.seed%467)/467
    const tune=(.938+.082*slip)/Math.sqrt(p.length)
    const load=speed?.672+.81*speed:.49
    // A little rub at the yoke and a short answer in the folded rail.
    rush(at,774,344,.93,.083*load,.019,.376,0,tone,3.717*slip)
    ring(at+.022,416*tune,405*tune,.0141*load,.421,0,tone,.004)
    if(!speed)return
    // A 72 mm roller runs on the lower flange. The next small pressure
    // change follows the actual speed, without a looping wheel sample.
    const spacing=Math.min(.387,Math.PI*.036/speed)
    rush(at+.043,527,1088,1.32,.091*load,.114,.566,0,tone,3.862*(1-slip))
    ring(at+.089,1239*tune,1248*tune,.0086*load,.398,0,tone,.012)
    rush(at+spacing,1632,677,1.16,.059*load,.006,.173,0,tone,.173+slip)
    ring(at+spacing+.003,281*tune,267*tune,.0084*load,.277,0,tone,.0018)
  }
}
