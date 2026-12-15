// A row follows a structural bay of the old building. Partitions can
// stop at the party wall, change sides or leave the next salon intact.
// Predetermine the envelope here so the light plan and worker agree on
// the two exterior portals before placing a single piece of furniture.
import {random} from './plan.js'

const {min,max,ceil,floor}=Math
export const salonWall=.28
export const salonPoint=(f,u,d=0)=>[f.x-f.ny*u+f.nx*d,f.y+f.nx*u+f.ny*d]
export function salonGrid(p,landing){
  if(p.seed==null||p.original||p.classic)return
  const r=random(p.seed^0x851cf9a7)
  const {complexity=.56,scale=.51,consistency=.63}=p
  // The six-leaf ceremony is one surviving floor of the building.
  if(r()<(p.paris?.094:.147))return
  const warp=random(p.seed^0xb7e51a6)()
  const t=.148*p.weirdness+.217*p.decoherence
  const mode=warp<t?'fold':warp<t+.142?'passage':['axis','court','crossing','gallery','return'][floor(r()*5)]
  const long=mode==='axis',turn=mode==='return'||mode==='crossing'
  const fold=mode==='fold',passage=mode==='passage'
  const n=fold?2:passage?r()<.36?2:3:min(5,2+floor(2.34*r()+complexity*.87+(long?.7:0)))
  const split=new Set()
  const available=[...Array(n).keys()]
  while(!fold&&!passage&&available.length&&split.size<6-n){
    const i=available.splice(floor(r()*available.length),1)[0]
    const odds=long?.067:turn?.633:mode==='gallery'?.418:.24
    if(r()<odds+.219*complexity||turn&&!split.size)split.add(i)
  }
  // With the full return lobby the lift occupies a substantial part
  // of the geometry budget. Leave the longer wings to the apartments.
  const count=fold||passage?n*(fold?3:2):n+split.size
  const wing=count<=4&&r()<.74?landing:null
  const A=3.294+1.79*r()+(wing?.before?wing.add:0)
  const half=fold?6.89+1.251*r():5.918+.926*scale+1.267*r()+(turn?.433:0)
  const pitch=5.317+1.451*scale+1.391*r()
  const offset=(r()-.5)*1.347
  const divider=half-(3.497+.683*random(p.seed^0x10bedfa)())
  const rows=[]
  let y=A
  for(let i=0;i<n;i++){
    const L=max(5.194,pitch+(r()-.46)*(4.184-1.719*consistency))
    const divided=fold||passage||split.has(i)
    // A waist can bring the gallery into the passage. Keep the street
    // facade continuous when the rear rooms follow the line of a court.
    const inset=fold||passage?0:mode==='gallery'&&!divided?2.16:!divided&&mode==='court'?1.971:.79
    const l=-half+(i?inset*r():0),h=half-inset*r()
    const cuts=fold?[-2.08-.132*r(),2.09+.169*r()]:
      passage?[divider]:divided?[mode==='gallery'?offset:(r()-.5)*1.68]:[]
    rows.push({l,h,cuts,y,L})
    y+=L+salonWall
  }
  const depth=1.2*ceil((y+3.478+(wing&&!wing.before?wing.add:0))/1.2)
  return {mode,A,B:y,half,wing,rows,depth}
}
