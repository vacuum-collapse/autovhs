// An inserted preparation room, dimensioned from two existing corner
// planes. It carries a separate fluorescent strip and repeats the clock
// outside. The desk and pupil chair are visible through actual glazing.
import {random} from './plan.js'
import {localPoint} from './class-catalogue.js'
import {schoolFitting,ink,seal,tin,steel,cream,brass,ash,tone,ivory,paper,deep} from './class-fit.js'
import {schoolGlazing} from './class-doors.js'
import {schoolSeat} from './class-seat.js'
import {schoolClock} from './class-front.js'
import {exerciseBooks} from './class-tables.js'

function storeDoor(f,b,c){
  const scheme=c.paint
  const w=.874
  for(const s of [-1,1])f.block(w*.5*s,.024,.002,.058,.061,2.067,644,scheme.trim)
  f.block(0,.021,2.023,w+.058,.061,.082,644,scheme.trim)
  f.block(0,.016,.005,w-.046,.036,2.023,645,tone(ash,.807))
  f.front(0,.036,.043,w-.07,.182,646,tin)
  f.block(0,.051,1.176,.497,.031,.616,644,scheme.trim,0,true)
  f.front(0,.068,1.21,.427,.546,650,[.18,.203,.168])
  f.front(-.304,.038,.902,.066,.19,646,tin)
  f.rod([-.305,.042,1.033],[-.305,.098,1.033],.014,646,steel,6)
  f.rod([-.317,.098,1.033],[-.204,.098,1.033],.015,646,steel,6)
  const name={cook:'PANTRY',assembly:'PROJECTION',music:'MUSIC STORE',high:'PREPARATION',lesson:'STAFF'}[b.use]
  f.block(0,.046,1.835,.392,.018,.104,644,scheme.door,0,true)
  f.label(name,0,.057,1.884,.036,ivory,.338)
}
function sideCase(f,d,c,p,r){
  const x=.146,y=.317-d,oak=tone(c.paint.desk,.742)
  f.shadow(x,y,.002,1.612,.792,.386,.216)
  for(const s of [-1,1]){
    f.block(x+.614*s,y,.005,.041,.495,.702,645,oak)
    f.block(x+.614*s,y,.003,.055,.547,.037,644,ink)
  }
  f.block(x,y-.172,.247,1.203,.048,.449,645,tone(oak,.648))
  f.block(x,y,.699,1.358,.58,.046,645,oak,.005)
  if(p.density>.118){
    schoolSeat(f,c,{kind:'chair',tilt:.24*p.disorder,drop:r()},-.127,y+.578,false,false)
  }
  if(p.clutter>.18)exerciseBooks(f,x-.357,y-.006,.746,r,p)
  const u=x+.342
  f.block(u,y-.006,.746,.412,.261,.067,644,tin)
  for(let i=0;i<5;i++){
    const side=(r()-.5)*.021*p.disorder
    f.block(u+side,y-.018,.813+i*.013,.361,.237,.013,657,paper,0,true)
  }
  // Stacked wire in-tray. The top tier overhangs the lower by 31 mm.
  for(const s of [-1,1]){
    const a=u+s*.195
    f.rod([a,y-.11,.8],[a,y-.11,.931],.005,646,steel,5)
    f.rod([a,y+.119,.8],[a,y+.119,.931],.005,646,steel,5)
  }
  f.block(u,y-.038,.93,.411,.293,.012,646,tin)
  f.block(u,y-.038,.942,.363,.245,.023,657,cream)
}

export function teachingBooth(api,b,c,p){
  const box=b.booth
  const {w,depth:d,h,side}=box
  const f=schoolFitting(api,box),scheme=c.paint
  const [x,y]=f.to([side*w*.5,-d*.5,0]),[nx,ny]=f.axis([side,0,0])
  const g=schoolFitting(api,{x,y,nx,ny})
  const r=random(box.seed^0x558b2c)
  const band=tone(scheme.band,1.038)
  f.shadow(0,-.116,.0012,w+.219,.613,.372,.172)
  f.block(0,-.058,0,w,.116,1.089,644,band)
  f.block(0,-.058,2.067,w,.116,h-2.067,643,tone(scheme.wall,.941))
  f.block(0,-.563*d,h-.074,w,.874*d,.074,644,cream)
  f.block(0,.009,.001,w,.027,.114,644,scheme.trim)
  f.block(0,.018,h-.053,w+.117,.043,.051,644,scheme.trim)
  for(const s of [-1,1]){
    f.block(s*(w*.5-.057),-.058,1.08,.114,.117,.993,644,scheme.trim)
  }
  schoolGlazing(f,scheme,{lo:-w*.5+.086,hi:w*.5-.086,z:1.089,Z:2.067},false)
  // Butt the return behind the full width of the front. Bringing
  // both walls up to the face puts two paint layers on the same plane.
  g.block(side*.058,-.049,0,d-.116,.098,h,643,scheme.wall)
  g.front(side*.058,.0013,.008,d-.116,1.083,644,band)
  f.block(side*(w*.5-.019),.008,.102,.041,.019,h-.148,644,scheme.trim)
  g.block(-side*(d*.5-.019),.009,.102,.042,.022,h-.148,644,scheme.trim)
  g.block(0,.009,.001,d,.026,.117,644,scheme.trim)
  g.block(side*.003,.019,h-.053,d-.006,.04,.051,644,scheme.trim)
  storeDoor(g,b,c)
  // Repeated school clock in a second volume. Both hands follow the
  // school timetable, including a retreat during the clock scene.
  const clock={...localPoint(box,-w*.5+.391,-d+.105,1.734),nx:box.nx,ny:box.ny}
  schoolClock(api,{...b,clock,clockReach:0},c)
  const v=-d+.058
  f.block(.212,v,1.226,1.037,.041,.723,645,ash,0,true)
  f.front(.212,v+.023,1.243,.998,.686,657,paper)
  f.poster(b.use==='cook'?2:b.use==='music'?1:b.use==='assembly'?3:0,.212,v+.026,1.266,.955,.637)
  sideCase(f,d,c,p,r)
  f.block(0,-.469*d,h-.12,1.034,.201,.054,644,cream)
  for(const s of [-1,1]){
    const y=-.469*d+s*.064
    f.rod([-.49,y,h-.131],[.49,y,h-.131],.013,21,[1.527,1.371,1.112],7)
  }
}

