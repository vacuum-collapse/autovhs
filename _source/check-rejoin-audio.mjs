import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {routeFoley} from './dist/incidents.js'

// Start the microphone after the route event. Compare ensuing contact
// times to the actual uninterrupted sequence at the stop in that room.
const params='panic=0&drift=1&zoom=1'
const approx=(a,b)=>Math.abs(a-b)<1e-8
let joins=0,contacts=0,holds=0,passing=0
function join(start,seed,tests,sequence='full'){
  const b=bench(start,seed,params+'&sequence='+sequence),a=b.audio,c=b.clock
  let f,last
  for(const [kind,gap,base=0] of tests){
    if(last?.kind!==kind){
      const size=b.routes.length
      do{
        f=b.step(false)
        assert.equal(f.id,b.room.id,kind+' not visited')
      }while(b.routes.length===size||b.routes.at(-1).kind!==kind)
      last=b.routes.at(-1)
    }
    const age=()=>last.background?f.t-last.t:f.aside?.age??(kind==='release'?f.screenTime:f.encounter-base)
    while(age()<gap)f=b.step(false)
    c.trace=[]
    // Join on this exact frame. Advancing the walk here can land on a
    // new heel strike, mixing a genuine step into the rejoined contacts.
    a.active(true)
    a.modulate(f,b.rooms)
    const elapsed=age()
    if(f.aside?.unseen===kind){
      assert(!f.action)
      passing++
    }
    const onset=c.currentTime+.012-elapsed
    const actual=c.trace.filter(d=>d.source.ended&&!d.source.buffer)
    const expected=[],bursts=[]
    function remaining(cue,age){
      const shift=elapsed-age
      routeFoley(cue.kind,0,null,{uni:(l,h)=>(l+h)/2,rush(at){if(at>=age)bursts.push(shift+at)},
        ring(at){if(at>=age)expected.push(shift+at)}},cue.variant??0)
    }
    // The gym's moving blind and the score can be in flight together.
    // Their starts are independent even when joined on the same tick.
    const bg=b.room.background
    if(!last.background&&bg?.t!=null&&f.t-bg.t<bg.span)remaining(bg,f.t-bg.t)
    remaining(last,elapsed)
    // The flywheels are slightly loose. Join after their variable
    // taps have ceased and verify the PA, release and contactors.
    assert.equal(actual.length,expected.length,kind+' contacts at '+elapsed)
    for(const [j,at] of expected.entries()){
      assert(approx(actual[j].t-onset,at),kind+' timing '+at)
      contacts++
    }
    assert(actual.every(q=>q.t>=c.currentTime),kind+' backfilled a missed contact')
    if(last.background){
      for(const at of bursts)assert.equal(c.trace.filter(q=>q.source.ended&&q.source.buffer&&approx(q.t-onset,at)).length,
        bursts.filter(t=>approx(at,t)).length,kind+' missing or duplicated noise at '+at)
    }
    joins++
    // A genuine pause freezes the tape and keeps scheduled contacts.
    a.active(false);a.active(true)
    c.trace=[]
    a.modulate(f,b.rooms)
    assert(!c.trace.some(d=>d.source.ended&&!d.source.buffer))
    a.active(false)
    holds++
  }
}
join('sorting',2592,[['dispatch',.41],['delivery',.43],['delivery',2.57],['delivery',3.65]])
join('sorting',2578,[['dispatch',2.5],['delivery',1.8]])
join('gates',2592,[['board',2.38],['release',1.4]])
join('extension',2592,[['extension',.83]])
join('bathroom',2592,[['drain',1.24],['mirror',.36]])
join('security',2592,[['surveillance',1.77]])
join('hotel',2592,[['inside',1.8]])
join('stairs',2592,[['booth',1.6]])
join('stairs',1,[['lift',1.9],['counterweight',.97,3.44]])
join('school',2592,[['gym',.11],['bleachers',.45,3.98]])
join('atrium',2592,[['atrium',1.77]])
join('ramp',2592,[['ramp',2.16]])
join('ramp',2,[['ramp',3.91]],'')
join('security',6,[['channelHunt',1.18]],'')
join('projection',6,[['badSplice',1.6]],'')
// Optional stops have their own clock. Restart the microphone after
// first contact and match the exact remaining notes of each device.
join('bowling',1,[['houseBall',1.31],['pinsetter',2.3],['lastFrame',1.78]],'')
join('glasshouse',2,[['irrigation',1.26],['moonFlower',1.71],['ventilator',2.63]],'')
join('pool',6,[['palmGlass',2.28]],'')
join('school',1,[['scoreFault',1.82]],'')
join('school',3,[['shortWhistle',1.18]],'&layout=original')
join('school',0,[['emptyNet',1.53]],'')
join('narrow',2,[['wetSteps',1.27]],'')
// The background has its own timestamp, even when the frame has a
// different encounter clock or no named action at all.
join('school',12,[['divider',1.49],['divider',4.72]],'')
join('atrium',4,[['lateShift',3.31],['lateShift',10.23]],'')
join('pool',10,[['washBack',1.28]],'')
join('bowling',0,[['laneOiler',3.56]],'')
join('columns',15,[['printout',.81]],'')
join('gates',0,[['distantStorm',3.7],['distantStorm',6.49]],'')
join('ferry',2592,[['dryWipers',.65],['cabinBells',1.7],['slipSaucer',2.04],['sisterShip',4.72]])
join('studio',2592,[['drumDraw',1.73],['weatherMap',.861],['rainRig',2.93],['tallyChain',1.3]])

// Arriving exactly on the contact tick can submit a fresh event
// before the listener has been set up. Never schedule it twice.
function offsets(mode){
  const b=bench('sorting',2592,params),a=b.audio,c=b.clock
  let f
  do{f=b.step(false)}while(!b.routes.length)
  c.trace=[]
  a.active(true)
  if(mode==='fresh')a.event('route',b.routes[0])
  a.modulate(mode==='quiet'?{...f,action:null}:f,b.rooms)
  const bursts=c.trace.filter(d=>d.source.ended&&!d.source.buffer)
  const reeds=bursts.filter(d=>approx(d.t,.012+.046))
  assert.equal(reeds.length,mode==='quiet'?0:1)
  c.trace=[]
  a.event('relay')
  const draws=c.trace.filter(d=>d.source.buffer).map(d=>d.offset)
  assert.equal(draws.length,2)
  return draws
}
offsets('fresh')
assert.deepEqual(offsets('late'),offsets('quiet'))
assert(passing>0,'a recording needs to start during an unattended event')
console.log({joins,contacts,holds,passing})
