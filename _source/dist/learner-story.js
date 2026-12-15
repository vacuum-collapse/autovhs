import {tagPosition,paneHit} from './bath-tag.js'
// Timings start at the moment the feet stop. When the walk is interrupted
// the independent water clock carries the splash to the end of its ripples.
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const pulse=(t,a,b,d)=>ease((t-a)/d)*ease((b-t)/d)
export const bathTimes={poolLock:[3.74,.96,400],poolTap:[4.11,1.33,800],poolReturn:[6.05,.77,1200]}
export function bathCue(room,s,[x,y],out,q,active,t,mild){
  const c=room.custom,g=c.tunnel
  if(!q||q.t==null&&q.s-s>3.126){
    if(c.returns){
      const v=c.returns
      const d=(y-v.y)*v.ny
      const weight=.69*pulse(d,1.311,4.987,1.296)*ease((1.28-Math.abs(x-v.x))/.687)
      if(weight>.003)return {...out,type:'glimpse',atX:v.x,atY:v.y,Z:v.z-.056,
        sign:-v.ny,weight,kick:0,lean:.041*weight,lower:0,zoom:.225*weight}
    }
    for(const v of c.showcases){
      if(!v.live)continue
      if(v.i===1){
        const weight=.449*pulse(v.lead-y,1.427,4.941,1.279)*ease((1.352-Math.abs(x-v.x))/.63)
        if(weight>.003)return {...out,type:'glimpse',atX:v.x,atY:v.y,Z:v.z,
          sign:v.dir,weight,kick:0,lean:0,lower:0,zoom:.096*weight}
        continue
      }
      if(Math.abs(y-v.lead)>2.016)continue
      const d=(v.x-x)*v.dir
      const weight=.618*pulse(d,.561,4.274,1.461)*ease((2.02-Math.abs(y-v.lead))/.617)
      if(weight>.003)return {...out,type:'glimpse',atX:v.x,atY:v.y,Z:v.z,
        sign:v.dir,weight,kick:0,lean:0,lower:0,zoom:.129*weight}
    }
    const advance=g.heading===1?y-g.A:g.B-y
    // Find a glimpse through the preceding window, then keep looking
    // ahead on the descent. Limit the turn so the operator watches the lip.
    if(x>=g.l&&x<=g.r&&y>g.A-1.446&&y<g.B+.378){
      const windows=c.glass
      const w=windows.find(p=>p.slot===(g.heading===1?0:g.count-1))
      if(g.deep&&g.count>=6){
        const v=windows[g.heading>0?g.count-2:1],d=(v.y-y)*g.heading
        const weight=.784*pulse(d,.025,3.569,1.303)
        if(weight>.002)return {...out,type:'glimpse',atX:g.inner+.194*g.dir,atY:v.y,
          Z:v.z-.215,sign:-g.dir,weight,kick:0,lean:0,lower:0,zoom:.184*weight}
      }
      const weight=.71*pulse(advance,-1.421,g.pitch*.81,.984)
      if(weight>.002)return {...out,type:'glimpse',atX:g.edge-g.dir*1.711,atY:w.y+.18*g.heading,
        Z:g.gz+1.18,sign:-g.dir,weight,kick:0,lean:0,lower:0,zoom:.092*weight}
    }else if(c.notice&&c.wash&&Math.abs(x-c.A)<.639){
      const w=c.notice,weight=.63*pulse(y,w.y-3.777,w.y-.143,1.416)
      if(weight>.002)return {...out,type:'glimpse',atX:w.x,atY:w.y,Z:1.55,
        sign:Math.sign(w.x-x),weight,kick:0,lean:0,lower:0,zoom:.108*weight}
    }else if(Math.abs(x-g.back)<.622&&y>g.A&&y<g.B){
      const weight=.67*pulse(y,g.A,g.B,Math.min(3.41,(g.B-g.A)*.45))
      return {...out,type:'glimpse',atX:g.edge-g.dir*2.17,atY:y+2.86,Z:.44,
        sign:-g.dir,weight,kick:0,lean:0,lower:0,zoom:.112*weight}
    }
    return out
  }
  const {type,sign}=q
  const arriving=q.t==null,leaving=!active&&!arriving
  const d=q.s-s,a=arriving?-1:t-q.t
  const release=leaving?1-ease((-d/q.back-.17)/.83):1
  let {atX,atY}=q,Z=q.z,zoom=0,lean=0,lower=0,kick=0,weight=release
  if(type==='water'&&!q.submerged){
    if(arriving)weight=ease((4.7-d)/3.17)
    const delay=ease((a-1.31)/.93)
    atX+=sign*.569*delay;atY-=.408*delay
    zoom=1.178*pulse(a,.2,3.719,.81)
    kick=.047*pulse(a,.241,.655,.19)
    lower=.241*pulse(a,.18,3.493,.789)
    out.hush=.72*pulse(a,.18,3.47,.74)
  }else if(type==='poolReturn'||type==='water'){
    const repeat=type==='poolReturn'
    if(arriving)weight=ease((2.695-d)/2.116)
    const key=tagPosition(c,a,repeat)
    atX=key.x;atY=key.y;Z=key.z
    // Find the pane before the tag enters it. Step back on contact,
    // then get close enough to make out the lettering on the plate.
    if(a<.88)Z+=(g.gz+1.03-Z)*(1-ease(a/.88))
    // Keep a little pressure on the rocker through the recoil. A
    // complete release costs a second lens move and loses the number.
    out.subject='bathNumber'
    zoom=.28*pulse(a,.32,5.76,.81)+.227*pulse(a,.51,2.62,.76)+1.59*pulse(a,2.78,5.63,.93)
    lean=.134*pulse(a,.1,2.87,.67)-.093*pulse(a,2.62,3.32,.26)+.223*pulse(a,3.14,5.79,.72)
    lower=(repeat?.082:.273)*pulse(a,.03,2.51,.91)+.106*pulse(a,3.16,5.52,.68)
    out.hush=.84*pulse(a,.22,5.36,.71)
    kick=-.076*pulse(a,paneHit,paneHit+.33,.155)
  }else if(type==='poolLock'){
    if(arriving)weight=ease((2.878-d)/2.346)
    const h=c.doorBank,u=ease((a-.937)/1.578)
    atY=h.y+(.602*u-.447)*h.step*(h.count-1)*h.dir
    Z+=.266-.189*ease((a-.921)/.917)
    zoom=.263*pulse(a,.24,3.314,.813)
    lean=-.102*pulse(a,.731,2.4,.51)
    out.hush=.46*pulse(a,.308,3.291,.419)
  }else{
    if(arriving)weight=ease((2.051-d)/1.827)
    const track=pulse(a,.649,3.74,.74)
    Z+=.041-.546*track
    lower=.142*pulse(a,.123,3.933,.93)
    zoom=.582*pulse(a,.529,3.334,.594)
    lean=.105*pulse(a,.414,3.942,.714)
  }
  return {...out,type,atX,atY,Z,sign,weight,kick:release*kick,lean:release*lean,
    lower:release*lower,zoom:release*zoom*(mild?.57:1)}
}
