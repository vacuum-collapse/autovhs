// The steel hull transmits a screw beat. Outside the accommodation
// most of the high end comes from water passing below the rail. Use
// independent loops for the two ears, and only run them on this ship.
const ramp=(x,a,b)=>(x=Math.max(0,Math.min(1,(x-a)/(b-a))),x*x*(3-2*x))
export function vesselSound({gain,noise,oscillator,wobble,filter,pan,nudge,smooth,atmo}){
  let drive
  return (f,t,room)=>{
    if(!room){
      if(drive){
        smooth(drive.master.gain,0,.148)
        for(const node of drive.sources)node.stop(t+1.12)
        drive=null
      }
      return
    }
    if(!drive){
      const master=gain(0,atmo),sources=[]
      const level=gain(.783,master),tone=filter('lowpass',474,.55,level)
      for(const [hz,amp] of [[37,.057],[55.49,.045],[74,.062],[111.04,.019],[165.98,.0067],[222,.0068]]){
        const g=gain(amp*.789,tone)
        sources.push(oscillator('sine',hz,g),wobble(g.gain,hz<90?2.311:9.25,amp*.183))
      }
      const ear=pan(0,master),wind=gain(0,ear),luff=filter('lowpass',1849,.619,wind)
      for(const [hz,v,p,off] of [[107,.41,0,.61],[251,.231,.26,2.01],[614,.206,-.361,1.369],[1670,.118,.63,3.519],[2943,.097,-.624,.006]]){
        const n=noise(filter('bandpass',hz,1.09,gain(v,pan(p,luff))))
        n.start(t,off);sources.push(n)
      }
      const grille=noise(filter('bandpass',128,.73,gain(.142,tone)))
      grille.start(t,.94);sources.push(grille)
      drive={master,sources,level,tone,wind,luff,ear}
    }
    const a=drive,y=f.y,age=f.t-(room.custom.show.start??f.t)
    const deck=ramp(y,45.45,50.43)*(1-ramp(y,64.77,67.63))
    const plates=1-ramp(y,18.42,22.94)+ramp(y,66.19,69.47)*.62
    const gust=.741+.161*Math.sin(.792*age)+.134*Math.sin(1.71*age)
    nudge(a.master.gain,ramp(f.progress,0,3.62)*(1-ramp(room.length-f.progress,4,0)),.315,.001)
    nudge(a.level.gain,.371+.72*plates+.19*deck,.191,.00047)
    nudge(a.tone.frequency,178+432*plates+82*deck,.29,2.1)
    nudge(a.wind.gain,(.038+1.44*deck)*gust,.149,.00053)
    nudge(a.luff.frequency,328+deck*(2839+1331*gust),.186,2.1)
    nudge(a.ear.pan,Math.cos(f.yaw)*room.custom.sign*.428,.178,.002)
  }
}
export function locationMix(f){
  const y=f.y
  if(f.kind==='ferry'){
    const deck=ramp(y,47,50)*(1-ramp(y,65,68)),hold=1-ramp(y,20,22)
    const dining=ramp(y,31.42,33.2)*(1-ramp(y,47,49))
    return {space:.16+.54*hold+.21*dining-.117*deck,tail:.047+.106*hold+.037*dining-.039*deck,
      bright:.666+.21*hold-.197*deck}
  }
  if(f.kind==='studio'){
    const set=ramp(y,26,31)*(1-ramp(y,35.23,39))
    return {space:.723-.531*set,tail:.179-.13*set,bright:.61-.34*set}
  }
}

// Synthesised contacts are timed against the same age as the assembly
// in the vertex shader. Late joins replay only the remaining contacts.
export function locationFoley(kind,ping,hiss,metal,variant){
  switch(kind){
    case 'drumDraw':
      // Inverse of the angular velocity envelope in drawVS. The pawl
      // clicks at each tooth and each flywheel has its own stop.
      for(let j=0;j<3;j++){
        const a=.24+.174*j,b=3.63+1.31*j,p=(j-1)*.211
        const start=(variant%10+3*j)%10
        const goal=Math.floor(variant/10**(3-j))%10
        const teeth=10+(goal+10-start)%10
        ping(a,44,139,.052,b-a,p,.757)
        hiss(a,328,116,.38,b-a,p,.61,.739)
        for(let i=1;i<teeth;i++){
          const x=.795*i/teeth
          const t=x<.09?Math.sqrt(x*.36):x<.68?x+.09:1-Math.sqrt((.795-x)*.46)
          hiss(a+t*(b-a),1247+151*j,783,.182,.094,p,.003,1.32)
        }
        metal(b,.761,p)
        ping(b+.021,137,91,.136,.274,p)
        hiss(b+.122,1647,761,.26,.061,p)
      }
      // A faded three-note ident comes out of the lit box. There
      // isn't an audience to answer it.
      for(const [a,f] of [[6.44,329.63],[6.682,415.31],[7.072,493.88]]){
        ping(a,f-.82,f,.041,1.49,.136,.037)
        ping(a,2*f,2*f-1,.019,.88,.173,.027)
      }
      metal(8.457,.267,.154)
      break
    case 'weatherMap':
      for(let i=0;i<3;i++){
        const a=.868+i*1.583,p=.141*(i-1)
        hiss(a,769,254,.314,.599,p,.133)
        ping(a+.016,91,129,.047,.515,p,.113)
        hiss(a+.621,1363,1284,.449,.083,p)
        metal(a+.669,.416,p)
        hiss(a+.858,1729,1463,.156,.13,p)
      }
      break
    case 'rainRig':{
      const end=variant||27.2
      metal(.021,.48,-.131)
      ping(.179,109,66,.077,1.874,0,.076)
      hiss(.133,493,1641,.338,1.963,.06,.231)
      for(let i=0;i*1.181<end;i++){
        const a=.654+i*1.181,d=Math.min(3.127,end+1.47-a)
        const p=Math.sin(i*7.61)*.27
        hiss(a,1627+97*p,3114,.227,d,p,Math.min(.713,d*.28),.612)
        hiss(a+.131,429,216,.208,d,-p,.447,.847)
        hiss(a+.69,4318,2048,.196,.86,-p,.161,1.71)
      }
      hiss(end,246,141,.441,.31,-.17)
      hiss(end+.932,2674,1013,.212,.686,.163)
      for(const a of [1.764,2.069,2.841])hiss(end+a,2689,371,.284,.094,0,.002,2.934)
      break
    }
    case 'tallyChain':
      for(const a of [.204,.491,5.966,6.311,8.793]){
        hiss(a,1861,546,.226,.069,-.11)
        ping(a+.016,631,659,.018,.13,.09)
        hiss(a+.032,376,172,.183,.16,-.16)
      }
      ping(.227,86,103,.043,5.69,.06,.724)
      hiss(.266,811,912,.12,5.78,.09,.43,.681)
      ping(6.182,217,62,.041,1.426,-.21,.063)
      break
    case 'dryWipers':
      metal(.158,.33,.15)
      for(const a of [.374,3.044]){
        ping(a,82,63,.036,1.356,0,.117)
        for(const [b,hz,f] of [[.036,451,1123],[.674,892,244]]){
          const u=a+b
          hiss(u,1568,688,.187,.589,0,.038,1.33)
          ping(u+.137,hz,f,.021,.362,-.06,.071)
          for(let i=0;i<5;i++)hiss(u+.091*i,951-i*69,359,.091,.069,.061,.01,2)
          metal(u+.53,.218,.088)
        }
      }
      metal(4.563,.373,0)
      break
    case 'cabinBells':
      for(let j=0;j<5;j++){
        const a=.456+j*.604
        hiss(a,2931,1127,.167,.093,.13)
        ping(a,776,773,.041,.533,.12)
        ping(a+.007,1621,1620,.019,.347,.08)
      }
      for(const a of [4.227,4.483,6.803]){
        hiss(a,174,113,.552,.31,-.17)
        ping(a+.021,123,117,.083,.194,-.21)
      }
      break
    case 'slipSaucer':
      hiss(.326,1129,411,.176,1.487,0,.28)
      hiss(2.237,1664,589,.14,2.36,0,.42)
      for(const [a,vol] of [[.57,.82],[1.658,.7],[2.43,.68],[4.219,.54],[4.659,1],[4.77,.426],[5.344,.51]]){
        hiss(a,3129,1821,.132*vol,.069,.11)
        ping(a,2039,2038,.073*vol,.461,0)
        ping(a+.001,3227,3224,.042*vol,.274,-.09)
      }
      break
    case 'sisterShip':
      for(let i=0;i<6;i++){
        const a=2.56+i*3.097
        hiss(a,179,93,.518,4.912,.071,1.25)
        hiss(a+.76,773,486,.281,3.818,-.06,1.06)
        ping(a,69-i*.21,63,.083,4.63,.023,1.231)
      }
      for(const [a,vol] of [[9.86,1],[15.2,.53]]){
        const f=a<12?146.6:143.41
        ping(a,f-7,f,.093*vol,2.23,-.032,.135)
        ping(a,f*1.206-2,f*1.203,.082*vol,2.316,.088,.149)
        ping(a+.13,f*2,2*f-3,.026*vol,2.871,0,.136)
        hiss(a+.161,448,182,.127,2.19,0,.23)
      }
      break
    case 'fogSignal':
      for(const [a,v] of [[.6,1],[4.693,.53],[7.83,.24]]){
        ping(a,98,102,.103*v,3.68,-.46,.44)
        ping(a+.07,154,153,.097*v,3.48,.06,.491)
        ping(a+.13,204,205,.033*v,4.73,.251,.51)
        hiss(a,211,113,.45*v,3.84,.12,.43)
      }
      break
    default:return false
  }
  return true
}
