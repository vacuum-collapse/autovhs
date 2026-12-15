// Feed unseen rooms to WebGL between exposures. One budget for the
// whole window, even if a worker and two image decodes finish together.
// Tasks yield after a bounded piece of work and restore their own GL
// bindings on every turn. A paused tape still drains the queue.
export function staging(gl){
  const jobs=[],fences=[]
  let pending=false
  function schedule(){
    if(pending||!jobs.length)return
    pending=true
    if(typeof requestIdleCallback==='function')requestIdleCallback(pump,{timeout:38})
    else setTimeout(pump,8)
  }
  function pump(deadline){
    pending=false
    // Let the driver work on one slice while we submit the next.
    // With only one slot, a busy GPU can stall every other slice.
    if(fences.length===2){
      const status=gl.clientWaitSync(fences[0],0,0)
      if(status===gl.TIMEOUT_EXPIRED&&!gl.isContextLost()){
        // Avoid filling the command queue while a heavy frame is still
        // in flight. Check again in the next idle slot, including on
        // high refresh screens where a whole frame can take only 8 ms.
        pending=true
        setTimeout(()=>{pending=false;schedule()},7)
        return
      }
      gl.deleteSync(fences.shift())
    }
    const start=performance.now()
    // An expired callback reports zero spare time. On a slow display
    // that can happen every turn. Let overdue work use the same bounded
    // slice as a nearly empty frame so the next door is ready in time.
    const overdue=deadline?.didTimeout
    for(let i=0;jobs.length&&i<(overdue||deadline?.timeRemaining()>8?8:4);i++){
      const job=jobs.shift()
      try{
        const {done,value}=job.task.next()
        if(done)job.resolve()
        else jobs.push(job)
        // A compiler status query is useful only once per slice.
        if(value==='pending')break
      }catch(error){job.reject(error)}
      if(performance.now()-start>2||!overdue&&deadline?.timeRemaining()<2)break
    }
    if(jobs.length){
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      if(fence)fences.push(fence)
      // There may be no upcoming draw to submit this fence.
      gl.flush()
      schedule()
    }else while(fences.length)gl.deleteSync(fences.shift())
  }
  return task=>new Promise((resolve,reject)=>{
    jobs.push({task,resolve,reject})
    schedule()
  })
}

// On drivers without parallel compile status, reading uniforms can wait
// for everything already submitted to the GPU. Use a completed frame as
// an opportunity to collect the tables. Never hold a frame for a query.
export function shaderTables(gl,read){
  const pending=new Set()
  let fence,submitted
  function afterFrame(){
    // A busy driver may finish *every* frame a little late. Replacing
    // an outstanding fence on each redraw then postpones every shader
    // table until the room first comes into view. Let the existing
    // submission finish. Later arrivals get their own turn.
    if(fence||!pending.size)return
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(fence)submitted=[...pending]
  }
  function beforeFrame(){
    if(!fence)return
    const state=gl.clientWaitSync(fence,0,0)
    if(state===gl.TIMEOUT_EXPIRED&&pending.size&&!gl.isContextLost())return
    gl.deleteSync(fence)
    fence=null
    // A worker may have delivered another program after this fence.
    // A previously visible or evicted one may already have left.
    if(state===gl.ALREADY_SIGNALED||state===gl.CONDITION_SATISFIED){
      for(const p of submitted)if(pending.delete(p))read(p)
    }
    submitted=null
  }
  return {beforeFrame,afterFrame,add:p=>pending.add(p),drop:p=>pending.delete(p)}
}

export function* stageBuffers(gl,parts,live){
  for(const [buffer,array,usage=gl.STATIC_DRAW] of parts){
    const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
    const chunk=512*1024
    if(!live())return
    // COPY_WRITE_BUFFER does not disturb the current VAO's index binding.
    const target=gl.COPY_WRITE_BUFFER
    gl.bindBuffer(target,buffer)
    try{
      // The visible rows of instanced furniture are filled just before
      // every draw. Allocate the scratch space without copying zeros.
      gl.bufferData(target,bytes.length,usage)
    }finally{gl.bindBuffer(target,null)}
    yield
    if(usage===gl.DYNAMIC_DRAW)continue
    for(let offset=0;offset<bytes.length;offset+=chunk){
      if(!live())return
      gl.bindBuffer(target,buffer)
      try{gl.bufferSubData(target,offset,bytes,offset,Math.min(chunk,bytes.length-offset))}
      finally{gl.bindBuffer(target,null)}
      yield
    }
  }
}

// Some engines defer the entire WebP conversion until the first canvas
// read, even after Image.decode(). Keep that work off the exposure thread.
// The worker has no dependencies, including in the single-file build.
function convertSheet(){
  const active=new Map()
  self.onmessage=async({data:{id,url}})=>{
    if(!url){active.get(id)?.abort();return}
    const request=new AbortController()
    active.set(id,request)
    const {signal}=request
    let image
    try{
      const response=await fetch(url,{signal})
      image=await createImageBitmap(await response.blob())
      if(signal.aborted)return
      const {width,height}=image
      const canvas=new OffscreenCanvas(width,height)
      const context=canvas.getContext('2d',{willReadFrequently:true})
      context.drawImage(image,0,0)
      const {data}=context.getImageData(0,0,width,height)
      canvas.width=0
      self.postMessage({id,width,height,bytes:data.buffer},[data.buffer])
    }catch{
      if(!signal.aborted)self.postMessage({id})
    }finally{
      image?.close()
      active.delete(id)
    }
  }
}

// Tearing down a worker with a canvas can stall the next exposure.
// One decoder lives with the player. A cancelled request never delivers
// its pixels to a newer reservation for the same sheet.
export function sheetReader(){
  const waiting=new Map()
  let worker,serial=0
  let disabled=typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined'||
    typeof createImageBitmap==='undefined'||typeof AbortController==='undefined'
  function fail(){
    disabled=true
    worker?.terminate()
    worker=null
    for(const finish of waiting.values())finish(null)
  }
  function start(){
    const script=URL.createObjectURL(new Blob(['(',convertSheet.toString(),')()'],{type:'text/javascript'}))
    try{worker=new Worker(script)}
    finally{URL.revokeObjectURL(script)}
    worker.onmessage=({data})=>waiting.get(data.id)?.(data.bytes?data:null)
    worker.onmessageerror=worker.onerror=fail
  }
  return (page,src)=>{
    if(disabled)return null
    return new Promise(resolve=>{
      const id=++serial
      const finish=data=>{
        waiting.delete(id)
        page.cancel=null
        resolve(data)
      }
      waiting.set(id,finish)
      try{
        if(!worker)start()
        page.cancel=()=>{
          finish(null)
          try{worker.postMessage({id})}catch{fail()}
        }
        worker.postMessage({id,url:src.startsWith('data:')?src:new URL(src,document.baseURI).href})
      }catch{fail()}
    })
  }
}

export function* stageSheet(gl,page,{width:w,height:h,bytes},texture){
  const lines=Math.max(1,Math.floor(131072/w)),target=gl.TEXTURE_2D
  for(let y=0;y<h;y+=lines){
    if(!page.count)return
    const n=Math.min(lines,h-y)
    gl.activeTexture(gl.TEXTURE14)
    gl.bindTexture(target,texture)
    try{
      if(!y)gl.texStorage2D(target,1+Math.floor(Math.log2(Math.max(w,h))),gl.RGBA8,w,h)
      const data=new Uint8Array(bytes,y*w*4,n*w*4)
      gl.texSubImage2D(target,0,0,y,w,n,gl.RGBA,gl.UNSIGNED_BYTE,data)
    }finally{gl.bindTexture(target,null)}
    if(y+n<h)yield
  }
}
