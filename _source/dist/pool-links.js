// The high water hall can continue behind the old end wall. A first
// cross-aisle gives onto a long basin, a row of short training tanks, or
// paired lanes with a second passage going back towards the old baths.
// All X stations are pitched from the last arch of the original arcade.
import {railPipe} from './pool-shell.js'
const {min,max,sin,cos,PI,floor}=Math
const deck=.205,both=[-1,1]

export function linkBasins(ctx,r,c,bath,vault){
  const {depth,profile:p,W,wall}=ctx
  const {B,sign,pitch,basins,wet,wash}=c
  const far=basins[1].a
  // Leave the final pair of arcade bays for the changing room. Every
  // route returns on the B axis in time to visit the original telephone.
  const S=far+8.321+2.331*r(501),Y=depth-7.873-1.1*r(502)
  const side=r(503)<.472?sign:-sign,room=d=>W-2.102-B*d
  const wide=room(side)>=2*pitch||room(-side)>=2*pitch
  const paired=wide&&r(504)<.257+.492*p.complexity
  const step=paired||wide&&r(505)<.524?2:1
  const dir=room(side)>=step*pitch?side:-side
  const C=B+dir*pitch,D=B+dir*step*pitch
  const pad=paired?2.489:1.308+.302*r(506)
  const a=S+pad,b=Y-1.329
  const relay=!paired&&b-a>7.624&&r(507)<.38+.456*p.complexity
  const cut=p.weirdness>.125&&r(508)<.147+.544*p.weirdness+.399*p.decoherence
  const links={B,C,D,S,Y,a,b,dir,pad,paired,relay,cut,legs:[],tanks:[]}

  // The foot wash is always the last wet rectangle. It has a ramp
  // rather than a vertical liner, so never address it as a basin.
  const trough=wash?wet.pop():null
  for(const [i,tank] of basins.entries()){
    if(tank.a!==far)continue
    tank.b=wet[i][3]=S-pad
  }
  function tank(u,v,lo,hi){
    const l=min(u,v)+1.126,h=max(u,v)-1.126
    const n=links.tanks.length
    const d=[.8,1,1.2,1.6][floor(4*r(512+n))]
    const q=bath(l,h,lo,hi,d)
    q.block=1+Math.floor(4*r(518))+n
    links.tanks.push(q)
    return q
  }
  if(paired){
    const u=tank(B,C,a,b),v=tank(C,D,a,b-.946*r(516))
    const x=B+dir*1.519,X=C-dir*.375
    const h=deck+1.037+.785*r(517)
    links.partition={x:min(x,X),X:max(x,X),y:S,h}
    wall(x,S-.125,X,S+.125,deck,h)
    // Go by the outer wall first. The inner return has a different
    // horizon even where the two paths follow the same cross aisle.
    links.legs.push([B,S-1.164],[D,S-1.164],[D,Y],[C,Y],[C,S+1.164],[B,S+1.164])
    links.end=r(519)<.5?u:v
  }else{
    if(relay){
      const offset=step>1?C:B
      const mid=a+3.713+(b-a-7.426)*r(520)
      tank(offset,D,a,mid-.781)
      links.end=tank(B,D,mid+.781,b)
      links.break=mid
    }else links.end=tank(B,D,a,b)
    links.legs.push([B,S],[D,S],[D,Y],[B,Y])
  }
  if(trough)wet.push(trough)

  // New arches always clear *all* through lanes. Skip them on the
  // shorter tank if there is no space before its end fittings.
  const rows=r(521)<.4+.373*p.complexity
  if(rows){
    if(relay)vault(links.break-.364,B,true)
    else if(b-a>6.227)vault(a+1.862,B,true)
    if(!relay&&b-a>10.047&&r(523)<.188+.581*p.complexity)vault(a+5.545,B,true)
  }
  const last=links.end
  const fit=q=>!c.piers.some(f=>f[1]<q.a+1.492&&f[3]>q.a-.52)
  links.pennants=links.tanks.filter(q=>fit(q)&&q.b-q.a>3.74&&r(524+q.block)<.237+.67*p.density)
  if(cut){
    // This lane now ends on its side. The turned handrails hang above
    // the water, with their original anchors in the new tiled wall.
    const {l,r:h}=last,y=last.b+.047
    wall(l,y,h,y+.169,deck,2.733)
  }
  if(!paired&&!relay&&r(536)<.446+.272*p.density){
    const q=links.tanks[0]
    c.ladders.push({x:(q.l+q.r)*.5,y:q.a,dir:1,d:q.d})
  }

  return links
}

export function joinHall(c,exit,{wall,W,depth,entry}){
  const k=c.links
  // Large sections supply their own perimeter and doors. Match the
  // original 2.61 m opening at the join to the stairs.
  function door(x,y,h){
    wall(-W,y,x-1.305,y+.158)
    wall(x+1.305,y,W,y+.158)
    wall(x-1.305,y,x+1.305,y+.158,h,2.76)
  }
  door(entry,0,2.312)
  wall(-W-.283,0,-W,depth)
  wall(W,0,W+.283,depth)
  door(exit,depth-.158,2.297)
  // Include edges, fixtures, and wet margins in the same survey used
  // by a sprint. The shallow foot wash stays available to both feet.
  c.walkMargin=.391
  const blocks=c.walkBlocks=[]
  function keep(l,a,r,b){blocks.push({x:min(l,r),y:a,X:max(l,r),Y:b})}
  for(const q of c.basins)keep(q.l,q.a,q.r,q.b)
  if(c.island){
    const q=c.island
    keep(q.l,q.a,q.r,q.b)
  }
  if(c.gallery){
    const q=c.gallery
    keep(q.x,q.a,q.x-q.dir*q.width,q.b)
  }
  if(c.ring){
    const q=c.ring
    keep(q.x-.441,q.y-.418,q.x+.441,q.y+.437)
  }
  for(const q of [...c.ladders,...c.steps]){
    const w=q.width?q.width*.5:.356
    keep(q.x-w,q.y-.351,q.x+w,q.y+.326)
  }
  if(c.wash)for(const x of [c.wash.l,c.wash.r])keep(x-.079,c.wash.a,x+.079,c.wash.b)
  if(c.court){
    const {x,a,b}=c.court
    for(const s of both)keep(x+1.13*s,a,x+2*s,b)
  }
  for(const q of k.tanks){
    if(q===k.end&&k.cut)continue
    const x=(q.l+q.r)*.5
    keep(x-.375,q.b-.096,x+.375,q.b+.612)
  }
  for(const q of k.pennants)for(const x of [q.l-.137,q.r+.137])keep(x-.081,q.a+.776,x+.081,q.a+.939)
}

const ice=[.891,.878,.762],blue=[.016,.082,.182],red=[.789,.087,.033]
const tin=[.957,.924,.887],grey=[.183,.211,.228],black=[.015,.026,.031]
const brass=[.633,.482,.149]
function pennants(g,q){
  const y=q.a+.857
  const x=q.l-.137,X=q.r+.137
  const n=Math.max(5,Math.round((X-x)/.321))
  for(const u of [x,X]){
    g.rod([u,y,deck],[u,y,2.455],.024,tin,43,9)
    g.rod([u,y,.21],[u,y,.284],.054,grey,43,9)
    g.rod([u,y,2.416],[u,y,2.473],.038,black,20,9)
    g.spot(u,y,deck+.002,.28,.249)
  }
  const point=t=>[x+t*(X-x),y+.041*Math.sin(PI*t),2.423-.5*t*(1-t)]
  for(let i=0;i<n;i++){
    const a=point(i/n),b=point((i+1)/n),p=point((i+.5)/n)
    g.rod(a,b,.0067,grey,43,5)
    const col=(i+q.block)%2?ice:q.block%2?red:blue
    const u=point((i+.056)/n),v=point((i+.944)/n)
    const end=[p[0]+.022,p[1]+.077*Math.sin(i+.21),p[2]-.271]
    g.surface(u,v,end,end,[0,-1,0],543,col,.7)
    g.rod(u,v,.011,col,543,5)
  }
}

// A numbered take-off platform. Stainless grip, slotted tread, and a
// contrasting vitreous lane number repeated on all four cheeks.
function platform(g,q){
  const f=g.frame((q.l+q.r)*.5,q.b+.263,deck,0)
  const {teal,ink}=g.palette,col=q.block%2?teal:ink
  f.spot(0,0,.002,1.136,.962)
  f.block(0,.01,.021,.41,.427,.042,grey,43)
  f.block(0,0,.241,.374,.387,.421,ice,540)
  f.block(0,0,.455,.661,.618,.068,ice,543)
  f.rect(0,0,.49,.633,.591,col,543)
  for(let i=-6;i<=6;i++)f.rect(0,.042*i,.493,.607,.011,ice,543)
  for(let j=0;j<4;j++){
    const k=f.rel(0,0,0,PI*j*.5)
    k.card(0,-.196,.224,.299,.307,col,543)
    k.label(String(q.block),0,-.197,.226,.237,ice,.213)
  }
  for(const s of both){
    f.rod([s*.241,-.251,.436],[s*.241,-.316,.206],.016,tin,43,7)
    f.rod([s*.241,-.316,.206],[s*.241,-.381,.206],.016,tin,43,7)
  }
  f.rod([-.255,-.381,.206],[.255,-.381,.206],.016,tin,43,9)
}

function overturned(g,q){
  const x=(q.l+q.r)*.5,y=q.b+.047,w=q.r-q.l
  const f=g.frame(x,y,0,0),{teal,ink}=g.palette
  // The blue bed stripe climbs the end wall past the old water level.
  f.panel(0,-.002,1.349,.212,2.294,blue,540)
  f.panel(0,-.003,2.401,1.108,.187,blue,540)
  for(const s of both){
    f.panel(s*(w*.5-.041),-.004,1.47,.081,2.523,teal,540)
    f.panel(s*(w*.5-.117),-.004,1.47,.02,2.523,ink,540)
    const u=s*.279
    // Roll the whole ladder onto the tiled face. Curves, sockets and
    // every rung still share the same local datum.
    const points=[[u,0,2.123]]
    for(let i=0;i<=12;i++){
      const a=i*PI/12
      points.push([u,-.57-.174*sin(a),1.949+.174*cos(a)])
    }
    points.push([u,-1.993,1.775],[u,-2.059,1.717],[u,-2.059,1.477])
    railPipe(f,points,.023,12)
    f.rod([u,.001,2.123],[u,-.028,2.123],.071,tin,43,12)
    f.rod([u,-.025,2.123],[u,-.057,2.123],.034,tin,43,12)
    for(const d of both)f.disc(u+d*.051,-.03,2.123,.007,brass,43,7)
  }
  for(let i=0;i<6;i++){
    const v=-.58-.258*i
    f.block(0,v,1.775,.56,.091,.042,tin,43)
    f.rect(0,v,1.798,.548,.079,black)
    for(const s of both)f.rod([s*.279,v+.086,1.775],[s*.279,v-.086,1.775],.03,grey,43,7)
  }
  f.panel(0,-.005,.741,.478,.318,ice,543)
  f.label(q.d.toFixed(1)+' m',0,-.006,.742,.138,blue,.423)
}

export function linkFittings(g){
  const k=g.c.links
  if(!k)return
  for(const {x,y,z,X,Y,Z} of g.room.walls)
    if(X-x>.0001&&Y-y>.0001)g.api.box(x,y,z,X,Y,Z,22,.264)
  const {teal,ink}=g.palette
  if(k.partition){
    const {x,X,y,h}=k.partition
    const w=X-x
    g.block((x+X)*.5,y,h+.027,w+.042,.295,.054,teal,540)
    for(const s of both){
      const f=g.frame((x+X)*.5,y-.126*s,h-.242,s===1?0:PI)
      f.panel(0,-.003,0,w,.327,ink,540)
      const title=['GALA','TEACHING','BATHING','MEMBERS'][g.profile.edition??0]
      f.label(title,0,-.005,.028,.146,ice,w-.281)
      f.card(0,-.005,-.098,w-.121,.013,ice)
    }
  }
  for(const q of k.pennants)pennants(g,q)
  for(const q of k.tanks){
    if(q===k.end&&k.cut)overturned(g,q)
    else platform(g,q)
  }
}
