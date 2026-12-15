import {stageDepth,exposureWindow,monitorShot,officeAttention} from './exposure.js'

// Only borrow a second thread for the opening burst. Memory hints are
// deliberately optional. Phones and unknown devices keep one builder.
export function spareWorker(device=globalThis.navigator){
  return device?.deviceMemory>=8&&device?.hardwareConcurrency>=6&&
    !device.connection?.saveData&&!device.userAgentData?.mobile&&!device.maxTouchPoints
}

// At most two sections on either side of the current one. The slots
// stay in story order even when the foreground mesh arrives first.
// A bookmark keeps the actual objects visited by the operator.
export function tapeStream({rooms,first,requestRoom,createWorker,upload,forecast,change,fail,pair=spareWorker()}){
  const slots=[]
  let position=first,complete=false,stopped=false,needed=[],ahead=true,helper
  const main=builder()
  // Acquire the replacement first. A warm sheet can become a forecast
  // and then a mesh without dropping its reference between those steps.
  function reserve(slot,cool){
    slot.cool?.()
    slot.cool=cool
  }
  function builder(){
    const worker=createWorker()
    const lane={worker}
    worker.onmessage=e=>{
      try{accept(lane,e.data)}
      catch(error){abort(error)}
    }
    worker.onmessageerror=worker.onerror=e=>{
      if(stopped||lane!==main&&lane!==helper)return
      if(lane===helper){
        // A browser can refuse another process under memory pressure.
        e.preventDefault?.()
        if(lane.job){lane.job.busy=false;reserve(lane.job)}
        worker.terminate?.()
        helper=null
        dispatch(main)
      }else abort(e)
    }
    return lane
  }
  function abort(error){
    if(stopped)return
    stopped=true
    main.worker.terminate?.()
    helper?.worker.terminate?.()
    for(const slot of slots)reserve(slot)
    fail(error)
  }
  function dispatch(lane){
    if(lane.job||stopped)return
    let best,cost=Infinity
    for(const slot of slots){
      if(slot.busy||slot.room?.mesh)continue
      const id=slot.spec.id,delta=id-position
      const priority=!delta?0:needed.includes(id)?1:delta===(ahead?1:-1)?2:Math.abs(delta)===1?3:delta===2?4:5
      if(priority<cost){best=slot;cost=priority}
    }
    if(!best)return
    lane.job=best
    best.busy=true
    lane.worker.postMessage(forecast?{...best.spec,forecast:true}:best.spec)
  }
  function start(restored,frame,w,h){
    if(restored){
      slots.push(...restored)
      position=frame.id
    }else{
      const previous=first?requestRoom():null
      const present=requestRoom(previous)
      if(previous)slots.push({spec:previous})
      slots.push({spec:previous?{...present,lead:[previous],backlight:true}:present})
      // The spare builder can derive both entry coordinates independently.
      if(pair)slots.push({spec:{...requestRoom(present),lead:previous?[previous,present]:[present]}})
    }
    layout()
    if(frame)exposed(frame,w,h)
    dispatch(main)
    if(pair&&slots.length>1&&(!frame||needed.length>1)){
      try{helper=builder();dispatch(helper)}
      catch{
        if(helper?.job){helper.job.busy=false;reserve(helper.job)}
        helper?.worker.terminate?.()
        helper=null
      }
    }
  }
  function warm(prepare){
    const focus=slots.find(slot=>slot.spec.id===position)
    if(focus)reserve(focus,prepare(focus.spec,focus.room))
  }
  function layout(){
    rooms.length=0
    let y=0,origin=0,prev
    for(const {room} of slots){
      if(!room)break
      room.phaseY??=prev?(prev.phaseY+prev.depth)%12000:0
      if(room.id===position)origin=y
      room.offset=y
      rooms.push(room)
      y+=room.depth;prev=room
    }
    for(const room of rooms)room.offset-=origin
    const end=slots.at(-1)
    if(end?.room&&end.room.id<position+2)slots.push({spec:requestRoom(end.room)})
    complete=settled()
  }
  function settled(){
    return slots.at(-1).spec.id>=position+2&&slots.every(slot=>slot.ready)
  }
  function accepted(slot){
    if(stopped||!slots.includes(slot))return
    slot.ready=true
    complete=settled()
    change()
  }
  function accept(lane,data){
    if(stopped||lane!==main&&lane!==helper)return
    const slot=lane.job
    if(!slot||slot.spec.id!==data.id)throw Error('Mismatched tape position')
    if(data.forecast){
      if(forecast&&slots.includes(slot))reserve(slot,forecast(data,data.id===position||needed.includes(data.id)))
      return
    }
    lane.job=null
    if(lane===helper){lane.worker.terminate?.();helper=null}
    if(!slots.includes(slot)){dispatch(main);return}
    if(data.backlight){
      const rear=slots.find(s=>s.spec.id===data.backlight.id)
      if(!rear.room)rear.room=data.backlight
      delete data.backlight
    }
    const priority=data.id===position||needed.includes(data.id)||!rooms.length
    const page=upload(data,priority)
    reserve(slot)
    if(slot.room){
      if(slot.room.kind!==data.kind||slot.room.depth!==data.depth)throw Error('Mismatched tape section')
      slot.room.mesh=data.mesh
      // The bookmark owns the moving doors and the encounter clock.
      // It can still borrow the builder's static floor survey.
      if(data.routeData)slot.room.routeData=data.routeData
    }else slot.room=data
    layout()
    if(page){
      page.then(()=>accepted(slot)).catch(abort)
      change()
    }else accepted(slot)
    dispatch(main)
  }
  function move(id){
    if(position===id)return
    position=id
    while(slots.length&&slots[0].spec.id<id-2){
      const slot=slots.shift()
      reserve(slot)
      slot.room?.mesh?.free()
    }
    layout()
    dispatch(main)
  }
  function exposed(frame,w,h){
    if(stopped)return false
    if(complete)return true
    const last=rooms.at(-1)
    if(!last||last.id<frame.id)return false
    const shutter=exposureWindow(officeAttention(frame,rooms),w,h,rooms)
    const feed=monitorShot(frame,rooms)
    needed=[]
    for(const slot of slots){
      const r=slot.room
      if(slot.ready||!r)continue
      if(r.id===frame.id||r===feed?.feed||shutter.near(r)&&shutter.facing(r)&&shutter.inShot(r))needed.push(r.id)
    }
    const gap=last.offset+last.depth-frame.y-stageDepth
    // The visibility boundary is farther out than any lamp. Give an
    // approaching section three extra seconds of priority at 4 m/s.
    ahead=gap<=12
    if(last.id<position+2&&(gap<=0&&!shutter.covered||feed?.receiver===last&&!feed.camera))needed.push(last.id+1)
    return !needed.length
  }
  return {start,warm,move,exposed,abort}
}
