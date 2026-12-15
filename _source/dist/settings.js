import {tapeAim,aimSearch,aimDegrees} from './aim.js'
import {hueNames} from './dyes.js'
import {readFilm,filmStock,filmSearch} from './stock.js'
import {classicProfile,materialNames,profileKeys,readControls,roomProfile} from './profile.js'
import {entrances,opening} from './opening.js'
import {pickerGroups,pickerValue,tapeEntrance} from './picker.js'
import {classicRooms,openingRooms} from './plan.js'
import {itinerary} from './itinerary.js'

// A copied link pins the roll and the opening, including the shorter
// approach of a shuffled tape. Never forward unrelated URL parameters.
export function tapeSearch({name,seed,controls,approach,clean,wide,msaa,at,paused,aim,film,score=true}){
  const q=new URLSearchParams({start:name,seed:String(seed>>>0)})
  if(at>0)q.set('at',Math.min(600,at))
  if(paused)q.set('paused','1')
  aimSearch(q,aim)
  const defaults=controls.classic?classicProfile:{}
  if(controls.classic)q.set('classic','1')
  for(const key of [...profileKeys,'material','layout','hue']){
    const value=controls[key]
    if(value!==defaults[key])q.set(key,value??'auto')
  }
  if(controls.sequence==='full')q.set('sequence','full')
  if(controls.runAt!=null)q.set('runAt',controls.runAt)
  if(approach)q.set('approach','1')
  if(clean)q.set('clean','1')
  filmSearch(q,film)
  if(wide)q.set('wide','1')
  if(msaa)q.set('aa','msaa')
  if(!score)q.set('score','0')
  return '?'+q
}

// Show the first room's actual automatic settings as soon as the seed
// changes. Only the profile is needed, never the geometry or the worker.
function previewProfile(room,seed,controls){
  const q=new URLSearchParams({start:room,seed:String(seed>>>0)})
  if(controls.classic)q.set('classic','1')
  const {first,choose}=opening(q,{})
  const route=itinerary(seed>>>0,first,choose,controls)
  const lobby=first===0&&!choose
  const p=roomProfile(lobby?2578:seed>>>0,first,choose||openingRooms[first],route.part(first),controls)
  if(lobby&&controls.lighting===undefined)p.lighting=.5
  return p
}

const roomNames={
  glasshouse:'Glasshouse',
  bowling:'Bowling alley',
  ferry:'Overnight car ferry',
  studio:'Television studio',
  corridors:'Office maze',records:'Records rooms',works:'Service levels',exchanges:'Cubicles & phones',
  lobby:'CRT lobby',door:'Exit doors',phone:'Cubicles',extension:'Extension 402',hide:'Wired glass',jump:'Service gap',
  hotel:'Hotel corridor',projection:'Screening room',narrow:'Low passage',pool:'Swimming baths',
  arches:'Vaulted records',stairs:'Service stairs',plant:'Plant room',gates:'Airport gates',
  school:'School gym',atrium:'Hotel atrium',ramp:'Freight ramp',security:'Security booth',
  sorting:'Sorting hall',laundry:'Laundry',house:'Living room',bathroom:'Bathroom',forks:'Directories',
  islands:'Office islands',dogleg:'Corner passage',reception:'Reception',archive:'Archive',
  switchback:'Switchback',columns:'Column hall',offices:'Offices',gallery:'Gallery',blind:'Blind corridor',
  enfilade:'Connecting rooms',overflow:'Furniture overflow',promenade:'The covered walks',cinema:'The late showing',showroom:'The bedroom floor',cloakroom:'Left luggage',survey:'Drawing office',mall:'Shopping centre',classrooms:'The teaching block',library:'Reference library',municipal:'Municipal hall',salon:'Parisian office',banquet:'Delayed service'
}
const finishes={auto:'By room',yellow:'Yellow wallpaper',paint:'Paint',wood:'Wood',tile:'Tile'}
const presets=[
  ['By seed',{}],
  ['Classic yellow',classicProfile],
  ['Freshly cleaned',{cleanliness:1,age:.38,wear:.12,density:.46,clutter:.08,disorder:.04,rubble:0,lighting:.78}],
  ['Still in use',{cleanliness:.8,age:.41,wear:.35,density:.98,clutter:.91,disorder:.33,lighting:.62}],
  ['Long closed',{cleanliness:.04,age:.94,wear:.89,density:.85,clutter:.88,disorder:.93,rubble:.87,lighting:.21}],
  ['Polished oak',{material:'wood',cleanliness:.96,age:.87,wear:.24,ornament:1,complexity:.88,lighting:.53}],
  ['Out of place',{complexity:1,consistency:.06,weirdness:1,mixedness:.94,decoherence:.96}]
]
const groups=[
  ['Condition',[
    ['cleanliness','Cleanliness','From neglected to freshly cleaned'],
    ['age','Age','From newly fitted to yellowed with age'],
    ['wear','Wear','From intact to heavily worn']
  ]],
  ['Contents',[
    ['density','Furniture','How much furniture fills a room'],
    ['clutter','Clutter','How many loose objects occupy the space'],
    ['disorder','Disorder','How far items stray from neat rows and stacks'],
    ['rubble','Rubble','Fallen plaster, timber, tile and glass near damaged surfaces']
  ]],
  ['Architecture',[
    ['complexity','Complexity','Variation in room shapes and layouts'],
    ['colour','Colour intensity','How strongly the carpet, walls and trim share a colour. Zero preserves the original finishes.'],
    ['ornament','Ornament','Decorative trim, borders and mouldings'],
    ['lighting','Lighting','From dim to brightly lit'],
    ['rays','Ray tracing','Strength of soft shadows and diffuse colour traced as rooms load. Set to zero for faster loading.'],
    ['bounce','Light bounce','Strength of indirect light correction in the office wings']
  ]],
  ['Patterns',[
    ['panic','Panic runs','Occasionally run for about a minute. 0 disables long runs, 100 starts one five seconds into the tape.'],
    ['zoom','Zoom frequency','0 locks the lens wide. 100 keeps every planned close-up. The usual setting is 24.'],
    ['drift','Walking line','From a direct route to changing sides and following walls in open passages'],
    ['consistency','Consistency','How closely nearby rooms match each other'],
    ['weirdness','Weirdness','How far layouts stray from everyday spaces'],
    ['mixedness','Crossovers','How often signs and objects appear outside their usual rooms'],
    ['decoherence','Anomalies','Repeated destinations and objects in impossible places']
  ]]
]

export function installSettings({seed,name,shuffle,controls,paused,pause,show,refresh,film=readFilm(),redrawFilm=refresh,time=()=>0,aim=()=>[0,0]}){
  const get=id=>document.getElementById(id)
  const dialog=get('settings')
  if(typeof dialog?.showModal!=='function')return
  const launcher=get('open-settings'),form=get('settings-form')
  const first=get('first-room'),number=get('seed-number'),preset=get('room-preset'),material=get('room-material'),layout=get('room-layout'),hue=get('room-hue')
  const cue=get('cue-seconds'),now=get('cue-now'),hold=get('cue-paused')
  const still=get('cue-aim')
  let angle
  function aimAt(v=[0,0]){
    const [pan,tilt]=v.map(aimDegrees)
    const describe=(x,a,b)=>x?Math.max(.1,Math.round(Math.abs(x)*10)/10)+'° '+(x>0?a:b):''
    const direction=[describe(pan,'right','left'),describe(tilt,'up','down')].filter(Boolean).join(', ')
    still.hidden=!direction
    angle=direction?v:null
    still.textContent=direction?'Looking '+direction+'  ·  Reset angle':''
  }
  still.onclick=()=>{aimAt();clearCopy()}
  const recorded=get('recorded'),fill=get('fill-screen'),smoothing=get('smoothing'),score=get('score')
  const stock=get('film-stock'),strength=get('film-strength'),split=get('film-split')
  const transfer=get('tape-transfer'),track=get('track-amount'),shutter=get('shutter')
  function showStock(){
    const look=filmStock(film,!recorded.checked)
    transfer.disabled=!recorded.checked
    transfer.value=film.transfer
    shutter.value=film.shutter??'auto'
    track.value=Math.round((film.tapeAudio??1)*100)
    const sound=track.value+'%'
    get('track-value').textContent=sound
    track.style.setProperty('--amount',sound)
    track.setAttribute('aria-valuetext',sound)
    track.disabled=!recorded.checked||!['potato','copy'].includes(film.transfer)
    stock.value=look
    stock.disabled=!!film.disabled
    strength.value=Math.round(film.strength*100)
    const value=strength.value+'%'
    get('film-value').textContent=value
    strength.style.setProperty('--amount',value)
    strength.setAttribute('aria-valuetext',value)
    strength.disabled=split.disabled=look==='original'||!!film.disabled
    split.checked=film.split&&!split.disabled
  }
  stock.onchange=strength.oninput=split.onchange=()=>{
    if(film.disabled)return
    film.look=stock.value
    film.strength=+strength.value/100
    film.split=split.checked&&film.look!=='original'
    showStock()
    clearCopy()
    redrawFilm()
  }
  shutter.onchange=transfer.onchange=track.oninput=()=>{
    film.shutter=shutter.value
    film.transfer=transfer.value
    film.tapeAudio=+track.value/100
    showStock()
    clearCopy()
    redrawFilm()
  }
  const copyLabel=get('copy-label'),manual=get('manual-link'),link=get('link-text')
  const query=new URLSearchParams(location.search)
  const shortStart=shuffle||query.has('approach')
  const offline=location.protocol==='file:'
  const copyText=offline?'Copy setup':'Copy link'
  let settings,approach,resume,clickedOutside,usingMouse,copyVersion=0,copyTimer
  const option=(select,value,text)=>{
    const node=document.createElement('option')
    node.value=value
    node.textContent=text
    select.append(node)
    return node
  }
  const label=k=>roomNames[k]||k[0].toUpperCase()+k.slice(1)
  const available=new Set(entrances.map(pickerValue))
  for(const [text,items] of pickerGroups){
    const row=document.createElement('optgroup')
    row.label=text
    for(const k of items)if(available.delete(k))option(row,k,label(k))
    first.append(row)
  }
  for(const k of available)option(first,k,label(k))
  let pin
  const concrete=()=>{
    const take=tapeEntrance(first.value,number.value,pin)
    // The vaulted room has a scripted encounter. In a classic roll
    // use its empty office sibling instead, even after rolling a seed.
    return settings?.classic&&take==='arches'?'archive':take
  }
  const selectStart=(start,roll)=>{
    pin={name:start,seed:roll>>>0}
    first.value=pickerValue(start)
  }
  for(const k of materialNames)option(material,k,finishes[k])
  const paints={auto:'Choose by seed',neutral:'Original',red:'Claret',blue:'Delphinium',green:'Meadow green',
    plum:'Woodland violet',apricot:'Apricot',gold:'Buttercup',aqua:'Pine frost'}
  for(const k of hueNames)option(hue,k,paints[k])
  presets.forEach(([text],i)=>option(preset,i,text))
  option(preset,'custom','Custom').disabled=true

  function clearCopy(){
    copyVersion++
    clearTimeout(copyTimer)
    if(copyLabel.textContent!==copyText)copyLabel.textContent=copyText
    manual.hidden=true
  }
  function markPreset(){
    clearCopy()
    get('classic-note').hidden=!settings.classic
    const index=presets.findIndex(([,values])=>[...profileKeys,'material','layout','hue','classic'].every(k=>settings[k]===values[k]))
    preset.value=index<0?'custom':String(index)
    preview()
  }
  const updateLevels=[]
  function preview(){
    const actual=concrete()
    first.title=first.value===actual?label(actual):'This seed opens in '+label(actual)
    const profile=previewProfile(actual,number.value,settings)
    for(const update of updateLevels)update(profile)
  }
  for(const [title,levels] of groups){
    const group=document.createElement('fieldset'),legend=document.createElement('legend')
    legend.textContent=title
    group.append(legend)
    get('room-levels').append(group)
    for(const [key,text,hint] of levels){
      const row=document.createElement('div'),label=document.createElement('label')
      const slider=document.createElement('input'),value=document.createElement('button')
      row.className='level'
      slider.id='level-'+key
      slider.type='range'
      slider.min=0
      slider.max=100
      slider.step=1
      slider.setAttribute('aria-description',hint)
      label.htmlFor=slider.id
      label.textContent=text
      label.title=hint
      value.type='button'
      value.title='Reset '+text.toLowerCase()+' to Auto'
      row.append(label,slider,value)
      group.append(row)
      // Preserve precise values supplied by earlier links. Only a dragged
      // slider gets quantized to percentage increments.
      function update(profile){
        const auto=settings[key]===undefined
        const n=Math.round(profile[key]*100)
        const display=auto?'Auto':n+'%'
        if(slider.value===String(n)&&value.textContent===display)return
        slider.value=n
        slider.title=auto?hint+'. Starts at '+n+'%.':hint
        slider.classList.toggle('auto',auto)
        slider.style.setProperty('--amount',slider.value+'%')
        slider.setAttribute('aria-valuetext',auto?'Auto, '+n+'% in the first room':display)
        value.textContent=display
        value.disabled=auto
        value.setAttribute('aria-label',text+' '+display+(auto?'':'. Return to Auto'))
      }
      slider.oninput=()=>{
        settings[key]=+slider.value/100
        if(key==='panic')delete settings.runAt
        markPreset()
      }
      value.onclick=()=>{
        delete settings[key]
        if(key==='panic')delete settings.runAt
        markPreset()
        slider.focus()
      }
      updateLevels.push(update)
    }
  }

  function applyProfile(profile){
    settings={...profile}
    material.value=settings.material??'auto'
    layout.value=settings.layout??'auto'
    hue.value=settings.hue??'auto'
    markPreset()
  }
  const validSeed=value=>/^\d{1,10}$/.test(value)&&Number(value)<=4294967295
  function validate(){
    number.setCustomValidity(validSeed(number.value)?'':'Use a whole number from 0 to 4,294,967,295 or paste a tape link.')
    const seconds=cue.value.replace(',','.')
    cue.setCustomValidity(!seconds||/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(seconds)&&Number(seconds)<=600?'':'Use a time from 0 to 600 seconds.')
    clearCopy()
  }
  function restore(profile,start=name,roll=seed,q=query){
    selectStart(start,roll)
    number.value=roll
    approach=q===query?shortStart:q.has('approach')
    cue.value=Math.max(0,Math.min(600,Number(q.get('at'))||0))
    hold.checked=q.has('paused')
    aimAt(tapeAim(q))
    now.disabled=time()>600
    now.title=now.disabled?'Only the first ten minutes can be cued':'Use the current time and viewing angle'
    validate()
    applyProfile(profile)
  }
  function search(){
    return tapeSearch({
      name:concrete(),seed:number.value,controls:settings,approach,at:+cue.value.replace(',','.'),paused:hold.checked,aim:angle,
      film,clean:!recorded.checked,wide:fill.checked,msaa:!smoothing.checked,score:score.checked
    })
  }
  // Import just the known fields. The incoming origin, path, fragments
  // and tracking parameters cannot cause navigation or reach a new link.
  function importTape(text){
    const pos=text.indexOf('?')
    if(pos<0)return false
    const q=new URLSearchParams(text.slice(pos).split('#')[0])
    if(q.has('start')&&q.get('start')!=='cubicles'&&!entrances.includes(q.get('start')))return false
    if(q.has('seed')?!validSeed(q.get('seed')):!q.has('classic'))return false
    const target=opening(q,{})
    restore(readControls(q),target.name,target.seed,q)
    if(!film.disabled)Object.assign(film,readFilm(q))
    recorded.checked=!q.has('clean')
    fill.checked=q.has('wide')
    smoothing.checked=q.get('aa')!=='msaa'
    score.checked=q.get('score')!=='0'
    recorded.onchange()
    return true
  }
  number.onpaste=e=>{
    if(importTape(e.clipboardData?.getData('text/plain').trim()||''))e.preventDefault()
  }
  number.oninput=()=>{
    if(importTape(number.value.trim()))return
    aimAt()
    validate()
    preview()
  }
  cue.oninput=()=>{aimAt();validate()}
  hold.onchange=clearCopy
  now.onclick=()=>{
    cue.value=Math.min(600,Math.floor(time()*1000)/1000)
    aimAt(concrete()===name&&Number(number.value)===seed?aim():[0,0])
    if(angle&&!resume)hold.checked=true
    validate()
  }
  get('roll-seed').onclick=()=>{
    number.value=crypto.getRandomValues(new Uint32Array(1))[0]
    number.oninput()
  }
  first.onchange=()=>{
    aimAt()
    approach=concrete()===name&&shortStart
    if(!classicRooms.includes(concrete()))delete settings.classic
    markPreset()
  }
  preset.onchange=()=>{
    const profile=presets[+preset.value][1]
    if(profile.classic){
      selectStart('columns',1)
      number.value=1
      cue.value=0
      aimAt()
      approach=false
      validate()
    }
    applyProfile(profile)
  }
  hue.onchange=()=>{
    if(hue.value==='auto')delete settings.hue
    else settings.hue=hue.value
    markPreset()
  }
  layout.onchange=()=>{
    if(layout.value==='auto')delete settings.layout
    else settings.layout=layout.value
    markPreset()
  }
  material.onchange=()=>{
    if(material.value==='auto')delete settings.material
    else settings.material=material.value
    markPreset()
  }
  get('reset-settings').onclick=()=>restore({})
  // Playback toggles work against the paused frame. Generation controls
  // are a draft until Start tape, so browsing the panel cannot lose a take.
  recorded.onchange=fill.onchange=()=>{
    showStock()
    document.body.classList.toggle('clean',!recorded.checked)
    document.body.classList.toggle('wide',fill.checked)
    clearCopy()
    refresh()
  }
  smoothing.onchange=score.onchange=clearCopy
  get('copy-tape').onclick=async()=>{
    if(!form.reportValidity())return
    clearCopy()
    const version=copyVersion
    // Keep an offline user's filesystem path out of their clipboard.
    const url=(offline?'':location.origin+location.pathname)+search()
    try{
      await navigator.clipboard.writeText(url)
      if(version!==copyVersion)return
      copyLabel.textContent='Copied'
      copyTimer=setTimeout(clearCopy,2600)
    }catch{
      if(version!==copyVersion)return
      manual.hidden=false
      link.value=url
      link.focus()
      link.select()
    }
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(form.reportValidity())location.search=search()
  }

  function open(pointer){
    if(dialog.open||!document.body.classList.contains('ready'))return
    usingMouse=pointer
    resume=!paused()
    if(resume)pause()
    restore(controls)
    recorded.checked=!document.body.classList.contains('clean')
    fill.checked=document.body.classList.contains('wide')
    smoothing.checked=query.get('aa')!=='msaa'
    score.checked=query.get('score')!=='0'
    showStock()
    dialog.showModal()
    dialog.querySelector('.setting-scroll').scrollTop=0
  }
  launcher.hidden=false
  launcher.onclick=e=>open(!!e.detail)
  get('close-settings').onclick=()=>dialog.close()
  dialog.onpointerdown=e=>{clickedOutside=e.target===dialog}
  dialog.onclick=e=>{if(clickedOutside&&e.target===dialog)dialog.close()}
  dialog.onclose=()=>{
    clearCopy()
    if(usingMouse)launcher.blur()
    if(resume&&paused())pause()
    else show()
  }
  addEventListener('keydown',e=>{
    if(e.code==='KeyS'&&!dialog.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat)open(false)
  })
}
