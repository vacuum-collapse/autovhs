// Converted apartment buildings. The salle d'attente can be on either
// side of the paired salons. All dimensions include the marble deck.
import {random,roundPath} from './plan.js'
import {salonGrid} from './salon-grid.js'

const {min,max,abs,sin,exp}=Math
const clip=u=>max(0,min(1,u))
const ease=(t,a,b)=>(t=clip((t-a)/(b-a)),t*t*(3-2*t))
const pulse=(t,a,b,s)=>ease(t,a,a+s)*ease(-t,-b,-b+s)
export function salonWing(profile){
  const r=random(profile.seed^0x87343012)
  const {complexity=.56,weirdness=.5,scale=.51}=profile
  if(profile.classic||r()>=.248+.262*complexity+.096*weirdness)return null
  const before=r()<.692
  const add=4.8*(3+Number(r()<.054+.284*scale+.34*complexity))
  return {before,add}
}

export function salonSize(profile){
  const wing=salonWing(profile),grid=salonGrid(profile,wing)
  if(grid)return [22,grid.depth]
  return [wing?21:18,32.4+(wing?.add||0)]
}

export function carMotion(age,secondary=false){
  const a=secondary?1.07:.282,b=secondary?4.27:2.72,t=max(0,age-b)
  return 3.12*(secondary?ease(age,a,b):1-ease(age,a,b))+
    (secondary?1:-1)*.0145*sin(28.6*t)*exp(-9.2*t)
}

export function gateMotion(age){
  const t=max(0,age-4.78)
  return .907*ease(age,3.11,4.78)+.0123*sin(32*t)*exp(-10*t)
}

export function arrangeLanding(ctx,wing,x,start,end,wall,node,aim){
  const r=random(ctx.key^0x618cef09),{complexity,ornament}=ctx
  const before=wing.before,sign=abs(x)>3?-Math.sign(x):r()<.5?1:-1
  const span=end-start
  const split=min(12.81,max(8.76,span*(.426+.092*r())+1.062))
  const middle=start+split
  const twins=r()<.199+.68*complexity
  const marble=r()<.287+.558*ornament
  const openSide=r()<.162+.636*complexity
  const out=4.98+.84*r()+.907*complexity+(twins?.76:0)
  const flank=4.87+1.183*r()
  const left=x-(sign>0?flank:out),right=x+(sign>0?out:flank)
  const port=x-sign*(2.373+.638*r()),gate=1.013+.238*r()
  const elbow=min(1,(span-split)/10)
  const ow=2.946+.932*r()+.687*elbow
  const bend=r()<.304+.388*complexity
  const ox=bend?port:(x+port)*.5
  const otherLeft=min(x-2.041,ox-ow),otherRight=max(x+2.041,ox+ow)
  const n=r()>.211+.723*complexity?0:2+Math.floor(4*(.59*r()+.41*complexity))
  const tread=.305+r()*.041,rise=.147+.024*r()
  const base=n*rise,height=base+6.567+.869*r(),otherHeight=base+3.377+.83*r()
  const lifts=[]
  const firstX=x+sign*(.762+.458*r()),y=middle-1.715
  for(let i=0;i<1+Number(twins);i++){
    lifts.push({x:firstX+i*sign*1.956,y,z:base,sign,secondary:!!i,
      moving:!i||r()<.237+.612*ctx.weirdness,number:2+2*Math.floor(4*r())+i})
  }
  const lamp=[(left+right)*.5,start+split*.394]
  const window=(height+base)*.5+1.208
  const stair=n===0?[]:[
    {x,y:start+1.064+r()*.32,nx:0,ny:-1,rise,count:n,tread},
    {x:port,y:middle+1.616+r()*.426,nx:0,ny:-1,rise:-rise,count:n,tread}
  ]
  const top=middle-2.552
  const sideStair=openSide&&top-(stair[0]?.y??start+.481)>n*.34+3.764
  const columns=[port+sign*(gate+.36),port-sign*(gate+.28)]
  const third=lifts.at(-1).x+sign*1.194
  if(!sideStair||abs(third-x)<out-1.863)columns.push(third)
  const watch=y-2.724-.777*r()
  const last=bend?end-2.016:middle+(end-middle)*.624
  const second=middle+.28
  const cue={type:'palier',sign,x,y:watch,atX:firstX,atY:y,z:base+1.625,
    other:twins&&lifts[1].moving?lifts[1].x:null,start:before?200:400}
  const index=Math.floor(3*r()),veil=r(),carpet=r(),sky=r()
  const landing=ctx.landings={start,end,before,sign,x,middle,second,left,right,base,
    height,otherHeight,otherLeft,otherRight,port,gate,sideStair,twins,marble,bend,
    lamp,window,stair,lifts,cue,index,veil,carpet,sky,columns,top}
  const wallX=sign>0?otherLeft:otherRight,clear=abs(wallX-x)-1.626
  if(ctx.density>.114&&clear>1.433){
    landing.mail={x:(wallX+x-sign*1.483)*.5,y:end,z:1.324,
      count:min(5,Math.floor((clear-.563)/.294)),cream:index===1,odd:veil<ctx.weirdness*.836}
  }
  const glass={region:[left,start,right,middle],point:[firstX,y+1.445,base+2.942],normal:[0,-1,0],
    width:1.074,height:4.198,coating:'silver'}
  // A cabin without a rear window holds the image of the next bureau.
  // The pane is tall enough for the mirror at both stopping positions.
  if(veil<.046+.915*ctx.weirdness&&ctx.desks.length){
    const desk=ctx.desks[before?0:1]
    glass.borrow={kind:'salon',source:before?0:1,normal:[0,1,0],
      point:[desk.x-.416,desk.y-2.864,2.911],after:cue.start+1.907}
  }
  ctx.mirrors=[glass]
  ctx.walkMargin=.277
  ctx.stops.push(cue)
  if(stair.length)ctx.steps=stair
  const around=(l,r,s,e,H)=>{
    wall(l-.216,s,l,e,0,H);wall(r,s,r+.216,e,0,H)
  }
  around(left,right,start,middle,height)
  around(otherLeft,otherRight,second,end,otherHeight)
  const through=(l,r,X,a,b,w,h,H)=>{
    wall(l,a,X-w,b,0,H);wall(X+w,a,r,b,0,H)
    wall(X-w,a,X+w,b,h,H)
  }
  // The door into the next salon has the timber jamb of its own.
  // Widen the stone returns without placing a second wall in the gap.
  if(before)through(left,right,x,0,start,1.2,2.25,height)
  else through(otherLeft,otherRight,x,end,end+.16,1.2,2.25,otherHeight)
  through(min(left,otherLeft),max(right,otherRight),port,middle,second,gate,base+2.707,height)
  for(const p of lifts){
    for(const s of [-1,1])wall(p.x+s*.788,y,p.x+s*.856,middle,0,height)
  }
  for(const u of columns)wall(u-.041,top+.136,u+.041,top+.218,base,base+2.937)
  // The landing by the stacked stone window is reached by the main
  // stair. The porter's flight in the far lobby returns to parquet level.
  node(x,watch+.913,.85)
  node(port,watch+.913,1.03)
  node(port,last,1.13)
  node(x,last,1.07)
  aim(firstX,y)
  const emit=(...a)=>ctx.practicals.push(a)
  emit(...lamp,base+3.807,3.49,1.237,.988,.721,.614,.6)
  const sunlight=(ctx.day?3.77:1.923)*(1.08-.394*sky)
  for(const k of [.261,.693])emit(sign>0?left+.257:right-.257,start+split*k,window,
    sunlight,...(ctx.day?[.721,.864,1.131]:[.441,.667,1.258]),.204,.953)
  for(const k of [.23,.745])emit((otherLeft+otherRight)*.5,second+(end-second)*k,otherHeight-.839,
    1.503,1.239,.986,.671,.351,.351)
  for(const p of lifts){
    emit(p.x,p.y-.198,base+2.612,.532,1.269,.914,.493,.213,.17)
  }
  emit(port,middle-.686,base+2.452,.756,1.069,.991,.815,.18,.18)
  emit(sign>0?right-.254:left+.254,start+split*.668,base+4.66,1.58,1.177,.941,.659,.276,.301)
  if(landing.mail){
    const m=landing.mail
    emit(m.x,m.y-.36,2.185,.477,1.123,1.02,.776,.396,.076)
  }
  return landing
}

// The common stair routine works in walker arclength. Project every
// nosing onto the actual fillet, even on a short return flight.
export function landingSteps(ctx,points){
  if(!ctx.steps)return
  const {path}=roundPath(points)
  const find=y=>{
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      if(a.y<=y&&b.y>=y&&b.y>a.y)return a.s+(b.s-a.s)*(y-a.y)/(b.y-a.y)
    }
    return Infinity
  }
  for(const q of ctx.steps){
    q.marks=Array.from({length:q.count},(_,i)=>find(q.y+q.tread*i))
    q.s=q.marks[0]
  }
}

export function attendLift(out,q,age,d,weight,mild){
  // The pointer crosses three floors while a shorter car moves above
  // its gate. Hold the frame when the two floor levels disagree.
  const second=q.other==null?0:pulse(age,1.119,2.716,.598)
  const lift=age<0?0:pulse(age,.006,2.609,.714)
  const inspect=pulse(age,3.47,6.401,.748)
  const low=pulse(age,2.42,3.733,.552)
  const zoom=(mild?.346:.738)*lift+(.384+.403*inspect)*inspect
  return {...out,atX:q.atX+((q.other??q.atX)-q.atX)*.713*second,
    atY:q.atY+.572*inspect,Z:q.z+.875*lift-.318*low-.376*inspect,
    type:q.type,sign:q.sign,weight:weight*(age<0?ease(d,4.1,1.478):1),
    lean:.184*inspect,kick:.016*pulse(age,2.816,3.064,.108),
    lower:.062*low,zoom,hush:.764*pulse(age,.023,6.207,.548)}
}


// A passing look across the second landing. Ease the lens off the
// slips as the operator turns away and crosses the office threshold.
export function attendBoxes(out,a,[x,y]){
  const m=a.mail,d=m.y-y
  const w=pulse(d,1.76,4.976,1.019)*ease(Math.abs(x-m.x),3.787,2.646)
  if(!w)return out
  return {...out,type:'courrier',atX:m.x-.221*a.sign,atY:m.y-.374,Z:m.z+.047,
    weight:.996*w,zoom:w*(m.odd?1.32:.58),lean:.105*w,kick:0,lower:0,
    hush:.466*w,sign:-a.sign}
}
