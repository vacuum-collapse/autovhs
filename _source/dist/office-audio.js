import {random} from './plan.js'

// The screen clock is measured along the path. Only the screen's changes
// trigger anything. Stopping in front of it cannot repeat a registration
// or keep a short piece of recorded speech playing indefinitely.
const span=3.54
export function makeOfficeSound({prepareClip,route,stop,playing}){
  let state
  return (room,f,t,resume)=>{
    const p=room?.mesh?.recording
    if(!p||p.kind!=='terminal'&&p.kind!=='lesson'){
      state=null
      return
    }
    const a=f.progress-p.at
    if(!Number.isFinite(a+p.x+p.y+p.z))return
    const lesson=p.kind==='lesson'
    if(state?.id!==room.id){
      const variant=(room.profile?.seed??room.seed)^0x4a81ce69
      // Face normal is the screen's local -Y. The voice comes from
      // the vertical grille, the brake from the shelf underneath it.
      const [u,v]=p.normal??[0,0]
      const point=(right,forward,rise)=>({
        x:p.x-v*right+u*forward,y:p.y+u*right+v*forward,z:p.z+rise,
        id:room.id,mechanical:true,office:true,variant})
      state={id:room.id,last:a-.063,
        front:lesson?point(.248,-.0018,.042):point(.068,.157,-.312),
        drive:lesson?point(-.058,-.109,-.597):point(.065,-.109,-.27)}
    }
    const s=state
    if(resume){
      s.last=a
      s.sent=false
    }
    const cross=mark=>s.last<mark&&a>=mark&&a-mark<.31
    const cue=(kind,level,at=s.front)=>route({...at,kind,level},t+.006)
    if(lesson){
      if(a<4){
        if(cross(0)){
          cue('tapeCatch',.63,s.drive)
          cue('syncWipe',.63)
        }
        if(a>=.24){
          // A bookmark can enter a shot already being played. The
          // measured screen offset seeds its age only on that first
          // frame. Thereafter the pitch follows real time, not stride.
          s.start??=f.t-Math.max(0,a-.24)/1.16
          const offset=Math.max(0,f.t-s.start+.006)
          if(!s.sent&&s.voice?.clip&&offset<span-.042){
            route({...s.voice,offset},t+.006)
            s.sent=true
          }
        }
        if(!s.sent&&a>=-4.1&&a<3.96){
          s.voice??={...s.front,kind:'training',level:.829,span,
            tick:trainingTake(s.front.variant)}
          if(!s.voice.clip)prepareClip(s.voice,.91)
        }
      }else{
        if(s.last<4){
          for(const q of playing)if(q.kind==='training'&&q.id===room.id)stop(q,t+.005,.022)
          if(cross(4))cue('headSlip',.48)
        }
        s.voice=null
      }
    }else{
      if(cross(-.316))cue('diskSeek',.511,s.drive)
      if(cross(0))cue('registerKey',.493)
    }
    s.last=Math.max(a,s.last)
  }
}

export function officeFoley(d,t,dest,{ring,rush}){
  const k=.935+.007*(d.variant&15)
  let offset=((d.variant>>>12)&255)/80
  const touch=(at,hz,to,level,span,rise=.002)=>{
    offset=(offset+.1231)%4
    rush(t+at,hz*k,to*k,1.04,level,rise,span,0,dest,offset)
  }
  const tone=(at,hz,to,level,span,rise=.002)=>
    ring(t+at,hz*k,to*k,level,span,0,dest,rise)
  if(d.kind==='diskSeek'){
    // A short seek over several tracks and a much smaller correction.
    const n=3+((d.variant>>>4)&1)
    for(let i=0;i<n;i++){
      const u=.0032+.0163*i+.0017*i*i
      touch(u,1613,767,.063/(1+.38*i),.063,.0012)
      tone(u,434,348,.018/(1+.52*i),.078)
    }
    touch(.118,1971,620,.043,.074)
    tone(.118,603,489,.009,.093)
  }else if(d.kind==='registerKey'){
    // Two separated strikes against the plastic key guide.
    touch(.001,2713,859,.124,.129)
    tone(.002,857,681,.024,.113)
    tone(.004,237,182,.028,.186)
    touch(.053,1813,1128,.071,.091)
    tone(.055,1191,989,.012,.097)
  }else if(d.kind==='tapeCatch'){
    touch(0,387,185,.14,.204,.004)
    tone(.006,166,128,.033,.229,.004)
    touch(.029,1721,971,.083,.093)
  }else if(d.kind==='syncWipe'){
    touch(.053,3094,1441,.069,.319,.047)
    touch(.129,971,439,.053,.138)
    tone(.117,483,491,.008,.214,.035)
  }else if(d.kind==='headSlip'){
    touch(.002,2687,1807,.081,.234,.021)
    touch(.032,762,299,.078,.147,.024)
    tone(.047,262,193,.017,.181,.031)
    touch(.121,3794,1821,.036,.116)
  }
  return t+.46
}

// Short, deliberately indistinct instructional cadence from a single
// little TV speaker. There are no text, samples or recognizable words.
// The first two mouth resonances drift between closures and vowels.
// Their excitation is mostly breath noise with a weak irregular pulse.
export function trainingTake(seed,rate=24000){
  const rand=random(seed^0x136baf24)
  const out=new Float32Array(Math.ceil(rate*span))
  // Transition times, formant centres, breath, pressure and pitch.
  // Leave the stops ragged. Several syllables glide together on one
  // exhalation, and a damaged section is missing most of its vowels.
  const shapes=[
    [0,448,1625,0,0,.91],[.071,361,1974,.31,.16,.941],[.186,309,1348,.09,.38,.976],
    [.231,348,1490,.069,.17,.934],[.317,487,938,.047,.617,.987],[.419,583,1118,.051,.77,1.076],
    [.571,416,1791,.037,.531,1.125],[.655,328,1833,.031,.346,1.023],[.709,411,1911,.58,.084,.962],
    [.812,483,2069,.079,.676,.957],[.926,479,1831,.031,.421,.926],[.994,348,1533,.054,.14,.903],
    [1.052,276,1602,.013,.047,.861],[1.113,316,1358,.03,.021,.841],
    [1.332,357,1640,.21,.019,1.011],[1.41,512,1642,.274,.14,1.032],
    [1.486,633,1522,.106,.573,1.057],[1.555,407,1431,.072,.428,1.029],
    [1.623,393,1829,.018,.146,1.008],[1.668,481,1805,.03,.223,1.043],
    [1.774,652,1382,.037,.791,1.074],[1.94,561,1129,.049,.427,.923],
    [1.989,331,1082,.12,.19,.908],[2.013,366,1694,.32,.034,.836],
    [2.089,418,1572,.14,.08,.865],[2.203,421,1580,.026,.057,.917],
    [2.339,481,1807,.081,.42,1.061],[2.456,381,1593,.041,.217,1.013],
    [2.503,379,1267,.063,.234,.985],[2.549,521,1032,.046,.73,1.019],
    [2.664,444,875,.073,.742,1.079],[2.783,336,1152,.032,.563,1.061],
    [2.917,498,1782,.054,.491,.921],[2.996,361,1923,.034,.211,.877],
    [3.05,314,1621,.17,.077,.889],[3.109,369,1410,.051,.319,.843],
    [3.197,451,1811,.019,.283,.842],[3.267,374,1829,.146,.069,.821],
    [3.328,391,1613,.024,0,.826],[span,480,1380,0,0,.839]]
  const pitch=101+59*rand(),size=.955+rand()*.138
  const keys=shapes.map(([at,f,g,h,v,hz])=>({
    at:at===0||at===span?at:at+(rand()-.5)*.021,
    f:f*size*(.881+.237*rand()),g:g*size*(.906+.198*rand()),
    h,v:v*(.721+.482*rand()),hz:hz*pitch*(.963+.068*rand())}))
  const tau=Math.PI*2
  const r1=Math.exp(-Math.PI*139/rate),r2=Math.exp(-Math.PI*191/rate)
  const holes=[.734+.19*rand(),1.968+.13*rand(),2.64+.24*rand()]
  const step=32
  let i=0,index=1,last=0,phase=rand(),period=1
  let l=0,ll=0,h=0,hh=0,dc=0,lp=0,lp2=0,mask=0,tilt=0
  const draw=end=>{
    while(i<end){
      const time=i/rate
      while(index<keys.length-1&&time>=keys[index].at)index++
      const x=keys[index-1],y=keys[index]
      const k=(time-x.at)/(y.at-x.at),u=k*k*(3-2*k)
      const w1=tau/rate*(x.f+u*(y.f-x.f)),w2=tau/rate*(x.g+u*(y.g-x.g))
      const A=2*r1*Math.cos(w1),B=(1-r1)*Math.sin(w1)
      const C=2*r2*Math.cos(w2),D=(1-r2)*Math.sin(w2)
      const air=x.h+u*(y.h-x.h),v=x.v+u*(y.v-x.v)
      const drift=1+.016*Math.sin(16.26*time)+.011*Math.sin(47.33*time)
      const inc=(x.hz+u*(y.hz-x.hz))*drift/rate
      const gate=Math.max(0,Math.min(1,time/.061,(span-time)/.193))
      let loss=1
      for(const hole of holes)loss-=.81*Math.max(0,1-Math.abs(time-hole)/.049)
      const n=Math.min(end,i+step)
      for(;i<n;i++){
        phase+=inc*period
        if(phase>=1){phase-=1;period=.981+.038*rand()}
        const noise=rand()-.5
        const breath=phase<.674?phase*phase*(.674-phase):0
        const drive=(breath-last)*107+noise*1.169
        last=breath
        const one=A*l-r1*r1*ll+B*drive
        const two=C*h-r2*r2*hh+D*drive
        ll=l;l=one;hh=h;h=two
        tilt+=.327*(noise-tilt)
        const bright=noise-tilt
        const voice=(l+.81*h)*v+.111*air*bright
        const input=(voice*loss+.041*bright+.013*noise)
        dc+=.087*(input-dc)
        lp+=.49*(input-dc-lp)
        lp2+=.454*(lp-lp2)
        mask+=.011*(gate-mask)
        out[i]=.119*mask*Math.tanh(6.7*lp2)
      }
    }
  }
  return function tick(budget=Infinity){
    const limit=budget===Infinity?Infinity:performance.now()+budget
    do{
      draw(Math.min(i+768,out.length))
      if(i===out.length)return out
    }while(limit===Infinity||performance.now()<limit)
    return null
  }
}
