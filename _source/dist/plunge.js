import {belowFloor} from './below.js'

const {sin,cos,exp,abs,PI}=Math
const clip=u=>Math.min(1,Math.max(0,u))
const ease=u=>clip(u)**2*(3-2*clip(u))
const fade=(u,a,b)=>ease((u-a)/(b-a))
const lerp=(a,b,u)=>a+(b-a)*u
function arc(t,keys){
  for(let i=1;i<keys.length;i++){
    const [a,x,v=0]=keys[i-1],[b,y,w=0]=keys[i]
    if(t>b)continue
    const u=clip((t-a)/(b-a))
    return lerp(x,y,ease(u))+(b-a)*u*(1-u)*((1-u)*v-u*w)
  }
  return keys.at(-1)[1]
}

// The upper corridor is straight, so signed path travel equals change in
// local Y. The lip positions are the same as the opening cut in below.js.
// Keep air travel independent of the ordinary gait and its speed smoothing.
export function plunge(room,mild,send,style){
  let seed=(room.seed^Math.imul(room.id+71,0x249cf1))>>>0
  function range(a,b){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return lerp(a,b,seed/4294967296)
  }
  const sign=range(0,1)<.5?-1:1,scale=mild?.29:1
  const inspect=range(1.71,2.52),alarm=inspect+range(.39,1)
  const retreat=range(1.94,2.42),charge=alarm+range(2.93,3.54)
  const runup=range(1.53,1.76),push=charge+runup
  const flight=.745,grab=push+flight,slip=grab+range(.56,1.05)
  const fall=.753,hit=slip+fall,deep=style==='answer'||room.id>=24&&range(0,1)<.14
  const stir=hit+(deep?range(8.7,10.4):style==='cut'?3.57:range(4.6,7.23))
  const rise=stir+1.65,stand=rise+3.45
  const landing=range(9.12,9.49),ground=-3.36+.127
  const cameraSide=range(.27,.53),restTilt=range(1.32,1.57),lastGaze=range(.21,.57)
  const grabZ=.186,slipZ=-.219,takeoffZ=1.56,g=9.81
  const coast=(10.118-6.264)/flight
  const up=(grabZ-takeoffZ+g*.5*flight**2+.281)/flight
  const down=(slipZ-ground-.5*g*fall**2)/fall
  const beats=[
    [-.72,'approach'],[.93,'scuff'],[alarm,'scramble'],[push,'push'],
    [grab,'grab'],[slip,'slip'],[slip+.08,'fall'],[hit,'impact'],
    [hit+.27,'bounce'],[stir,'stir'],[rise,'rise']
  ]
  let elapsed=0,edge,entryY,entryV,approach,nextCue=0,breath=hit+1.09
  let keys=false,feet=false,swing=0,recovered=false
  const runY=[
    [0,5.63],[.39,5.71],[1.29,6.17],[inspect+.15,6.059],
    [alarm+.06,5.89,-.27],[alarm+.6,5.31,-.82],
    [charge-.25,retreat],[charge,retreat+.028,.24],
    [push,6.264,coast],[grab,10.118,coast],
    [grab+.077,10.231],[grab+.31,10.073],[slip,9.984,-.51],
    [hit,landing,-.41],[hit+.338,landing-.07],[stir,landing-.07],
    [rise,landing-.163],[rise+.72,landing-.284],[stand,landing-.18,.35]
  ]
  // Angles relative to the line of travel. The eyes precede the feet.
  // Stop halfway through the turn to listen, then turn back to line up.
  const pan=[
    [-2,.021],[-.23,.046],[.68,.37],[1.46,-.23],[inspect+.18,-.087],
    [alarm,.019],[alarm+.2,.19],[alarm+1.09,2.819],[alarm+1.34,2.963],
    [alarm+1.56,2.86],[alarm+2.55,-.076],[charge,-.041],
    [push-.31,.019],[push+.06,-.071],[grab-.12,.023],
    [grab+.07,.235],[grab+.27,-.093],[slip,.132],
    [slip+.36,.88],[slip+.539,.714],[hit,.17],[hit+.08,.45],
    [hit+.22,.26],[hit+.45,lastGaze],[stir,lastGaze],
    [rise-.54,lastGaze+.13],[rise+.51,1.05],[rise+1.34,1.76],
    [rise+2.84,-.146],[stand,-.039]
  ]
  const tilt=[
    [-2.4,-.062],[-.47,-.412],[.19,-.321],[.96,-1.035],[1.49,-1.15],
    [inspect+.2,-.282],[alarm,-.315],[alarm+1.17,-.017],
    [alarm+1.82,-.091],[alarm+2.56,-.238],[charge,-.166],
    [push-.53,-.213],[push-.158,-.408],[push+.141,-.036],
    [grab-.077,-.741],[grab+.084,-.27],[grab+.26,.237],
    [slip,.486],[slip+.204,.996],[slip+.395,.827],
    [slip+.68,-.58],[hit+.021,-.684],[hit+.129,.342],
    [hit+.263,-.118],[hit+.391,.129],[hit+.63,.062],[stir,.062],
    [rise-.32,.188],[rise+.25,-.437],[rise+.71,.193],
    [rise+1.39,1.018],[rise+1.81,.94],[rise+2.66,-.3],[stand,-.19]
  ]
  const bank=[
    [-3,0],[.8,-.091],[inspect,.052],[alarm+.92,.163],[alarm+1.59,.015],
    [alarm+2.26,-.161],[charge,.026],[push-.16,-.122],[push+.115,.157],
    [grab-.133,.01],[grab+.065,-.313],[grab+.196,.066],
    [slip,.215],[slip+.31,.497],[slip+.536,1.414],[hit,1.917],
    [hit+.096,1.076],[hit+.271,1.607],[hit+.357,restTilt-.071],
    [hit+.475,restTilt],[stir,restTilt],[rise-.37,restTilt-.094],
    [rise+.47,.329],[rise+1.72,.059],[rise+2.53,-.148],[stand,-.02]
  ]
  const offset=[
    [-2.3,.019],[.24,.146],[1.038,.311],[inspect+.1,.162],[alarm+.63,.206],
    [alarm+1.85,-.093],[charge,-.258],[push,.009,.14],
    [grab,.155],[grab+.22,.089],[slip,.18],[hit,cameraSide,.361],
    [hit+.267,cameraSide+.076],[stir,cameraSide+.076],[rise+.56,.269],
    [rise+1.89,.107],[stand,.14]
  ]
  return function advance(y,dt,speed){
    if(recovered)return null
    if(elapsed===0){
      entryY=y;entryV=Math.max(.56,Math.min(3.83,speed))
      approach=(3.945-y)/(entryV*.46+1.63*.54)
      edge=approach+1.77
    }
    elapsed+=dt
    const t=elapsed-edge
    while(nextCue<beats.length&&t>=beats[nextCue][0]){
      const kind=beats[nextCue++][1]
      send('jump',{kind,sign})
      if(kind==='stir')send('motor',{duration:.731})
    }
    let Y=t<0?arc(elapsed,[[0,entryY,entryV],[approach,3.945,1.63],[edge,5.63]]):arc(t,runY)
    let X=arc(t,offset),yaw=arc(t,pan),pitch=arc(t,tilt),roll=arc(t,bank)
    let phase='approach',z=1.56,weight=fade(elapsed,0,.91)
    const a=t-push,b=t-grab,c=t-slip,d=t-hit,h=t-stir,q=t-rise
    const run=fade(t,charge,charge+.86)*(1-fade(b,-.12,.044))
    const grounded=a<0||t>=stand
    const underTime=Math.max(0,b+.239)
    if(t<push){
      phase=t<0?'approach':t<alarm?'edge':t<charge?'retreat':'charge'
      z=arc(t,[[-.78,1.561],[-.219,1.395],[.11,1.494],[1.2,1.148],
        [inspect+.34,1.505],[alarm+.45,1.404],[alarm+1.28,1.51],
        [charge,1.469],[push-.378,1.542],[push-.144,1.294],[push,takeoffZ,up]])
    }else if(t<grab){
      phase='flight'
      // The centre of mass follows a parabola. The last 28 cm are
      // the forward reach of the wrist as the feet come up short.
      z=takeoffZ+up*a-g*.5*a*a-.281*fade(b,-.143,0)+.111*sin(PI*a/flight)**2
    }else if(t<slip){
      phase='catch'
      z=arc(b,[[0,grabZ,-5.127],[.12,-.14],[.237,-.096],[.388,-.178],[slip-grab,slipZ,-down]])
    }else if(t<hit){
      phase='drop'
      z=slipZ-down*c-g*.5*c*c
    }else if(t<stand){
      phase=h<0?'floor':q<0?'stir':'rise'
      const bounce=d<.27?.5*g*d*(.27-d):d<.393?.5*g*(d-.27)*(.393-d):0
      z=ground+bounce+arc(h,[[0,0],[.43,.052],[.819,.029],[1.65,.116],
        [2.41,.627],[3.217,.728],[3.644,.627],[4.51,1.364],[5.1,1.412]])
    }else{
      const exit=fade(y,23.9,25.89)
      const steps=fade(y,16.55,17.26)*(1-fade(y,23.53,24.45))
      const recovery=fade(t,stand,stand+3.6),stagger=1-recovery
      const stutter=fade(y,11.02,11.69)*(1-fade(y,11.91,12.81))
      const pace=lerp(.35,1.13,recovery)+.207*sin(t*4.4)*stagger-.51*stutter-.37*steps
      Y=y+dt*lerp(pace,1.23,exit)
      phase=y<16.8?'stagger':y<24?'stairs':'exit'
      weight=1-exit
      X=.14+.193*sin((Y-landing+.18)*1.354)*(1-.64*steps)
      z=belowFloor(Y)+1.539-.254*stutter-.044*steps+.036*sin((Y-landing+.18)*5.31)*stagger
      // A glance back up the hole, then the footsteps and rail lead out.
      const backward=fade(y,10.22,11.7)*(1-fade(y,12.12,13.43))
      yaw=-.039+2.634*backward-.24*fade(y,13.1,14.01)*(1-fade(y,14.49,15.77))
      pitch=-.19+.898*backward+.385*fade(y,13.64,16.02)-.216*fade(y,21.6,23.9)
      roll=-.02+.092*stagger*sin((Y-landing+.18)*4.41)+.082*backward
      if(Y>25.9)recovered=true
    }
    const speedNow=abs(Y-y)/dt
    const gait=clip(speedNow/.83)*(1-fade(a,-.21,0)+fade(t,stand,stand+.53))
    const rung=fade(Y,16.51,17.1)*(1-fade(Y,23.91,24.27))
    const footLength=.664+.428*run-.318*rung
    if(grounded)swing+=PI*abs(Y-y)/footLength
    const sleep=fade(d,.51,1.64)*(1-fade(h,-.42,.459))
    const stress=.22+.269*fade(t,-1,0)+.433*fade(t,alarm,alarm+.694)-.544*sleep-.291*fade(q,4.91,14.4)
    const noise=1-sleep
    const grip=fade(b,0,.106)*(1-fade(c,0,.243))
    const tremor=(.004+.005*stress+.023*grip)*noise
    const stride=gait*scale
    z+=-(.024+.044*run+.017*rung)*cos(2*swing+.14)*stride+.007*cos(elapsed*3.12)*noise
    X+=(.047+.055*run)*sin(swing-.39)*stride+.013*sin(elapsed*1.52)*noise
    yaw+=scale*(.02*sin(swing)*gait+tremor*(sin(t*16.3)+cos(t*21.59)))
    pitch+=scale*((.013+.033*run)*sin(2*swing+.16)*gait+tremor*cos(t*16.2))
    roll+=(.021+.042*run)*cos(swing)*gait+tremor*sin(t*19.33)
    const wheeze=.21*sleep+fade(h,-2.14,.47)*(1-fade(h,8.05,15.92))
    if(t>=breath&&h<15){
      send('wheeze',{level:Math.min(1.13,.194+wheeze),side:sign})
      breath=t+(h< -4?Math.min(range(8,19),-h-1.11):range(1.73,2.77))
    }
    if(deep&&d>2.12&&!keys){send('incident',{kind:'droppedKeys',sign:-sign});keys=true}
    if(deep&&d>5.26&&!feet){send('incident',{kind:'shoeSprint',sign});feet=true}
    if(style==='interrupt'&&d>1.91&&!keys){
      send('route',{kind:'pipeKnock',x:room.entry-sign,y:10.1,z:-2.95,id:room.id,sign:-sign})
      keys=true
    }
    const tapeHit=fade(d,-.02,.04)*(1-fade(d,.122,.48))
    const strike=fade(b,-.054,.031)*(1-fade(b,.065,.247))
    const blackout=(mild?.28:.945)*tapeHit+sleep*(deep?.31:.64)
    const hush=.58*fade(t,-.77,.6)*(1-fade(t,alarm,alarm+.67))+.82*sleep
    const focus=.71*strike+.81*fade(c,.43,.75)*(1-fade(h,.371,1.551))
    const blink=(mild?.15:.744)*fade(t,alarm+.895,alarm+1.06)*(1-fade(t,alarm+1.25,alarm+1.5))
    const dropOut=(mild?.11:.97)*(tapeHit+.534*strike)
    if(mild){
      yaw*=.56
      pitch*=.71
    }
    return {phase,dy:Y-y,x:room.entry+sign*X,z,yaw:sign*yaw,pitch,roll:sign*roll*scale,
      weight,run,stress,grounded,underTime,sleep,wheeze,hush,dropOut,focus,blink,blackout}
  }
}

