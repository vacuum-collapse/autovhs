// The async module in <head> and the player's import refer to the same
// module instance. Fetch the builder's dependencies alongside the camera
// graph instead of waiting for both graphs to load in series.
function launch(){
  return new Worker(new URL('./build.js',import.meta.url),{type:'module'})
}
let reserve
try{
  reserve=launch()
  reserve.onerror=event=>{
    event.preventDefault?.()
    reserve?.terminate()
    reserve=null
  }
}catch{} // The regular startup path reports a worker creation failure.
export function claimBuilder(){
  const worker=reserve
  reserve=null
  return worker||launch()
}
