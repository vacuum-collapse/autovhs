import {lotVoice} from './lot-call.js'

const tau=2*Math.PI
const unit=t=>Math.max(0,Math.min(1,t))
function ease(t,a,b){
  const u=unit((t-a)/(b-a))
  return u*u*(3-2*u)
}
const span=(t,a,b,d)=>ease(t,a-d,a+d)*(1-ease(t,b-d,b+d))
const beam=x=>Math.abs(x-6*Math.round(x/6))
const surveys=new WeakMap()
function structure(r){
  if(surveys.has(r))return surveys.get(r)
  const c=r.custom,p=r.profile||{}
  const density=p.density??.63,load=.53+.31*density+.16*(p.clutter??.51)
  const height=c.h??9.6,half=c.halfAisle??1.726
  // Sabine estimate over a length of aisle. Concrete and uninsulated
  // decking meet the air at top and bottom; fabric and cartons dominate
  // the exposed faces. The repeated open ends add no artificial wall.
  const floor=12*c.half*2
  const area=floor*(.029+.113)+4*c.half*(.22+.33*load)*3.54
  const rt=.161*floor*height/area
  const room={height,half,load,rt,metal:1-.63*load}
  surveys.set(r,room)
  return room
}
export function overflowMix(r,f){
  const c=r.custom,{height,half,rt,load}=structure(r)
  const lane=Math.abs(f.y-12*Math.round(f.y/12))
  const inside=span(f.y,c.south,c.north,1.63)
  const axial=inside*(1-ease(lane,half*.62,half+.81))
  const truss=1-ease(beam(f.x-c.cx),.082,.681)
  const roof=2.76+inside*(height-2.76-.392*truss)
  return {space:.27+inside*(.425-.131*load)+.081*axial,
    tail:.047+inside*(.113+.097*unit((rt-2.1)/3.1))+.047*axial,
    bright:.32+inside*(.614-.277*load),inside,axial,roof,rt}
}
export function overflowPanels(r,f,add){
  const c=r.custom,{half,metal}=structure(r)
  if(f.y<c.south||f.y>c.north||f.z>3.74)return
  const u=(f.x-c.cx)*c.sign,lane=12*Math.round(f.y/12)
  // A break in the stock at the two cross passages. In the rest
  // of a bay soft surfaces are a little deeper than the upright.
  if(lane>=c.firstAisle&&lane<=c.secondAisle&&Math.abs(f.y-lane)<4.03){
    const rib=beam(u)<.134
    for(const dir of [-1,1]){
      if(Math.abs(u)<half&&(lane===c.firstAisle?dir<0:dir>0))continue
      if(Math.abs(u-c.turn)<half&&(lane===24||(lane===c.firstAisle?dir>0:dir<0)))continue
      const residue=Math.imul(Math.floor(u/6)+dir*109,r.seed|1)>>>0
      const depth=rib?0:.19+.0037*(residue&127)
      add(f.x-3,lane+dir*(half+depth),6,0,rib?.83:.196+metal*.411)
    }
  }else if(Math.abs(u-c.turn)<half+.38){
    for(const dir of [-1,1])add(c.cx+c.sign*(c.turn+dir*(half+.11)),f.y-3,0,6,.391)
  }
}

// A few metres between cold-formed girders become a train of long
// arrivals along the open aisle. The closest two girders exchange
// weight continuously as the listener passes underneath. Farther
// returns lose their upper partials to the air and the stored stock.
export function makeAisle({A,init,gain,filter,pan,nudge,dry,master,short,targets}){
  let bank=null
  function enter(r){
    const {height,load}=structure(r)
    const send=gain(0),feed=filter('highpass',127,-3.01)
    dry.connect(send);send.connect(feed)
    const taps=[]
    for(const dir of [-1,1]){
      const ear=pan(0,master)
      ear.connect(gain(.42,short))
      for(const [bays,high,strength] of [[3,2730,.107],[10,1610,.061],[26,811,.032]]){
        const dull=filter('lowpass',high,-2.61,ear)
        const close=bays===3
        const rise=height-1.96
        const round=2*Math.hypot(6*bays,rise)
        const level=strength*(1.17-.31*load)*(dir===1?1:.91)
        for(let i=0;i<(close?2:1);i++){
          const volume=gain(close?0:level,dull)
          const line=init(A.createDelay(round/343+.096),volume)
          line.delayTime.value=(round+(dir>0?.19:.781))/343
          feed.connect(line)
          taps.push({line,volume,ear,bays,dir,level,i,close})
        }
      }
    }
    return {send,taps,off:Infinity,id:r.id}
  }
  function dispose(){
    dry.disconnect?.(bank.send)
    for(const ear of new Set(bank.taps.map(p=>p.ear)))ear.disconnect?.()
    bank=null
  }
  return function update(f,r,t,reset=false){
    if(bank&&(reset||t>=bank.off||r&&r.id!==bank.id))dispose()
    if(!r){
      if(bank&&bank.off===Infinity){
        bank.send.gain.setTargetAtTime(0,t,.107)
        bank.off=t+1.79
      }
      return
    }
    bank??=enter(r)
    const mix=overflowMix(r,f),c=r.custom
    nudge(bank.send.gain,mix.inside*(.31+.69*mix.axial),.172,.00031)
    const x=(f.x-c.cx)/6,cos=Math.cos(f.yaw)*Math.cos(f.roll||0)
    for(const p of bank.taps){
      nudge(p.ear.pan,p.dir*cos*.633,.081,.0014)
      if(!p.close)continue
      const q=x+p.dir*p.bays,cell=Math.floor(q)
      const upper=(cell&1)!==p.i
      const phase=ease(q-cell,0,1)
      const beam=cell+(upper?1:0)
      const delay=(2*Math.hypot(6*(beam-x),mix.roof-f.z-.21)+.126)/343
      if(beam!==p.beam){
        p.beam=beam
        targets.delete(p.line.delayTime)
        p.line.delayTime.cancelScheduledValues(t)
        p.line.delayTime.setValueAtTime(delay,t)
      }else nudge(p.line.delayTime,delay,.073,.00001)
      nudge(p.volume.gain,p.level*(upper?phase:1-phase),.057,.000041)
    }
  }
}

export function overflowCues(r){
  const c=r.custom,key=r.profile?.seed??r.seed,queue=[]
  const stop=type=>c.stops.find(q=>q.type===type)
  const source=(type,at,span,level,p,variant,extra={})=>{
    const cue={...p,...extra,kind:type,at,span,level,id:r.id,variant,mechanical:true,storage:true}
    queue.push(cue)
    return cue
  }
  const point=q=>({x:q.atX,y:q.atY,z:q.z})
  const first=stop('contents'),last=stop('clearance'),call=stop('lotNumber')
  const box=point(first),repeat=point(last)
  const d=c.sign
  // A little flex at the unsupported corner, then the weight catches
  // a divan rail. Reuse these exact sounds at the return aisle.
  for(const [name,at,span,level,salt] of [['rub',.83,1.28,.83,7313],['railSeat',2.15,1.14,1.19,13789]]){
    const original=source(name,at,span,level,box,key^salt)
    source(name,192+at,span,level*.83,repeat,key^salt,{original})
  }
  // Successive wheels and hangers respond farther down the aisle.
  // Time of flight is in addition to the delay in each mechanism.
  for(const [i,[distance,at]] of [[6,2.578],[12,2.982],[24,3.174],[42,3.65],[60,3.833],[84,4.32]].entries()){
    const x=box.x+d*distance,side=i%3===0?1:-1
    const p={x,y:c.firstAisle+side*(structure(r).half+.113),z:i%2===0?.266:1.425}
    const path=Math.hypot(x-first.x,p.y-first.y,p.z-1.53)
    source(i%2===0?'caster':'looseChain',at+path/343,.827,.86+.158*i,p,key^Math.imul(i+1,97317))
  }
  const pa=c.pa||{x:c.cx+d*(c.turn+60),y:c.firstAisle,z:structure(r).height-1.18}
  const dt=Math.hypot(pa.x-call.x,pa.y-call.y,pa.z-1.53)/343
  const start=96+.46+dt
  source('openMic',start,0,1.97,pa,key^306981)
  source('lotVoice',start+.326,2.266,3.407,pa,key^138179,{lot:c.lot??417})
  source('closeMic',start+2.661,0,1.84,pa,key^86171)
  return queue.sort((a,b)=>a.at-b.at)
}

export function overflowDrive(cue,n,rate,impulse,wave,rand){
  if(cue.kind==='lotVoice')return lotVoice(cue,n,rate,impulse,wave,rand)
  const rub=cue.kind==='rub',rail=cue.kind==='railSeat',caster=cue.kind==='caster'
  const modes=rub?[[121,4,.42],[217,5,.53],[381,7,.46],[764,6,.41],[1388,7,.38],[2521,9,.23]]:
    rail?[[104,9,.64],[187,12,.491],[317,11,.59],[655,12,.41],[1447,9,.26],[2772,7,.17]]:
    caster?[[121,4,.43],[241,6,.53],[473,9,.361],[807,5,.293],[1738,7,.241],[3273,11,.191]]:
    [[322,7,.27],[728,11,.23],[1393,17,.36],[2296,26,.36],[3194,29,.28],[4586,27,.29],[4723,34,.21]]
  const target=rub?.013:rail?.022:caster?.021:.0142
  const teeth=Array.from({length:13},()=>.48+.79*rand())
  const ecc=rand()*tau
  const clunks=rail?[[.002,.39],[.039,.247],[.156,.22],[.264,.43],[.28,.97],[.319,.41],[.43,.57],[.447,.172],[.601,.137],[.817,.117]]:
    rub?[[.078,.19],[.123,.43],[.176,.21],[.417,.36],[.637,.52],[.668,.31],[.721,.19],[1.107,.22],[1.201,.33]]:
    caster?[[.017,.43],[.061,.74],[.109,.21],[.278,.296],[.463,.761],[.484,.41],[.508,.317],[.592,.197],[.658,.128]]:
    [[.003,.391],[.021,.76],[.047,.62],[.101,.29],[.201,.24],[.218,.773],[.278,.541],[.317,.37],[.367,.218],[.488,.166],[.576,.113],[.641,.164]]
  if(!rub&&!rail){
    const speed=.728+.417*rand()
    for(const strike of clunks){
      strike[0]=strike[0]*speed*(.979+.039*rand())
      strike[1]*=.55+.89*rand()
    }
    clunks.sort((a,b)=>a[0]-b[0])
  }
  let deep=0,hold=0,last=0,damp=0,pressure=0,next=0,spin=0,edge=0,wheel=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,u=i/n
      const x=rand()-.5
      damp+=.061*(x-damp)
      deep+=.011*(x-deep)
      hold+=.0013*(x-hold)
      const rise=ease(u,0,.128)*(1-ease(u,.711,1))
      const weight=rise*(.381+.57*Math.sin(t*21.56+ecc)**2)
      const turn=4*u*(1-u)
      spin+=(3.7*turn+1.23)*tau/rate
      const grain=x-.67*last
      let hit=0
      if(next<clunks.length&&t>=clunks[next][0]){
        const v=clunks[next++][1]
        hit=v*(rub?.008:rail?.113:.154)
        pressure+=v*(rub?.033:.217)
      }
      if(caster&&spin*13/tau>=edge+1)hit+=teeth[++edge%13]*turn*.031
      impulse[i]=hit+pressure*(.137+.64*x)
      if(rub){
        // Pressure builds twice at the fold, then slips at the corner
        // just before the load moves. Fibres tear in small groups.
        const first=span(t,.105,.174,.084)
        const drift=span(t,.414,.706,.167)
        const slide=span(t,1.119,1.247,.097)
        const friction=(.77*first+.43*drift+.963*slide)*(.58+unit(.431+hold*53))
        impulse[i]+=friction*(.025*grain+.083*damp+.107*deep)
        wave[i]=friction*(.618*grain+.31*damp+.276*deep)
      }else if(caster){
        wheel+=tau*(547+349*turn+552*damp)/rate
        const d=weight*(1+.444*Math.cos(spin+ecc))
        impulse[i]+=d*(.023*x+.117*damp)
        const squeak=span(t,.174,.315,.093)
        wave[i]=d*(.061*squeak*Math.sin(wheel)+.341*grain+.57*damp)
      }else if(rail){
        const load=span(t,.071,.241,.052)+.473*span(t,.349,.415,.028)
        impulse[i]+=load*(.079*damp+.141*deep)
        wave[i]=pressure*(.238*grain+.43*damp)+load*(.023*grain+.122*damp)
      }else wave[i]=pressure*(1.71*grain+.53*damp)
      pressure*=rub?.991:rail?.9958:caster?.9932:.9841
      last=x
    }
  }
  return {emit,target,modes}
}

export function aisleHorn(kind,filter,output){
  if(!['lotVoice','openMic','closeMic'].includes(kind))return output
  const rim=filter('peaking',1641,1.31,output)
  rim.gain.value=4.21
  return filter('highpass',311,-2.16,filter('lowpass',3524,-2.42,rim))
}
export function lineRelay(d,t,bus,{ring,rush}){
  const first=d.kind==='openMic'
  rush(t,1926,1151,1.41,.147,.002,.131,0,bus,first?.61:.79)
  ring(t+.003,511,468,.033,.154,0,bus,.0031)
  rush(t+.037,846,311,1.19,.114,.002,.138,0,bus,first?.971:.127)
  if(first)rush(t+.023,2415,1591,.861,.056,.197,3.54,0,bus,3.194)
  return t+(first?2.667:.29)
}
