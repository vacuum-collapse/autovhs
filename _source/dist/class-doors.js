import {ink,tin,steel,seal,brass,schoolFitting,cream,ivory,tone,ash,deep} from './class-fit.js'
import {names} from './class-catalogue.js'

// Chamfered beads retain the glass on the steel-wire side of the door.
// Blocks are dimensioned from the visible face of the shutter.
function leaf(f,scheme,style,u,v,w,sign,hinge){
  const stops=style===3?ash:tone(scheme.trim,1.597)
  const colour=style===1?[.433,.197,.069]:style===3?[.32,.148,.054]:tone(scheme.door,1.486)
  const m=style%2?645:644
  f.block(u,v-.026,.023,w,.052,2.073,m,colour,.0067)
  const glass=style===0?w*.269:style===3?w*.644:w*.492
  const gap=style===3?.553:style===0?.81:.647
  const z=style===0?1.06:1.217
  const x=u+sign*(style===3?0:w*(style===0?.197:.064))
  f.front(x,v+.001,z-.018,glass+.038,gap+.036,644,seal)
  f.front(x,v+.003,z,glass,gap,650,[.133,.168,.143])
  for(const s of [-1,1]){
    f.block(x+.5*s*(glass+.029),v+.009,z-.034,.026,.023,gap+.068,m,stops,0,true)
    f.block(x,v+.009,z+(s>0?gap+.004:-.03),glass+.005,.022,.026,m,stops,0,true)
    f.front(x+glass*.5*s,v+.012,z,.005,gap,644,seal)
    for(const z1 of [z+.032,z+gap-.036]){
      f.front(x+.5*s*(glass+.029),v+.021,z1,.0065,.0065,646,tin)
    }
  }
  f.block(u,v+.002,.034,w-.024,.004,.182,646,tin,0,true)
  for(const t of [-1,1]){
    for(const level of [.046,.204]){
      f.front(u+t*(w*.5-.026),v+.005,level,.009,.009,646,steel)
    }
  }
  const pull=u+sign*(w*.5-.089)
  const material=style===1?brass:steel
  f.front(pull,v+.001,.878,.064,.208,644,seal)
  f.block(pull,v+.005,.882,.059,.009,.201,646,material,0,true)
  f.rod([pull,v+.009,1.021],[pull,v+.068,1.021],.019,646,material,8)
  f.rod([pull+sign*.012,v+.068,1.021],[pull-sign*.114,v+.068,1.021],.016,646,material,8)
  f.rod([pull-sign*.114,v+.068,1.021],[pull-sign*.12,v+.047,1.021],.016,646,material,8)
  f.front(pull,v+.011,.911,.018,.033,644,seal)
  for(const y of [.232,1.552,1.908]){
    const a=hinge
    f.rod([a,v-.018,y],[a,v-.018,y+.115],.012,646,material,6)
    f.front(a+sign*.018,v+.0017,y+.005,.034,.104,646,material)
  }
}
function number(f,scheme,c,door){
  const {width,number,use,open}=door,u=width*.5+.393
  const colour=c.style===2?[.038,.052,.082]:tone(scheme.door,.673)
  const paint=c.style%2?cream:[.817,.813,.726]
  const label=c.house+' '+number
  f.block(u,.015,1.581,.454,.034,.206,645,deep,0,true)
  f.block(u,.039,1.586,.461,.022,.202,644,paint,.008)
  f.front(u,.051,1.593,.446,.187,644,colour)
  f.label(label,u,.053,open?1.718:1.692,open?.084:.107,tone(ivory,1.326),.361,{tracking:.092})
  if(open){
    f.front(u,.052,1.651,.363,.003,644,cream)
    f.label(names[use],u,.054,1.624,.025,tone(ivory,1.62),.367,{font:'regular',tracking:.133})
  }
  for(const s of [-1,1])f.front(u+s*.209,.054,1.68,.008,.008,646,steel)
}
function frame(api,scheme,c,door){
  const f=schoolFitting(api,door),{x,y,nx,ny,open,width}=door
  const opposite=open?schoolFitting(api,{x:x-nx*.176,y:y-ny*.176,nx:-nx,ny:-ny}):null
  const r=width*.5,colour=tone(scheme.trim,1.411)
  for(const s of [-1,1]){
    const v=open?-.087:.021
    f.block(s*(r+.013),v,.005,.107,open?.244:.045,2.19,644,scheme.trim)
    f.block(s*(r+.038),.039,.005,.052,.022,2.231,644,colour,0,true)
    f.block(s*(r-.031),open?-.087:.027,.005,.034,open?.046:.039,2.11,644,scheme.trim)
    if(open){
      opposite.block(s*(r+.029),.043,.005,.081,.036,2.217,644,colour,0,true)
      const w=r-.075
      leaf(opposite,scheme,c.style,s*(r+.5*w-.006),.127,w,s,s*(r-.012))
    }
  }
  f.block(0,open?-.087:.022,2.102,width+.133,open?.244:.044,.12,644,scheme.trim)
  f.block(0,.039,2.182,width+.119,.027,.049,644,colour,0,true)
  if(open){
    // Full thick jamb, pressed rebate, linoleum strip and threshold.
    f.block(0,-.076,.0008,width-.067,.219,.009,645,[.234,.137,.063])
    f.block(0,-.059,.01,width-.087,.082,.004,646,steel)
    f.shadow(0,-.109,.002,width+.118,.541,.184,.236)
    f.block(0,-.085,2.088,width-.044,.036,.016,644,seal)
    opposite.block(0,.041,2.182,width+.135,.032,.051,644,colour,0,true)
  }else{
    f.front(0,.009,.004,width,2.118,644,seal)
    if(width<1.6)leaf(f,scheme,c.style,0,.063,width-.096,1,-r+.043)
    else for(const s of [-1,1]){
      const w=r-.051
      leaf(f,scheme,c.style,s*(.5*w+.003),.064,w,-s,s*(r-.048))
    }
  }
  number(f,scheme,c,door)
}

export function schoolGlazing(f,scheme,aperture,fanlight){
  const {lo,hi,z,Z}=aperture
  const w=hi-lo,h=Z-z,x=(lo+hi)*.5
  const {api}=f,n=Math.max(1,Math.round(w/(fanlight?.923:.797)))
  const frame=tone(scheme.trim,1.123)
  for(const s of [-1,1]){
    f.block(x+s*w*.5,-.088,z-.032,.064,.216,h+.064,644,frame)
    f.block(x,-.088,s<0?z-.025:Z-.027,w-.063,.217,.053,644,frame)
  }
  for(let i=0;i<n;i++){
    const u=lo+w*i/n
    if(i)f.block(u,-.089,z,.041,.161,h,644,frame)
    const len=w/n
    // A real paint lip and putty rebate on both faces. When a blank
    // corridor is behind the pane the grazing brass stays in view.
    for(const s of [-1,1]){
      const v=-.09+s*.018
      for(const a of [-1,1]){
        const left=u+(a<0?.035:len-.035)
        f.block(left,v,z+.026,.011,.029,h-.064,644,tone(frame,.711))
        f.block(u+len*.5,v,a>0?Z-.064:z+.023,len-.076,.031,.011,644,tone(frame,.907))
      }
    }
    if(!fanlight){
      const U=u+len-.087
      f.block(U,-.014,z+.036,.076,.022,.029,646,tin,0,true)
      f.rod([U-.018,-.003,z+.051],[U+.023,.037,z+.067],.008,646,brass,6)
    }
    let k
    for(const j of [0,1])for(const a of [0,1]){
      const p=f.to([u+a*w/n,-.09,z+j*h])
      k=api.vert(p,f.frontN,650,3+a,j,[.161,.177,.167])
    }
    api.decal(k-3,k-2,k-1,k)
  }
  if(!fanlight){
    f.block(x,-.089,z-.044,w+.16,.284,.037,645,ash)
    f.block(x,-.088,Z-.042,w,.072,.013,644,tone(scheme.band,1.37))
  }
}

export function teachingDoors(room,api){
  const c=room.custom
  for(const door of c.doors)frame(api,c.paint,c,door)
  for(const panel of c.panels)if(panel.open){
    const f=schoolFitting(api,panel)
    const w=panel.width*.5
    if(panel.transom)schoolGlazing(f,c.paint,{lo:-w,hi:w,z:2.273,Z:2.593},true)
    if(panel.window)schoolGlazing(f,c.paint,panel.window,false)
  }
}

