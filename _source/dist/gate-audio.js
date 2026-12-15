// The same two gate lounges are separated by an enclosed walkway. Between
// them only the sleeve of the loading bridge shields the apron sound.
const unit=x=>Math.min(1,Math.max(0,x))
function ease(x,a,b){
  const u=unit((x-a)/(b-a))
  return u*u*(3-2*u)
}
const span=y=>ease(y,18.47,19.64)*(1-ease(y,32.48,33.65))
const joint=y=>Math.min(Math.abs(y-23.13),Math.abs(y-30.05))
const leaf=t=>1.332*ease(t,.45,2.45)
export function gateFloor(c,f){
  if(f&&f.y>=19.33&&f.y<=33)return joint(f.y)<.371?'rubber':'carpet'
  return c.scheme===2?'carpet':'stone'
}
export function gateMix(c,f){
  const tunnel=span(f.y),seal=1-ease(joint(f.y),.279,.471)
  const carpet=c.scheme===2
  const hard=carpet?.63:1
  const room=1-tunnel
  const loft=c.journey?.lofts.find(({x,d,width})=>Math.abs(f.x-x)<width&&f.y>d+5.06&&f.y<d+15.27)
  const canopy=loft?ease(f.y-loft.d,5.06,6.56)*(1-ease(f.y-loft.d,13.77,15.27))*
    ease(loft.width-Math.abs(f.x-loft.x),0,1.44):0
  const height=2.76+canopy*((loft?.roof||2.76)-2.76)
  const annex=c.journey?.sleeve?ease(f.y,23.49,24.74)*(1-ease(f.y,28.44,29.69)):0
  return {space:room*(carpet?.45:.74)+tunnel*(.246-.034*seal),
    tail:room*(carpet?.091:.174)+tunnel*.032+.057*canopy+.021*annex,roof:height-.164*seal,
    bright:room*hard+tunnel*(.69-.12*seal)}
}
export function gatePanels(c,f,add){
  for(const s of [-1,1]){
    if(f.y>18.53&&f.y<33.71){
      // A folded seal and its steel collar stand proud of the glass.
      const pane=f.z>1.004&&f.z<2.313&&f.y>20.18&&f.y<31.88
      const sleeve=s===-c.dir&&c.journey?.sleeve
      const edge=c.B+s*(pane?1.641:1.591)
      if(!sleeve)add(edge,19.33,0,13.67,pane?.773:.56)
      else{
        add(edge,19.33,0,4.16,pane?.773:.56)
        add(edge+s*sleeve,23.49,0,6.2,pane?.773:.56)
        add(edge,29.69,0,3.31,pane?.773:.56)
        for(const y of [23.49,29.69])add(edge,y,s*sleeve,0,.51)
      }
      for(const y of [23.13,30.05])add(c.B+s*1.521,y-.36,0,.72,.24)
    }
    if(f.y<20.73&&f.z<=2.209){
      const offset=s*(.0065+leaf(f.screenTime??-1))
      add(c.B+offset,18.673,1.271*s,0,f.z>.919?.875:.736)
    }
  }
}
export function gateField(c,air){
  for(const s of [-1,1])for(const y of [19.755,32.44])
    air(c.B+s*1.59,y,1.35,.86,434,.74)
  // Two monitors, one behind the gate board in each waiting lounge.
  for(const [x,y] of [[c.A-c.dir*2.959,18.357],[c.B+c.dir*2.959,47.157]])
    air(x,y,1.39,.38,719,.18)
}
// The engine is well below eye height. Its bass reaches the vestibule
// before the sliding leaves part. Higher frequencies arrive through the
// narrow gaps near the two bellows. Keep the audible source on the apron.
export function apronPath(c,f){
  const gap=leaf(f.screenTime??-1)/1.332
  const passage=span(f.y),jointLeak=1-ease(joint(f.y),.214,1.25)
  const centre=ease(f.y,22.11,24.51)*(1-ease(f.y,29.3,31.25))
  const approach=ease(f.y,14,18.67)*(1-ease(f.y,32.81,37))
  const side=c.dir
  const source={id:f.id,x:c.B+side*11.51,y:29.2,z:-3.21}
  const dx=source.x-f.x,dy=source.y-f.y,dz=source.z-(f.z??1.55)
  const d=Math.hypot(dx,dy,dz)
  const shaft=passage*(.49+.27*centre+.21*jointLeak)
  const door=approach*(.041+.171*(f.y>30?1:gap))
  const level=(door+shaft)*12.4/Math.max(8,d)
  const hz=138+gap*124+passage*(173+316*centre+321*jointLeak)
  return {source,level,hz,passage,centre}
}

export function makeApron({noise,filter,gain,pan,oscillator,wobble,atmo,nudge,transmission}){
  let bed=null
  return function update(f,r,t){
    const c=r?.kind==='concourse'?r.custom:null
    if(!c||f.y<=14||f.y>=37){
      if(bed){
        bed.level.gain.setTargetAtTime(0,t,.093)
        for(const n of bed.sources)n.stop(t+.8)
        bed=null
      }
      return
    }
    if(!bed){
      const ear=pan(0,atmo),level=gain(0,ear),shell=filter('lowpass',220,.681,level)
      const rush=noise(filter('bandpass',118,.76,gain(.187,shell)))
      const jet=noise(filter('bandpass',652,1.24,gain(.051,shell)))
      const pitch=.974+.00051*c.gate
      const shaft=oscillator('sine',112.31*pitch,gain(.00594,shell),t)
      const alternator=oscillator('sine',397.63*pitch,gain(.00498,shell),t)
      const blade=oscillator('sine',617.83*pitch,gain(.00429,shell),t)
      const flutter=wobble(blade.frequency,.672,1.483,t)
      rush.start(t,.117+.023*c.gate);jet.start(t,2.91-.018*c.gate)
      bed={ear,level,shell,shaft,alternator,blade,pitch,sources:[rush,jet,shaft,alternator,blade,flutter]}
    }
    const a=apronPath(c,f)
    const p=transmission(a.source,f)
    const power=bed.pitch*(1+.072*a.centre+.0019*Math.sin(.873*f.t))
    nudge(bed.ear.pan,p.pan*(.22+.43*a.passage),.147,.0014)
    nudge(bed.level.gain,a.level,.172,.00033)
    nudge(bed.shell.frequency,a.hz,.112,1.8)
    nudge(bed.shaft.frequency,112.31*power,.83,.038)
    nudge(bed.alternator.frequency,397.63*power,.67,.092)
    nudge(bed.blade.frequency,617.83*power,.71,.094)
  }
}
// Heel compresses the black rib. In the last few centimetres the
// toe knocks the thin metal keeper, then pivots back onto pile.
export function treadPlate(f,t,amp,foot,{ring,rush,dry}){
  const d=joint(f.y),force=amp*(1-ease(d,.312,.528))
  if(force<=0)return
  const edge=1-ease(Math.abs(d-.33),.033,.17)
  const pitch=f.y<26?1:.916
  rush(t+.007,1253,344,1.49,.156*force,.004,.161,foot,dry,.341)
  ring(t+.009,167*pitch,136*pitch,.029*force,.398,foot,dry,.0031)
  if(edge>0){
    ring(t+.047,634*pitch,572*pitch,.0181*force*edge,.213,foot,dry,.002)
    rush(t+.045,2581,691,1.13,.089*force*edge,.002,.121,foot,dry,1.764)
  }
}
