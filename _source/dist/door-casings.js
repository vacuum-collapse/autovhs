import {fitting} from './domestic.js'
import {runMoulding} from './cabinetry.js'
import {nozzle} from './plumbing.js'

const ivory=[.746,.683,.537],paint=[.853,.809,.706],dark=[.034,.033,.031]
const brass=[.529,.307,.093],silver=[.522,.535,.487],ink=[.097,.087,.078]
const tint=(C,g)=>C.map(x=>x*g)
const narrow=[[0,.001,.641],[0,.016,.916],[.004,.019,1.129],
  [.008,.019],[.046,.012],[.051,.012,.793],[.054,.015],[.061,.014],[.065,.001,.677]]
const ogee=[[0,.001,.644],[0,.019],[.003,.022,1.133],[.008,.022],
  [.009,.019,.814],[.016,.019],[.019,.022,1.08],[.028,.018],
  [.037,.012],[.051,.011],[.055,.009,.761],[.058,.014],
  [.062,.016,1.116],[.068,.016],[.071,.013],[.071,.002,.68]]
const height=2.14

// A mitred three-sided frame. The long members terminate on the floor.
// The three boards share the exact diagonal on both ends of the lintel.
function casing(o,width,C,profile,M){
  const inset=profile.at(-1)[0],W=width*.5+inset-.024,H=height+inset-.026
  for(let i=1;i<profile.length;i++){
    const [a,b]=profile[i-1],[u,d,g=1]=profile[i]
    const len=Math.hypot(u-a,d-b)
    const x=(d-b)/len,y=(u-a)/len
    for(const s of [-1,0,1]){
      const n=s?[s*x,y,0]:[0,y,x]
      const N=s?5:3
      for(let j=0;j<=N;j++)for(let k=0;k<=1;k++){
        const t=k?u:a,X=W-t,h=H-t
        const coords=s?[s*X,k?d:b,j*h/N]:[X*(2*j/N-1),k?d:b,h]
        const v=o.put(coords,n,C,M,j/N,k,g)
        if(k&&j)o.quad(v-3,v-2,v-1,v)
      }
    }
  }
  for(const s of [-1,1]){
    // Plinth blocks receive the quarter-round shoe at the doorway.
    const u=s*(W-inset*.5)
    o.box(u,.015,.001,inset+.013,.039,.141,C,M)
    o.box(u,.019,.134,inset+.017,.039,.012,tint(C,1.028),M,.0028)
    o.panel(u,.0348,.014,inset+.01,.004,tint(C,.806),M)
    for(const z of [.221,1.921])o.disc(u+s*.019,.01924,z,.00114,tint(C,.717),M,7)
  }
}

// A metal carpet transition is screwed down over the edge of the
// sheet vinyl. There is no raised step in the operator's stride.
function saddle(o,width,wood){
  const colour=wood?brass:silver
  runMoulding(o,0,0,width-.055,[[.024,.002],[.021,.009],[.012,.013],
    [-.017,.012],[-.024,.009],[-.024,.001]],colour,370)
  for(const q of [-1,0,1])o.shelf(0,q*.009,.01317,width-.056,.0016,tint(colour,.581),367)
  const n=Math.floor((width-.136)/.256)
  for(let j=0;j<=n;j++){
    const x=(width-.134)*(j/n-.5)
    o.turn(x,0,.0124,[[.0041,0],[.0038,.0014],[0,.00183]],colour,370,7)
    o.shelf(x,0,.01433,.0047,.00081,ink)
  }
}

export function partitionPlan(room){
  const {home,posts,returning,side}=room.custom,p=room.profile
  if(p.complexity<.316||p.density<.112||home.note<.181)return null
  const {width,x,y}=posts[1]
  if(width>1.78)return null
  const finish=p.material==='paint'?'ivory':
    home.glass>.659?'fluted':home.glass<.162?'parquet':home.pattern>.531?'woodgrain':'ivory'
  const panels=finish==='parquet'?12:8
  const length=(width*.5-.028-.037)/panels
  const leaves=[]
  for(const s of [-1,1]){
    const leading=returning?s===side:s!==side
    const ratio=(.089+.035*home.pattern)*(leading?1.631+.752*p.disorder:.881)
    const step=length*ratio,B=Math.sqrt(length*length-step*step)
    const edge=width*.5-.037
    const tracks=Array.from({length:panels+1},(_,i)=>
      [s*(edge-step*i),i%2?.5*B:-.5*B])
    leaves.push({s,tracks,tip:Math.abs(tracks.at(-1)[0])-.031})
  }
  return {x,y,width,finish,leaves,length}
}

export const panelShader=`
  }
  if(kind==575){
    // Extruded woodgrain vinyl. A shallow reed follows the length of
    // each folding panel. The embossing is almost lost across the folds.
    vec3 surface=tex(patina,vec2(uv.x*2.961,uv.y*.581));
    vec3 scratches=tex(wear,plane*5.349);
    float rib=abs(fract(uv.x*9.)-.5);
    float sharp=1.-smoothstep(.043,.144,fwidth(uv.x));
    float tooth=sharp*line(rib-.329,.054);
    float worn=smoothstep(.531,.852,scratches.g)*upkeep.z;
    c=vec3(.811+.253*surface.g+.119*surface.b+.099*tooth-.083*worn-.118*muck);
    vec3 r=reflect(-v,normalize(n+.027*(surface.gbr-.524)));
    highlight(r,.159+.086*worn,.086+.034*tooth);
  }else if(kind==576){
    // Fluted translucent panels catch the light independently while the
    // open doorway behind them remains faintly visible through the ribs.
    float p=uv.x*12.56637*4.;
    float groove=cos(p)*(1.-smoothstep(.814,4.92,fwidth(p)));
    vec3 r=reflect(-v,normalize(n+.141*vec3(groove,.1*groove,0.)));
    float gleam=smoothstep(.11,.768,r.z);
    c=vec3(.617,.696,.717)*(.881+.19*groove+.068*finish.g-.081*muck);
    spec+=vec3(.016,.017,.021)*gleam;
    coverage=.418+.174*gleam+.093*groove+.157*(1.-facing);
    highlight(r,.077,.315);
`


// Seven joints and a centre latch for each half of a 61-inch opening.
// The straight distance between adjacent roller pins never changes.
// As the track spacing closes up the slats rotate around the PVC webs.
function foldingPartition(api,room,design,wood){
  const {x,y,width,finish,leaves,length}=design
  const painted=finish==='ivory'||finish==='fluted'
  const inlay=finish==='parquet',glazed=finish==='fluted'
  const C=painted?ivory:tint(wood,1.297),cap=tint(C,1.17)
  const M=painted?362:575
  const hinge=tint(C,.48)
  const pull=painted?brass:silver
  const o=fitting(api,x,y+.08)
  // Two lips enclose the roller groove. The pairs alternate around
  // its axis, so the opposite hinges sit in front of one another.
  o.box(0,0,2.073,width-.057,.047,.03,ink,367)
  for(const s of [-1,1])o.box(0,s*.029,2.058,width-.061,.013,.046,cap,M)
  for(const {s,tracks,tip} of leaves){
    o.box(s*(width*.5-.028),0,.017,.027,.107,2.062,C,M)
    for(let i=1;i<tracks.length;i++){
      const [u,d]=tracks[i-1],[U,D]=tracks[i]
      const [X,Y]=o.at((u+U)*.5,(d+D)*.5,0)
      const q=fitting(api,X,Y,(d-D)/length,(u-U)/length)
      const W=length-.003,z=.024,H=2.011
      if(glazed){
        // The tall, frosted insert floats within four narrow stiles.
        for(const f of [-1,1])q.box(f*(W/2-.006),0,z,.012,.008,H,C,M)
        for(const [a,b] of [[z,.231],[.977,.103],[1.936,z+H-1.936]]){
          q.box(0,0,a,W-.023,.008,b,C,M)
          q.panel(0,.0046,a+.013,W-.027,.004,tint(C,1.141),M)
        }
        for(const [a,b] of [[.255,.977],[1.08,1.936]]){
          for(let j=0;j<=1;j++)for(let k=0;k<=1;k++){
            const t=q.put([(W-.023)*(k-.5),0,j?b:a],[0,1,0],paint,576,k,j)
            if(j&&k)api.decal(t-3,t-2,t-1,t)
          }
        }
      }else{
        q.box(0,0,z,W,.005,H,C,M)
        for(const f of [-1,1])q.box(f*(W*.5-.004),0,z+.003,.0037,.008,H-.006,cap,M)
        if(inlay)for(let k=0;k<22;k++){
          const colour=tint(C,(i+k)%2?.603:1.161)
          for(const d of [-.0029,.0029])
            q.plane([-.5*W,d,z+.091*k],[W,0,0],[0,0,.089],[0,Math.sign(d),0],colour,575)
        }
      }
      o.bar([u,d,.026],[u,d,2.034],.0047,hinge,570,6)
      if(i%2===0){
        o.box(u,d*.5,2.026,.018,Math.abs(d)+.008,.012,ink,570)
        o.turn(u,0,2.034,[[.003,0],[.003,.027],[.007,.03],[.007,.038],[0,.039]],silver,370,7)
      }
    }
    const [u,d]=tracks.at(-1),q=s*(tip+.015)
    o.bar([u,d,.026],[u,d,2.034],.0047,hinge,570,6)
    o.box(q,0,.019,.032,.102,2.016,C,M,.003)
    o.box(q-s*.017,0,.031,.004,.083,1.998,hinge,570)
    o.panel(q,.0511,.049,.004,1.947,cap,M)
    for(const f of [-1,1]){
      const b=fitting(api,x,y+.08,0,-f)
      const v=q*f
      b.box(v,.055,.86,.021,.011,.197,tint(C,.683),M,.0024)
      for(const z of [.887,1.031]){
        nozzle(b,v,.062,z,[[.008,0],[.009,.003],[.006,.007],[.005,.023],[.007,.026],
          [.007,.03],[0,.031]],pull,31,9)
        b.disc(v,.0936,z,.0037,tint(pull,.686),31,9)
      }
      b.bar([v,.09,.887],[v,.09,1.031],.0058,pull,31,10)
    }
  }
}

function cornice(o,w,color,M,ornate){
  if(w<.127)return
  const profile=ornate?
    [[.001,0],[.016,0],[.02,.004],[.02,.019],[.027,.023],[.028,.028],
      [.022,.031,.718],[.026,.048],[.036,.068],[.053,.081],
      [.064,.082],[.068,.088],[.067,.096],[.077,.101],[.077,.116]]:
    [[.001,0],[.018,0],[.021,.003],[.021,.011],[.018,.014,.783],
      [.032,.037],[.062,.056],[.062,.069]]
  runMoulding(o,0,2.722-profile.at(-1)[1],w,profile,color,M)
}

export function householdTrim(api,room,wood){
  const {c,w,start,split,end,posts,home}=room.custom,p=room.profile
  const pale=p.material==='paint'||p.material==='yellow'||p.material!=='wood'&&home.casework>.616
  const trim=pale?ivory:tint(wood,1.314),M=pale?362:361
  const ornate=p.ornament>.429
  const edge=ornate?ogee:narrow
  const partition=partitionPlan(room)
  function doorway(o,back,width){
    casing(o,width,trim,edge,M)
    casing(back,width,trim,edge,M)
    // Inward returns cover both the paper cut edge and the toe of the
    // wall base. Bottom clearances follow the floor on either side.
    for(const s of [-1,1])o.box(s*(width*.5-.014),-.08,0,.038,.169,2.124,trim,M)
    o.box(0,-.08,2.098,width-.065,.166,.043,trim,M)
  }
  for(const [i,{x,y,width}] of posts.entries()){
    doorway(fitting(api,x,y),fitting(api,x,y+.16,0,1),width)
    if(i&&y>=split)saddle(fitting(api,x,i===1?y+.16:y),width,!pale)
  }
  if(partition)foldingPartition(api,room,partition,wood)
  // Continue the cove across the upper part of each wall, including the
  // course above the doorway. Leave the low corridor soffit untouched.
  const crown=pale?paint:tint(wood,1.234)
  const {rental,side}=room.custom
  if(rental){
    const center=c+side*(rental.right-rental.left)*.5,width=rental.right+rental.left
    for(const s of [-1,1]){
      cornice(fitting(api,c+s*w,(start+.16+split)*.5,-s,0),split-start-.16,crown,M,ornate)
      if(s===side&&rental.tiled)continue
      cornice(fitting(api,center+s*width*.5,(split+.16+end)*.5,-s,0),end-split-.16,crown,M,ornate)
    }
    for(const [y,n] of [[start+.16,1],[split,-1]])
      cornice(fitting(api,c,y,0,n),2*w,crown,M,ornate)
    if(rental.receiving)for(const n of [-1,1])
      cornice(fitting(api,c,rental.receiving.y+(n===1?.16:0),0,n),2*w,crown,M,ornate)
    if(rental.pocket){
      const {x,y,nx,width}=rental.pocket
      const o=fitting(api,x,y,nx,0),back=fitting(api,x-.16*nx,y,-nx,0)
      doorway(o,back,width)
      saddle(o,width,!pale)
      for(const n of [-1,1]){
        const face=fitting(api,x-(n<0?.16*nx:0),(split+.16+end)*.5,n*nx,0)
        cornice(face,end-split-.16,crown,M,ornate)
      }
    }
    const cross=[[split+.16,1],[end,-1]]
    if(rental.hatch)cross.push([rental.hatch.y,-1],[rental.hatch.y+.16,1])
    for(const [y,n] of cross)cornice(fitting(api,center,y,0,n),width,crown,M,ornate)
    return
  }
  for(const s of [-1,1])
    cornice(fitting(api,c+s*w,(start+.16+end)*.5,-s,0),end-start-.16,crown,M,ornate)
  for(const [y,n] of [[start+.16,1],[split,-1],[split+.16,1],[end,-1]])
    cornice(fitting(api,c,y,0,n),2*w,crown,M,ornate)
}

