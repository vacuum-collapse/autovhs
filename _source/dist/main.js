import {readFilm,filmStock} from './stock.js'
import {transport,resolutionGovernor} from './transport.js'
import {tapeAim,turnStill} from './aim.js'
import {claimBuilder} from './prime.js'
import {tapeStream} from './stream.js'
import {openingRooms} from './plan.js'
import {sectionSpec,cuePosition} from './cue.js'
import {installSettings} from './settings.js'
import {readControls,roomProfile} from './profile.js'
import {libraryWing} from './stacks-plan.js'
import {itinerary} from './itinerary.js'
import {opening} from './opening.js'
import {walker} from './walker.js'
import {createView} from './view.js'
import {counter} from './display.js'
import {makeAudio} from './sound.js'

const el=id=>document.getElementById(id),canvas=el('view'),body=document.body
if(new URLSearchParams(location.search).has('clean'))body.classList.add('clean')
if(new URLSearchParams(location.search).has('wide'))body.classList.add('wide')
let paused=false,audio=null,ready=false,enabled=false,hide,frame,view,resize=true,quality=1
const query=new URLSearchParams(location.search)
const {seed,first,choose,shuffle,name}=opening(query)
const controls=readControls(query)
const film=readFilm(query)
let filmTimer
function setSoundTrack(){
  audio?.transfer(body.classList.contains('clean')?'direct':film.transfer,film.tapeAudio)
}
function filmStatus(announce=false){
  setSoundTrack()
  const current=filmStock(film,body.classList.contains('clean'))
  const label=current[0].toUpperCase()+current.slice(1)
  const compare=film.split&&current!=='original'&&film.strength>0
  el('split-view').hidden=!compare
  el('split-stock').textContent=label
  const badge=el('film-name')
  badge.hidden=true
  if(announce&&(!compare||announce==='transfer')){
    badge.textContent=announce==='transfer'?{direct:'Direct',copy:'Second copy',potato:'Potato · LP',camera:'Camcorder'}[film.transfer]:
      label+(current==='original'?'':' · '+Math.round(film.strength*100)+'%')
    badge.hidden=false
    clearTimeout(filmTimer)
    filmTimer=setTimeout(()=>{badge.hidden=true},1450)
  }
}
film.onError=()=>{
  Object.assign(film,{look:'original',split:false,disabled:true})
  el('film-warning').hidden=false
  filmStatus()
}
filmStatus()
const nextSection=itinerary(seed,first,choose,controls)
const walk=walker(seed,(type,d)=>{if(enabled&&!seeking)audio?.event(type,d)},first,shuffle||query.has('approach'),undefined,controls.sequence)
// A bookmark replays the operator, including exposure and incidents.
// Generate meshes only around the final position, and keep the live
// room objects so door state and the operator's visit history survive.
const bookmark=Math.max(0,Math.min(600,Number(query.get('at'))||0))
let seeking=bookmark>0,assetsReady=false,stream
const rooms=[]
const requestRoom=prev=>sectionSpec(prev,first,nextSection,seed,controls)
function fail(err){
  ready=false
  console.error(err)
  el('message').textContent=err.message||'Unable to open the tape. Reload to try again.'
  el('message').hidden=false;el('loading').hidden=true
}
function show(){
  body.classList.remove('idle')
  clearTimeout(hide)
  if(!paused&&typeof setTimeout==='function')hide=setTimeout(()=>body.classList.add('idle'),enabled?3100:5200)
}
let request=0
function schedule(){
  if(!request)request=requestAnimationFrame(now=>{request=0;redraw(now)})
}
const advanceTape=transport(walk),chooseResolution=resolutionGovernor()
let previous=0,picture,waiting=false,fresh=false,presented=false
function expose(delta){
  const sample=advanceTape(delta,rooms,frame)
  frame=sample.latest;picture=sample.picture;fresh=true
  stream.move(frame.id)
  const scale=chooseResolution(delta)
  if(quality!==scale){quality=scale;resize=true}
}
function redraw(now){
  if(!ready||document.hidden)return
  const delta=previous?Math.min(.115,(now-previous)/1000):.016
  previous=now
  if(!fresh&&(!paused||!frame))expose(delta)
  // A fast turn can beat a slow worker. Hold this exact exposure until
  // its mesh and ink are ready. Delay clearing the canvas on resize too.
  const size=resize?view.sizeAt(quality):null
  waiting=!stream.exposed(picture||frame,size?.[0]??canvas.width,size?.[1]??canvas.height)
  if(waiting){previous=0;return}
  if(size){view.resize(quality,size);resize=false}
  if(fresh&&enabled)audio.modulate(frame,rooms)
  fresh=false
  view.render(picture||frame,rooms,paused);counter(Math.max(0,frame.t-frame.lostTime),paused)
  if(!presented){presented=true;body.classList.add('ready');show()}
  if(!paused)schedule()
}
let lookAtStart=tapeAim(query)
function setStartAngle(){
  if(!lookAtStart)return
  const [pan,tilt]=lookAtStart
  if(pan||tilt)turnStill(walk,frame,picture,-pan,tilt,false)
  lookAtStart=null
}
function cueTape(){
  if(ready){if(waiting)schedule();return}
  if(!frame&&!rooms.some(r=>r.id===first))return
  // Prime the real first field, including the operator's approach. A
  // restored field already accounts for all movement up to the bookmark.
  if(!frame)expose(.016)
  setStartAngle()
  if(!stream.exposed(picture||frame,canvas.clientWidth,canvas.clientHeight)||!assetsReady)return
  seeking=false
  ready=true
  if(query.has('paused')&&!paused)pause()
  schedule()
}
function boot(){
  stream=tapeStream({rooms,first,requestRoom,change:cueTape,fail,
    forecast:(note,priority)=>view.forecast(note,priority||assetsReady?null:view.ready,!priority),
    upload:(data,priority)=>view.upload(data,priority||assetsReady?null:view.ready,!priority),
    createWorker:claimBuilder})
  // Fetch the worker and bake the opening while the driver links the
  // transport shaders. A slow print on an unseen floor never gates play.
  if(!seeking)stream.start()
  view=createView(canvas,film)
  const warm=()=>stream.warm((spec,room)=>{
    const kind=room?.kind||spec.choose||openingRooms[spec.id]
    if(kind==='library'&&!libraryWing(room?.profile||roomProfile(spec.seed,spec.id,kind,spec.part,spec.controls)))return
    return view.warm(kind)
  })
  view.ready.then(()=>{assetsReady=true;cueTape()}).catch(stream.abort)
  if(!seeking){warm();return}
  const locate=cuePosition(bookmark,first,walk,requestRoom)
  const status=el('loading')
  const advance=()=>{
    try{
      const result=locate()
      if(!result.done){
        status.textContent='Loading '+Math.floor(result.t/bookmark*100)+'%'
        setTimeout(advance,0)
        return
      }
      frame=result.frame
      setStartAngle()
      status.textContent='Loading…'
      stream.start(result.window,frame,canvas.clientWidth,canvas.clientHeight)
      warm()
    }catch(error){stream.abort(error)}
  }
  advance()
}
function label(id,active,text,key){
  const b=el(id);b.classList.toggle('active',active);b.setAttribute('aria-label',text);b.title=text+' ('+key+')'
}
function pause(){
  paused=!paused;previous=0
  body.classList.toggle('paused',paused)
  label('pause',paused,paused?'Play':'Pause','space')
  if(audio)audio.active(enabled&&!paused)
  if(!paused)schedule()
  else if(frame)counter(Math.max(0,frame.t-frame.lostTime),true)
  show()
}
async function sound(){
  if(!audio)audio=makeAudio(seed)
  setSoundTrack()
  enabled=!enabled
  audio.active(enabled&&!paused)
  label('sound',enabled,enabled?'Mute sound':'Enable sound','M')
  show()
}
const fs=()=>document.fullscreenElement||document.webkitFullscreenElement
async function fullscreen(){
  try{
    if(fs())await(document.exitFullscreen||document.webkitExitFullscreen).call(document)
    else await(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)
  }catch{el('full').hidden=true;el('full').style.display='none'}
}
function change(){label('full',!!fs(),fs()?'Exit fullscreen':'Enter fullscreen','F');show()}
if(!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen))el('full').style.display='none'
document.addEventListener('fullscreenchange',change);document.addEventListener('webkitfullscreenchange',change)
for(const [id,action] of [['pause',pause],['sound',sound],['full',fullscreen]]){
  el(id).onclick=e=>{if(e.detail)el(id).blur();action()}
}
addEventListener('keydown',e=>{
  if(el('settings')?.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();pause()}
  if(e.code==='KeyM')sound()
  if(e.code==='KeyF')fullscreen()
  if(e.code==='KeyW'){body.classList.toggle('wide');resize=true;schedule()}
  if(e.code==='KeyV'){body.classList.toggle('clean');filmStatus();schedule()}
  if(e.code==='KeyT'){
    if(body.classList.contains('clean'))body.classList.remove('clean')
    else film.transfer={potato:'copy',copy:'camera',camera:'direct',direct:'potato'}[film.transfer]
    filmStatus('transfer');schedule()
  }
  if(!film.disabled&&(e.code==='KeyN'||e.code==='KeyB')){
    const current=filmStock(film,body.classList.contains('clean'))
    if(e.code==='KeyN'){
      film.look={original:'fluorescent',fluorescent:'tungsten',tungsten:'original'}[current]
      if(film.look==='original')film.split=false
    }else{
      film.look=current==='original'?'fluorescent':current
      film.split=!film.split
    }
    if(!film.strength)film.strength=1
    filmStatus(true);schedule()
  }
  show()
})
let point
canvas.onpointerdown=e=>{show();canvas.setPointerCapture(e.pointerId);point=[e.clientX,e.clientY];walk.drag(0,0,true)}
addEventListener('pointermove',e=>{
  show()
  if(!point||paused&&!ready)return
  const dx=(e.clientX-point[0])*2.47/canvas.clientWidth,dy=(e.clientY-point[1])*1.34/canvas.clientHeight
  point=[e.clientX,e.clientY]
  if(paused&&frame){
    if(turnStill(walk,frame,picture,dx,dy,true))schedule()
  }else walk.drag(dx,dy,true)
})
canvas.onlostpointercapture=()=>{point=null;walk.drag(0,0,false)}
addEventListener('resize',()=>{resize=true;if(paused&&frame)schedule()})
document.addEventListener('visibilitychange',()=>{
  if(audio)audio.active(enabled&&!paused&&!document.hidden)
  if(!document.hidden){previous=0;schedule()}
})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;audio?.active(false)})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
try{
  boot()
  installSettings({seed,name,shuffle,controls,film,redrawFilm:()=>{filmStatus();schedule()},time:()=>frame?.t||0,aim:walk.aim,paused:()=>paused,pause,show,refresh:()=>{resize=true;filmStatus();schedule()}})
}catch(e){if(stream)stream.abort(e);else fail(e)}
