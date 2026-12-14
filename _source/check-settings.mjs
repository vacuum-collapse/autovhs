/* node check-settings.mjs
 * Exercise link fidelity and profile independence first. Then run the
 * production dialog handlers against small DOM doubles. No WebGL needed.
 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {classicProfile,materialNames,profileKeys,readControls,roomProfile,dress} from './dist/profile.js'
import {opening,entrances} from './dist/opening.js'
import {pickerValue,tapeEntrance} from './dist/picker.js'
import {classicRooms,plan,random} from './dist/plan.js'
import {itinerary} from './dist/itinerary.js'
import {installSettings,tapeSearch} from './dist/settings.js'

const parse=s=>readControls(new URLSearchParams(s))
assert.deepEqual(parse('clean&wide'),{})
assert.deepEqual(parse('age=0&cleanliness=1&wear=0&clutter=&lighting=bad&material=unlisted'),
  {age:0,cleanliness:1,wear:0})
assert.deepEqual(parse('clean&cleanliness=0&complexity=-4&disorder=9&ornament=.413&bounce=1'),
  {cleanliness:0,complexity:0,disorder:1,ornament:.413,bounce:1})
assert.deepEqual(parse('classic'),classicProfile)
assert.deepEqual(opening(new URLSearchParams('classic'),{}),opening(new URLSearchParams('start=columns&seed=1'),{}))

const r=random(0xe4c553d1)
let low=0,high=0
for(let i=0;i<4096;i++){
  const classic=i%4===0
  const name=classic?classicRooms[i%classicRooms.length]:entrances[i%entrances.length]
  const seed=Math.floor(r()*2**32)
  const controls=classic?{classic:true}:{}
  const finish=materialNames[Math.floor(r()*materialNames.length)]
  if(finish!=='auto')controls.material=finish
  for(const key of profileKeys){
    const t=r()
    if(t>.3)controls[key]=t>.9?0:t>.8?1:r()
  }
  const opts={name,seed,controls,clean:i%2===0,wide:i%3===0,msaa:i%5===0,approach:i%7===0,
    paused:i%9===0,score:i%11!==0,at:i%601}
  const link=tapeSearch(opts),q=new URLSearchParams(link)
  const loaded=opening(q,{})
  assert.equal(loaded.name,name)
  assert.equal(loaded.seed,seed)
  assert.ok(!loaded.shuffle)
  assert.deepEqual(readControls(q),controls)
  for(const key of ['clean','wide','approach','paused'])assert.equal(q.has(key),opts[key])
  assert.equal(q.get('aa')==='msaa',opts.msaa)
  assert.equal(q.get('score')!=='0',opts.score)
  assert.equal(+q.get('at'),opts.at)
  const base=roomProfile(seed,i,'offices')
  if(base.cleanliness<.05)low++
  if(base.cleanliness>.95)high++
  const p=roomProfile(seed,i,'offices',{},controls)
  assert.deepEqual(roomProfile(seed,i,'offices',{},readControls(q)),p)
  for(const k of profileKeys){
    assert.ok(p[k]>=0&&p[k]<=1,k)
    if(controls[k]!==undefined)assert.equal(p[k],controls[k])
  }
  // Cleanliness must not reroll the floor plan, lighting or object stream.
  assert.deepEqual(roomProfile(seed,i,'offices',{},{cleanliness:1}),{...base,cleanliness:1})
  const room={id:i+1,profile:p,props:[{x:2.55,y:3.74}]}
  dress(room)
  const {age,fullness}=room.props[0].variant
  for(const [a,b] of [[age,p.age],[fullness,p.clutter]]){
    assert(a>=0&&a<=1)
    if(b===0||b===1)assert.equal(a,b)
  }
}
assert.ok(low>160&&high>160,'missing clean or neglected rooms')
console.log('Round trips',4096,'pristine',high,'neglected',low)

let classicCount=0
for(const start of classicRooms){
  const q=new URLSearchParams('classic&start='+start)
  const {first,seed,choose}=opening(q,{}),controls=readControls(q),route=itinerary(seed,first,choose,controls)
  let prev
  for(let id=first-1;id<first+20;id++){
    const room=plan({id,seed,choose:route(id),part:route.part(id),controls,
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0})
    if(id===first)assert.equal(room.kind,start)
    assert.ok(classicRooms.includes(room.kind))
    assert.equal(room.profile.material,'yellow')
    assert.equal(room.profile.cleanliness,1)
    assert.ok(!room.props.length&&!room.cable&&!room.inversion)
    assert.ok(!room.lights.some(l=>l.type==='hole'))
    assert.ok(room.length>0&&Number.isFinite(room.exit))
    prev=room
    classicCount++
  }
}
console.log('Classic rooms',classicCount)

const html=readFileSync('dist/index.html','utf8')
function setup(search,offline=false,aim){
  const nodes=new Map(),events={},scroll={}
  let paused=false,updates=0,copied='',time=17.342
  function node(tagName){
    const classes=new Set()
    return {tagName,
      classList:{
        contains:k=>classes.has(k),add:k=>classes.add(k),
        toggle:(k,s)=>s?classes.add(k):classes.delete(k)
      },
      children:[],append(...items){this.children.push(...items);for(const n of items)n.parent=this},
      set id(id){assert.ok(!nodes.has(id),id);this.key=id;nodes.set(id,this)},
      get id(){return this.key},
      set value(v){this.val=String(v)},get value(){return this.val??''},
      style:{setProperty(){}},setAttribute(k,v){this[k]=String(v)},
      focus(){this.focused=true},blur(){this.focused=false},select(){this.selected=true},
      setCustomValidity(msg){this.invalid=msg},reportValidity:()=>![...nodes.values()].some(n=>n.invalid),
      querySelector:()=>scroll,
      showModal(){this.open=true},close(){this.open=false;this.onclose()}
    }
  }
  for(const [,tag,id] of html.matchAll(/<([a-z0-9]+)\b[^>]*\sid="([^"]+)"/g))node(tag).id=id
  const body=node('body')
  body.classList.add('ready')
  const get=id=>{assert.ok(nodes.has(id),'missing #'+id);return nodes.get(id)}
  const document={body,getElementById:get,createElement:node}
  const location={search,origin:'https://example.test',pathname:'/walk/',protocol:offline?'file:':'https:'}
  Object.assign(globalThis,{document,location,addEventListener:(k,fn)=>{events[k]=fn}})
  const clipboard={writeText:async url=>{copied=url}}
  Object.defineProperty(globalThis,'navigator',{value:{clipboard},configurable:true})
  const q=new URLSearchParams(search)
  const {seed,name}=opening(q,{})
  installSettings({seed,name,shuffle:false,controls:readControls(q),paused:()=>paused,aim,
    pause:()=>{paused=!paused},refresh:()=>updates++,show:()=>{},time:()=>time})
  return {get,events,location,body,clipboard,paused:()=>paused,setPaused:v=>{paused=v},
    updates:()=>updates,copied:()=>copied,setTime:t=>{time=t}}
}
const look=setup('?seed=12&start=classrooms&pan=-45&tilt=bad',true,()=>[Math.PI/2,-Math.PI/36])
look.setPaused(true)
look.events.keydown({code:'KeyS'})
assert.ok(look.get('cue-aim').textContent.includes('45° left'))
look.get('cue-now').onclick()
await look.get('copy-tape').onclick()
assert.equal(look.copied(),'?start=classrooms&seed=12&at=17.342&paused=1&pan=90&tilt=-5')
assert.ok(look.get('cue-aim').textContent.includes('5° down'))
look.get('cue-aim').onclick()
await look.get('copy-tape').onclick()
assert.equal(look.copied(),'?start=classrooms&seed=12&at=17.342&paused=1')
look.get('seed-number').onpaste({clipboardData:{getData:()=>'?start=school&seed=14&pan=20.333&tilt=1&at=3&paused'},preventDefault(){}})
await look.get('copy-tape').onclick()
assert.equal(look.copied(),'?start=school&seed=14&at=3&paused=1&pan=20.333&tilt=1')
look.get('cue-seconds').oninput()
assert.ok(look.get('cue-aim').hidden)
const ui=setup('?seed=2592&start=school&approach&density=.537&at=3.25&unknown=discard')
const {get,events}=ui
const click=id=>get(id).onclick({detail:1})
const change=(id,value)=>{const n=get(id);n.value=value;(n.oninput??n.onchange)()}
events.keydown({code:'KeyS',ctrlKey:true})
assert.ok(!get('settings').open)
events.keydown({code:'KeyS'})
assert.ok(get('settings').open&&ui.paused())
const choices=get('first-room').children.flatMap(p=>p.tagName==='optgroup'?p.children:[p])
const pickKeys=choices.map(o=>o.value)
assert.equal(pickKeys.length,new Set(pickKeys).size)
assert.deepEqual(new Set(pickKeys),new Set(entrances.map(pickerValue)))
assert(pickKeys.length<=entrances.length-9&&!pickKeys.includes('narrow'))
assert.equal(choices.find(o=>o.value==='corridors').textContent,'Office maze')
for(const k of pickKeys){
  const seen=new Set()
  for(let seed=0;seed<256;seed++)seen.add(tapeEntrance(k,seed))
  assert.deepEqual(seen,new Set(entrances.filter(start=>pickerValue(start)===k)))
}
assert.equal(get('first-room').value,'school')
assert.equal(get('seed-number').value,'2592')
assert.equal(get('cue-seconds').value,'3.25')
assert.equal(get('level-density').value,'54')
for(const k of profileKeys)assert.equal(get('level-'+k).type,'range')
await click('copy-tape')
const link=new URL(ui.copied())
assert.equal(link.pathname,'/walk/')
assert.equal(link.searchParams.get('density'),'0.537')
assert.ok(link.searchParams.has('approach')&&!link.searchParams.has('unknown'))
click('cue-now')
assert.equal(get('cue-seconds').value,'17.342')
get('cue-paused').checked=true
assert(get('score').checked)
get('score').checked=false
get('score').onchange()
get('recorded').checked=false
get('fill-screen').checked=true
get('recorded').onchange()
assert.ok(['clean','wide'].every(k=>ui.body.classList.contains(k)))
assert.equal(ui.updates(),1)
for(const [id,value] of [['seed-number','4294967296'],['cue-seconds','601'],['cue-seconds','-1']]){
  const restore=get(id).value
  change(id,value)
  assert.ok(!get('settings-form').reportValidity())
  change(id,restore)
}
change('cue-seconds','17,25')
for(const n of [30,60,80,40,0]){
  change('level-wear',String(n))
  assert.equal(get('level-wear').parent.children[2].textContent,n+'%')
  assert.equal(get('level-wear')['aria-valuetext'],n+'%')
}
change('level-cleanliness','100')
change('room-material','paint')
change('room-layout','linked')
change('room-hue','red')
change('level-colour','87')
get('settings-form').onsubmit({preventDefault(){}})
const saved=new URLSearchParams(ui.location.search)
assert.equal(saved.get('at'),'17.25')
assert.equal(saved.get('score'),'0')
for(const k of ['clean','wide','paused','approach'])assert.ok(saved.has(k))
assert.deepEqual(readControls(saved),{density:.537,wear:0,cleanliness:1,material:'paint',layout:'linked',hue:'red',colour:.87})
change('room-preset','1')
assert.equal(get('first-room').value,'corridors')
assert.equal(get('seed-number').value,'1')
assert.equal(get('cue-seconds').value,'0')
assert.equal(get('level-cleanliness').value,'100')
assert.equal(get('level-density').value,'0')
get('level-clutter').parent.children[2].onclick()
await click('copy-tape')
const custom=new URL(ui.copied()).searchParams
assert.equal(custom.get('clutter'),'auto')
assert.ok(!('clutter' in readControls(custom)))
assert.equal(readControls(custom).density,0)
change('first-room','hotel')
await click('copy-tape')
assert.ok(!new URL(ui.copied()).searchParams.has('classic'))
ui.clipboard.writeText=async()=>{throw Error('Permission denied')}
await click('copy-tape')
assert.ok(!get('manual-link').hidden&&get('link-text').selected)
click('reset-settings')
assert.equal(get('room-preset').value,'0')
assert.ok(get('manual-link').hidden)
click('close-settings')
assert.ok(!ui.paused())
click('open-settings')
function paste(text){
  let handled=false
  get('seed-number').onpaste({clipboardData:{getData:()=>text},preventDefault:()=>{handled=true}})
  return handled
}
assert.ok(!paste('2592')&&!paste('?seed=-5')&&!paste('?start=bogus&seed=2'))
const original=ui.location.search
for(const start of entrances){
  const q=new URLSearchParams({seed:3571908897,start,at:15,clean:1,wear:.0932})
  const {first,seed,choose}=opening(q,{})
  const controls=readControls(q)
  const route=itinerary(seed,first,choose,controls)
  const {profile}=plan({seed:first?seed:2578,id:first,choose:route(first),part:route.part(first),controls})
  assert.ok(paste('https://elsewhere.invalid/tape?'+q+'&other=ignored#marker'))
  assert.equal(get('seed-number').value,'3571908897')
  assert.equal(get('first-room').value,pickerValue(start))
  await click('copy-tape')
  const copied=new URL(get('link-text').value).searchParams
  assert.equal(copied.get('start'),start)
  assert(get('score').checked)
  assert.equal(get('cue-seconds').value,'15')
  assert.equal(ui.location.search,original,'paste caused navigation')
  for(const key of profileKeys){
    const slider=get('level-'+key)
    const n=!first&&key==='lighting'?50:Math.round(100*profile[key])
    assert.equal(slider.value,String(n),start+' '+key)
    assert.equal(slider['aria-valuetext'],key==='wear'?'9%':'Auto, '+n+'% in the first room')
  }
}
click('close-settings')
ui.setPaused(true)
ui.setTime(903)
click('open-settings')
assert.ok(get('cue-now').disabled)
click('close-settings')
assert.ok(ui.paused())
const file=setup('?classic&seed=0',true)
file.get('open-settings').onclick({detail:1})
await file.get('copy-tape').onclick()
assert.ok(file.copied().startsWith('?start=columns&seed=0&classic=1'))
file.get('seed-number').onpaste({clipboardData:{getData:()=>'?start=school&seed=2592&at=17&paused&clean'},preventDefault(){}})
await file.get('copy-tape').onclick()
assert.equal(file.copied(),'?start=school&seed=2592&at=17&paused=1&clean=1')
file.get('close-settings').onclick()
console.log('Dialog playback state, URL filtering, bookmarking, presets, validation and clipboard fallback passed.')

const lab=setup('?start=house&seed=2592')
const uiNode=lab.get
uiNode('open-settings').onclick({detail:1})
assert.equal(uiNode('film-stock').value,'fluorescent')
assert.equal(uiNode('film-strength').value,'100')
assert.equal(uiNode('tape-transfer').value,'potato')
assert.equal(uiNode('tape-transfer').disabled,false)
assert.equal(uiNode('track-amount').disabled,false)
uiNode('tape-transfer').value='camera'
uiNode('tape-transfer').onchange()
assert.equal(uiNode('track-amount').disabled,true)
uiNode('tape-transfer').value='copy'
uiNode('tape-transfer').onchange()
uiNode('track-amount').value='42'
uiNode('track-amount').oninput()
assert.equal(uiNode('track-value').textContent,'42%')
assert.equal(uiNode('shutter').value,'auto')
uiNode('shutter').value='30'
uiNode('shutter').onchange()
uiNode('film-stock').value='tungsten'
uiNode('film-stock').onchange()
uiNode('film-strength').value='71'
uiNode('film-strength').oninput()
uiNode('film-split').checked=true
uiNode('film-split').onchange()
assert.equal(uiNode('film-value').textContent,'71%')
await uiNode('copy-tape').onclick()
let labLink=new URL(lab.copied()).searchParams
assert.equal(labLink.get('look'),'tungsten')
assert.equal(labLink.get('strength'),'0.71')
assert.equal(labLink.get('split'),'1')
assert.equal(labLink.get('transfer'),'copy')
assert.equal(labLink.get('tapeAudio'),'0.42')
assert.equal(labLink.get('shutter'),'30')
uiNode('seed-number').onpaste({clipboardData:{getData:()=>'?start=school&seed=0&clean'},preventDefault(){}})
assert.equal(uiNode('tape-transfer').value,'potato')
assert(uiNode('tape-transfer').disabled)
assert.equal(uiNode('shutter').value,'auto')
assert(uiNode('track-amount').disabled)
assert.equal(uiNode('film-stock').value,'original')
assert(uiNode('film-strength').disabled&&uiNode('film-split').disabled)
uiNode('film-stock').value='fluorescent'
uiNode('film-stock').onchange()
assert(!uiNode('film-split').disabled)
assert(!uiNode('recorded').checked)
await uiNode('copy-tape').onclick()
labLink=new URL(lab.copied()).searchParams
assert(labLink.has('clean')&&labLink.get('look')==='fluorescent')
console.log('Tape Lab settings, split view and independent clean mode passed.')
