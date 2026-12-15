import {personalLockers} from './class-casework.js'
import {schoolFitting,cream,ivory,steel,tin,ash,deep,ink,tone} from './class-fit.js'

const {min,ceil,floor}=Math
function streetLight(f,site,top){
  const {sill:z,tint,level,w}=site
  const height=top-z-.246,panes=ceil(w/.813),step=(w-.081)/panes
  const wood=level>1.153?cream:deep
  f.block(0,.047,z,w,.092,height,644,ink,0,true)
  for(let i=0;i<panes;i++){
    const u=(i+.5-panes*.5)*step
    f.api.face(f.to([u-step*.5+.02,.097,z+.041]),f.axis([step-.04,0,0]),
      [0,0,height-.082],f.frontN,658,3,tone(tint,level))
  }
  for(let i=0;i<=panes;i++)f.block((i-panes*.5)*step,.093,z,.069,.081,height,645,wood,0,true)
  for(const h of [0,height*.632,height-.061])f.block(0,.124,z+h,w,.061,.059,645,wood,0,true)
  f.block(0,.089,z-.054,w+.137,.207,.071,645,ash)
  // School radiators have two pipes and a run of individual fluted fins.
  if(!(site.seed&4))return
  const width=w*.669,n=ceil(width/.116)
  for(const s of [-1,1]){
    f.rod([-width*.5,.083,.446+s*.223],[width*.5,.083,.446+s*.223],.031,644,steel,6)
    f.rod([s*(width*.5-.033),.083,.016],[s*(width*.5-.033),.083,.222],.022,644,tin,6)
  }
  for(let i=0;i<n;i++)f.block((i+.5-n*.5)*width/n,.074,.193,.073,.121,.531,644,cream,0,true)
}

function changingBench(f,site,paint){
  const {w}=site
  for(const s of [-1,1]){
    const u=s*(w*.5-.206)
    f.rod([u,.071,0],[u,.088,1.573],.019,646,tin)
    f.rod([u,.337,0],[u,.337,.418],.021,646,tin)
    f.block(u,.215,.392,.049,.364,.037,644,paint.trim)
  }
  f.block(0,.064,1.463,w,.068,.159,645,ash)
  for(let i=0;i<3;i++)f.block(0,.093+.131*i,.424,w,.119,.036,645,tone(ash,.876+.122*i))
  const n=floor(w/.307)
  for(let i=0;i<n;i++){
    const u=(i+.5-.5*n)*w/n
    f.block(u,.099,1.479,.042,.018,.089,646,steel)
    f.rod([u,.108,1.532],[u,.179,1.622],.011,646,tin,6)
    f.front(u,.101,1.502,.067,.029,657,ivory)
  }
  f.shadow(0,.203,.002,w+.157,.677,.281,.293)
}

export function buildFronts(api,c){
  for(const site of c.campus.fronts){
    const f=schoolFitting(api,site)
    if(site.type==='lights')streetLight(f,site,c.campus.publicHeight)
    else if(site.type==='bench')changingBench(f,site,c.paint)
    else if(site.type==='lockers')personalLockers(f,min(2.735,site.w),.261,1.921,c,site.seed%190,!!(site.seed&2))
    else{
      const h=c.campus.publicHeight-.874
      f.block(0,.046,h,.974,.096,.471,644,c.paint.trim)
      for(let i=0;i<7;i++)f.block(0,.108,h+.041+.057*i,.892,.064,.033,644,cream,0,true)
    }
  }
}
