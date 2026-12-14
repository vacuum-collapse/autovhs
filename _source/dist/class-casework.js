// Classroom cupboard, towel lockers and the low pigeonholes of a form
// room. The infill is local to each bay. Empty openings retain their backs
// when parallel rows are viewed through the observation glass.
import {schoolFitting,steel,tin,ink,seal,brass,tone,ash,ivory,cream,paper,deep} from './class-fit.js'
import {exerciseBooks} from './class-tables.js'
import {random} from './plan.js'

const spines=[[.144,.053,.041],[.089,.115,.104],[.042,.092,.13],[.393,.247,.081],
  [.269,.256,.218],[.139,.054,.043],[.093,.129,.19],[.179,.187,.117]]
function cubby(f,a,c,p,r){
  const {width:w,depth:d,height:h}=a
  const oak=tone(c.paint.desk,.824)
  const frame=tone(oak,.703)
  const n=Math.max(2,Math.floor(w/.361)),step=(w-.029)/n
  const pitch=(h-.102)/3
  f.block(0,.034,.052,w,.068,h-.064,645,tone(frame,.24),0,true)
  f.block(0,d*.462,.001,w-.079,d*.821,.091,645,frame,0,true)
  for(let i=0;i<=n;i++)f.block((i-.5*n)*step,d*.497,.077,.022,d*.993,h-.083,645,oak)
  for(let j=0;j<=3;j++)f.block(0,d*.5,.077+j*pitch,w,d,.025,645,oak)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    if(r()>p.clutter*.82+.117*p.density)continue
    const x=(i+.5-.5*n)*step,z=.102+j*pitch
    const load=r(),s=r()<.5?1:-1
    if(load<.31){
      const size=(step-.042)*(.72+.21*r())
      const col=[.469,.283,.148]
      f.block(x,d*.58,z,size,d*.627,.196,657,col,0,true)
      f.block(x,d*.584,z+.178,size+.007,d*.659,.026,657,tone(col,1.111),0,true)
      f.front(x,d*.896,z+.073,.131,.054,657,paper)
      f.front(x,d*.899,z+.086,.078,.013,644,ink)
    }else if(load<.633){
      let H=z
      const count=3+Math.floor(r()*6)
      for(let k=0;k<count;k++){
        const w=(step-.06)*(.632+.361*r()),h=.011+.013*r()
        const u=x+(r()-.5)*.043*p.disorder,v=d*.619+r()*.027*p.disorder
        const colour=spines[Math.floor(r()*spines.length)]
        f.block(u,v,H,w,d*.534,h,657,colour,0,true)
        f.front(u,v+.269*d,H+.003,w-.011,h-.006,657,paper)
        H+=h
      }
    }else{
      const width=.036+.013*r()
      const count=Math.floor((step-.041)/width*(.419+.577*r()))
      for(let k=0;k<count;k++){
        const u=x+s*(step*.5-.017-(k+.5)*width)
        const height=.187+.057*r(),v=d*(.87+.081*r())
        const col=spines[Math.floor(r()*spines.length)]
        f.block(u,v-.279*d,z,width-.002,d*.558,height,657,col,0,true)
        if(r()<.7){
          f.front(u,v+.001,z+height*.41,width-.009,.061,657,paper)
          f.front(u,v+.002,z+height*.473,width-.014,.004,657,ink)
        }
      }
    }
  }
  if(p.clutter>.374&&d>.266)exerciseBooks(f,w*.271,d*.51,h,r,p,3)
}

function tall(f,a,c,p,r){
  const {width:w,depth:d,height:h}=a
  const oak=tone(c.paint.desk,.816),frame=tone(oak,.472)
  f.block(0,d*.497,.013,w-.061,d*.887,.13,645,frame)
  f.block(0,d*.464,.095,w,d*.928,h-.109,645,frame,0,true)
  f.block(0,d*.511,h-.031,w+.018,d*1.038,.036,645,oak)
  const n=Math.max(2,Math.round(w/.429)),step=(w-.025)/n
  for(let i=0;i<n;i++){
    const x=(i+.5-.5*n)*step,s=i%2?-1:1
    const u=x+s*(step*.5-.053)
    f.block(x,d-.011,.112,step-.006,.022,h-.158,645,tone(oak,.832+.206*r()),0,true)
    f.block(u,d+.004,.889,.031,.011,.227,646,tin,0,true)
    f.rod([u,d+.033,.919],[u,d+.032,1.091],.008,646,brass,7)
    for(const z of [.924,1.089])f.rod([u,d,z],[u,d+.034,z],.007,646,brass,7)
    f.front(u,d+.012,.862,.008,.021,644,ink)
    if(i===n-1&&p.clutter>.269){
      f.front(x,d+.002,1.372,.144,.192,657,paper)
      f.label('BOOK LIST',x,d+.005,1.528,.011,ink,.11)
      for(let k=0;k<8;k++)f.front(x,d+.004,1.393+.013*k,.114,.0013,657,tin)
    }
  }
  if(r()<p.clutter){
    const x=-w*.213
    f.block(x,d*.5,h+.006,.353,d*.853,.158,657,[.398,.291,.156])
    f.block(x,d*.5,h+.157,.362,d*.89,.028,657,[.47,.371,.211])
    f.front(x,d*.927,h+.05,.131,.06,657,ivory)
    f.label('SUMMER',x,d*.93,h+.077,.013,ink,.106)
  }
}

export function personalLockers(f,w,d,h,c,start,full){
  const n=Math.max(2,Math.round(w/.337)),width=(w-.029)/n
  const body=c.paint.band
  f.block(0,d*.48,.004,w-.067,d*.87,.119,644,tone(body,.331),0,true)
  f.block(0,d*.41,.097,w,d*.823,h-.097,644,tone(body,.397),0,true)
  f.block(0,d*.502,h-.037,w+.016,d+.025,.031,644,tone(body,.881))
  const rows=full?2:1,step=(h-.161)/rows
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const u=(i+.5-.5*n)*width,z=.114+j*step,mat=tone(body,.747+.167*((i*7+j)%5)/4)
    f.block(u,d-.019,z,width-.009,.036,step-.01,644,mat,0,true)
    const at=z+step*.574
    f.front(u-width*.316,d+.001,at-.059,.057,.118,644,ink)
    f.block(u-width*.316,d+.008,at-.019,.034,.016,.034,646,steel,0,true)
    for(const y of full?[z+step-.11]:[z+.133,z+step-.122]){
      for(let k=0;k<4;k++){
        f.front(u,d+.001,y-k*.024,width*.57,.011,644,tone(mat,.171))
        f.front(u,d+.003,y+.006-k*.024,width*.584,.006,644,tone(mat,1.221))
      }
    }
    const label=z+step-.062
    f.front(u,d+.002,label-.016,.077,.031,646,steel)
    f.front(u,d+.004,label-.012,.067,.023,657,ivory)
    f.label(start+i+j*n,u,d+.006,label,.016,ink,.054)
  }
}

export function teachingCases(api,b,c,p){
  for(const a of b.cases){
    const f=schoolFitting(api,a),r=random(a.seed)
    const {width:w,depth:d,height:h}=a
    f.shadow(0,d*.54,.002,w+.231,d+.364,.417,.287)
    if(a.kind==='bins')personalLockers(f,w,d,h,c,b.number*3,true)
    else if(a.kind==='wardrobe')tall(f,a,c,p,r)
    else cubby(f,a,c,p,r)
  }
}

