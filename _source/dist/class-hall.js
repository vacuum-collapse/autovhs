import {random} from './plan.js'
import {names} from './class-catalogue.js'
import {personalLockers} from './class-casework.js'
import {schoolFitting,ink,seal,cream,steel,tin,paper,ash,hues,tone,ivory,brass} from './class-fit.js'

// Timetables and pointers are filled from real room names and numbers.
// A returning observer can read the original sign a second time.
function calendar(f,x,y,z,w,c){
  const h=w*1.261
  f.front(x,y,z,w,h,657,paper)
  f.label('SUMMER TERM',x,y+.002,z+h*.874,h*.072,ink,w*.84,{font:'serif',tracking:.059})
  f.label('PRACTICAL CLASSES',x,y+.002,z+h*.788,h*.031,ink,w*.846)
  const row=h*.097
  for(let i=0;i<=5;i++){
    const at=z+h*.69-row*i
    f.front(x,y+.002,at,w*.847,h*.004,657,tin)
    if(i>=c.visit.length)continue
    const b=c.blocks[c.visit[i]]
    f.label(names[b.use],x-.086*w,y+.003,at-.5*row,h*.032,ink,w*.581,{font:'regular'})
    f.label(c.house+b.number,x+.318*w,y+.003,at-.5*row,h*.037,ink,w*.146)
  }
  f.front(x+.207*w,y+.002,z+h*.206,w*.004,h*.484,657,tin)
  for(const s of [-1,1])f.front(x+s*w*.452,y+.003,z+h*.95,.011,.011,646,brass)
}

function notice(f,site,c,p,r,index){
  const width=Math.min(2.177,site.w),h=Math.min(.91,width*.746),z=1.678-h*.5
  const board=c.style===0||c.style===2?[.066,.128,.123]:[.293,.146,.066]
  f.block(0,.041,z-.024,width+.039,.054,h+.053,645,ash,0,true)
  f.front(0,.07,z,width,h,651,board)
  for(const s of [-1,1]){
    f.block(s*width*.5,.071,z-.02,.029,.026,h+.039,645,ash,0,true)
    f.block(0,.071,z+(s>0?h-.007:-.015),width,.024,.021,645,ash,0,true)
  }
  const span=Math.min(width*.533,h*1.143)
  const x=-width*.214
  f.front(x,.071,z+h*.45-span/3-.01,span+.025,span/1.5+.018,657,ivory)
  f.poster(index%2?0:3,x,.073,z+h*.45-span/3,span,span/1.5)
  for(const s of [-1,1])for(const a of [-1,1]){
    f.front(x+s*(span*.5-.016),.075,z+h*.45+a*(span/3-.017),.011,.011,646,brass)
  }
  const w=Math.min(width*.239,.369)
  calendar(f,width*.237,.075,z+h*.826-w*1.261,w,c)
  if(p.clutter>.417&&width>1.3){
    const x=width*.389,y=z+h*.093
    f.front(x,.078,y,.216,.306,657,[.631,.663,.542])
    for(let i=0;i<6;i++)f.front(x,.081,y+.027+i*.024,.172,.0014,657,tin)
    f.label('DUTY ROTA',x,.081,y+.217,.017,ink,.177)
    f.front(x,.084,y+.274,.011,.011,646,brass)
  }
}

function arrow(f,s){
  f.front(s,.043,1.826,.117,.013,644,cream)
  const k=Math.sign(s)
  for(const t of [-1,1]){
    f.face([s+.041*k,.044,1.83],[.017*k,0,0],[-.046*k,0,t*.043],[0,1,0],644,cream)
  }
}
function pointer(f,site,c){
  const {toward:s,destination,number}=site.target
  const width=Math.min(site.w,.857)
  f.block(0,.019,1.748,width,.038,.163,644,c.paint.door,.006)
  f.front(0,.04,1.766,width-.029,.003,646,steel)
  f.label(names[destination]+'    '+c.house+number,-.079*s,.043,1.832,.047,ivory,width-.224)
  arrow(f,s*(width*.5-.093))
}

function pins(f,site,c,p,r){
  const n=Math.max(3,Math.floor(site.w/.232)),span=n*.212
  f.block(0,.024,1.422,span,.044,.089,645,ash,0,true)
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*.212
    f.block(u,.051,1.441,.029,.012,.059,646,tin,0,true)
    f.rod([u,.052,1.478],[u,.112,1.562],.007,646,steel,6)
    f.rod([u,.064,1.463],[u,.103,1.447],.008,646,tin,6)
    f.rod([u,.103,1.447],[u,.112,1.462],.009,646,tin,6)
    f.front(u,.024,1.553,.071,.033,657,cream)
    f.label(c.house+(11+i),u,.026,1.571,.016,ink,.064)
  }
  if(r()<p.clutter*.731){
    const i=Math.floor(r()*n),x=(i+.5-n*.5)*.212
    const shade=hues[(c.style+2)%4].door
    // A folded wool scarf, one end tucked over the peg. The two tails
    // differ in length, with a proper return to the hook at the top.
    for(const t of [-1,1]){
      const row=[[.104,1.548],[.114,1.491],[.139,1.314],[.123,.932+t*.063],[.128,.801+t*.063]]
      for(let j=1;j<row.length;j++){
        const [a,z]=row[j-1],[b,Z]=row[j]
        f.face([x+t*.046-.041,a,z],[.082,0,0],[0,b-a,Z-z],[0,1,0],651,shade)
      }
      f.front(x+t*.046,.129,.822+t*.063,.082,.026,651,cream)
    }
  }
}
export function schoolHall(api,c,p){
  let count=0
  for(const site of c.displays){
    const f=schoolFitting(api,site),r=random(site.seed)
    if(site.kind==='board')notice(f,site,c,p,r,count++)
    else if(site.kind==='pointer')pointer(f,site,c)
    else if(site.kind==='cabinets'){
      f.shadow(0,.071,.001,site.w+.247,.386,.328,.318)
      personalLockers(f,site.w,.148,1.904,c,c.blocks[site.block].number*4,false)
    }else pins(f,site,c,p,r)
  }
}

