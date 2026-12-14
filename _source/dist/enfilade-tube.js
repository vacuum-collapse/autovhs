// The phosphor loses its colour as the raster contracts. A lit CRT is
// the only switchable fixture in an apartment. Its nearest contribution
// can use the existing four-byte light attribute without adding a buffer.
const start=1.482,finish=1.637

export function rasterGain(slot,clock){
  const u=Math.max(0,Math.min(1,(clock-120*slot-start)/(finish-start)))
  return 1-u*u*(3-2*u)
}

export const rasterVS=`
  if(banks.w>.121){
    float trip=120.*floor(4.*banks.w-.5);
    float dark=smoothstep(${start},${finish},encounter-trip);
    L*=1.-banks.rgb*dark;
  }`

