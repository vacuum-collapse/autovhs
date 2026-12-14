import {queueVS} from './queue-surfaces.js'
// Solid parts share a local encounter clock with the operator and sound.
// The paper and the number display keep running from the ticket clock.
// By the time the counter is reached both have completed their travel.
export const civicVS=`
  ${queueVS}
  if(kind>=713&&kind<=719){
    float t=encounter-96.;
    if(kind==719){
      float lift=1.196*smoothstep(.53,2.64,t);
      lift+=.006*sin((t-2.64)*42.)*smoothstep(2.6,2.64,t)*(1.-smoothstep(2.64,2.91,t));
      P.z=min(2.344,P.z+lift);
      kind=40;
    }else{
      bool tube=kind<=716;
      // The carrier stops against felt. The lightweight key tag and key
      // bounce twice in the hard metal channel before the ring settles.
      float start=tube?.94:1.04;
      float dt=tube?.67:.297;
      float travel=tube?.85:.431;
      float f=clamp((t-start)/dt,0.,1.);
      float d=(1.-f*f)*travel;
      float a=t-start-dt;
      float k=clamp(a/(tube?.186:.146),0.,1.);
      float j=clamp((a-(tube?.186:.146))/(tube?.094:.069),0.,1.);
      d+=(tube?.142:.104)*k*(1.-k)+(tube?.031:.023)*j*(1.-j);
      if(kind==715||kind==716)d+=.85*smoothstep(2.81,3.52,t);
      P.z+=d;
      bool plaque=kind==717&&uv.x>10.9&&uv.y>3.9;
      kind=plaque?153:(kind==714||kind==716||kind==718)?43:152;
    }
  }
`

const both=[-1,1]
const edge=[.091,.082,.064],black=[.019,.018,.016],dark=[.054,.05,.042]
const metal=[.573,.582,.577],silver=[.751,.746,.698],brass=[.477,.301,.104],gold=[.768,.569,.226]
const old=[.75,.706,.574],red=[.538,.038,.019],white=[.784,.767,.684],navy=[.033,.096,.117]
const {sin,cos,PI}=Math

// Seals, felt and end plates. The upper seat has a true bore. The lower
// casting has a dark solid cup beneath the descending shell.
function bearing(g,z,r,hole,dye,m=31,face=1){
  const n=24,N=[0,0,face]
  const light=g.lit([0,0,z],N,dye)
  for(let i=0;i<=n;i++){
    const a=2*PI*i/n,u=sin(a),v=cos(a)
    g.api.vert(g.p(r*u,r*v,z),N,m,.5+.5*u,.5+.5*v,light)
    const idx=g.api.vert(g.p(hole*u,hole*v,z),N,m,.5+.5*u*hole/r,.5+.5*v*hole/r,light)
    if(i)g.api.quad(idx-3,idx-2,idx-1,idx)
  }
}
function carrier(g,service){

  const {rod,block,label,disc,card,screw}=g
  const can=(a,b,r,c,m=43,n=24)=>rod([0,0,a],[0,0,b],r,c,m,n)
  // Two metal sockets, each with a separate inspection lip. The lower
  // casting stands on a tapered stack of plates screwed to the counter.
  block(0,.002,1.061,.234,.239,.027,edge,31,.009)
  block(0,.002,1.078,.225,.229,.013,brass,31,.004)
  can(1.084,1.096,.105,brass,31)
  can(1.096,1.201,.094,navy,152)
  can(1.201,1.215,.103,metal)
  can(1.215,1.226,.099,black,152)
  can(1.223,1.233,.094,brass,31)
  bearing(g,1.233,.094,.084,brass)
  bearing(g,1.229,.089,0,black,152)
  // Top casing encloses the waiting carrier at the start of the take.
  can(2.021,2.031,.095,metal)
  bearing(g,2.021,.096,.082,metal,43,-1)
  can(2.031,2.045,.101,black,152)
  can(2.045,2.086,.1,brass,31)
  can(2.086,2.359,.098,navy,152)
  can(2.359,2.379,.11,metal)
  can(2.379,2.423,.102,black,152)
  block(0,.071,2.422,.24,.315,.044,brass,31,.007)
  for(const z of [1.207,2.051,2.335]){
    block(0,.112,z,.093,.069,.046,dark,31)
    block(0,.138,z,.19,.018,.072,brass,31,.003)
    for(const s of both)screw(s*.075,.127,z,.0043)
  }
  block(0,-.099,2.18,.135,.021,.065,old,152,.004)
  label('A174',0,-.111,2.179,.033,black,.113)
  card(0,-.096,1.141,.124,.05,silver,43)
  label('CASH',0,-.0973,1.143,.023,edge,.09)
  for(const s of both){
    rod([s*.09,.016,1.211],[s*.09,.016,2.045],.0042,metal,43,8)
    for(const z of [1.256,2.004])rod([s*.09,.016,z],[s*.09,.016,z+.014],.0096,brass,31,8)
    disc(s*.049,-.0974,1.141,.003,edge,31,8)
  }
  // Facets are independent clear panes sorted by the standard glass
  // pass. Keep the two-thirds nearest the visitor for an unobscured view.
  for(let i=-6;i<6;i++){
    const a=PI*i/10,b=PI*(i+1)/10,r=.089
    const u=r*sin(a),v=-r*cos(a)
    g.api.face(g.p(u,v,1.228),g.d(r*sin(b)-u,-r*cos(b)-v,0),[0,0,.796],
      g.d(sin((a+b)*.5),-cos((a+b)*.5),0),71,2,metal)
  }
  const m=service.reverse?715:713,M=m+1
  const z=service.z
  can(z-.088,z+.088,.064,old,m)
  for(const s of both){
    const t=z+s*.084
    can(t-.021,t+.021,.074,red,m)
    can(t-.015,t+.015,.078,black,m)
    can(t-.004,t+.004,.08,red,m)
    can(t-.023*s,t-.015*s,.076,metal,M)
    can(t+.021*s,t+.025*s,.066,red,m)
    bearing(g,t+.025*s,.067,0,red,m,s)
    // An amber edge on the folded docket can be seen through the shell.
    rod([.029*s,-.056,z-.059],[.029*s,-.056,z+.059],.0024,brass,M,6)
  }
  for(const n of [-2,-1,0,1,2])
    card(0,-.0644,z+.012*n,n%2?.052:.038,.002,edge,m)
}

function shutter(g){
  const {block,card}=g
  for(const s of both){
    block(.803*s,.023,1.746,.038,.07,1.232,navy,40)
    block(.797*s,-.006,1.746,.011,.014,1.215,metal,43)
  }
  block(0,.022,2.37,1.639,.113,.098,navy,40,.009)
  block(0,.014,2.317,1.613,.096,.009,black,152)
  for(let i=0;i<23;i++){
    const z=1.144+i*.052
    const c=i%4===0?[.424,.439,.406]:[.493,.49,.453]
    // A lap and a separate crimped edge on each folded steel section.
    card(0,.048,z+.026,1.58,.052,c,719)
    block(0,.044,z+.008,1.581,.012,.014,metal,719)
    card(0,.036,z+.002,1.581,.004,edge,719)
  }
  block(0,.039,1.141,1.589,.028,.023,dark,719)
  block(0,.034,1.159,1.59,.024,.016,metal,719)
}

function keyIssue(g,c){
  const {block,disc,rod,screw,label}=g
  // Counter-mounted brass key-return trough left in place after closure.
  block(0,.007,1.062,.224,.233,.032,brass,31,.009)
  block(0,.004,1.08,.183,.16,.006,black,152,.002)
  block(0,.069,1.462,.197,.064,.79,navy,152,.012)
  block(0,.128,1.532,.129,.054,.264,edge,40)
  for(const s of both){
    block(.1*s,.012,1.458,.019,.196,.796,brass,31,.004)
    block(.084*s,-.021,1.274,.011,.039,.392,metal,43)
    block(.091*s,-.046,1.252,.029,.008,.345,navy,152)
  }
  block(0,-.081,1.618,.192,.019,.461,navy,152,.006)
  block(0,-.085,1.392,.196,.032,.019,brass,31,.004)
  block(0,-.082,1.836,.202,.036,.031,metal,43,.006)
  block(0,-.091,1.683,.169,.008,.132,old,152,.0032)
  label('LOCKER',0,-.096,1.71,.027,navy,.15,{tracking:.031})
  label('KEYS',0,-.096,1.658,.031,navy,.13)
  disc(0,-.094,1.503,.042,black,152,20)
  disc(0,-.097,1.503,.036,brass,31,20)
  disc(0,-.099,1.503,.031,silver,43,20)
  block(0,-.1,1.503,.012,.004,.046,black,152,.002)
  for(const s of both){
    screw(.073*s,-.093,1.808,.0051)
    screw(.073*s,-.093,1.436,.0051)
  }

  // The key moves with its rigid plastic fob inside the side channels.
  // All components use the same vertical offset including the wire ring.
  lockerTag(g,c,c.service.z,717,718)
}

export function lockerTag(g,c,z,ink=152,bright=43){
  const {block,disc,rod}=g
  block(0,.005,z,.13,.021,.15,red,ink,.014)
  block(0,-.006,z,.116,.005,.108,old,ink,.004)
  // Numbered inserts use the same die as the loose paper. A separate
  // UV band keeps barcodes and the perforation off the plastic stock.
  g.card(-.008,-.0096,z,.096,.098,white,ink===717?717:153,[c.number,4,c.number+.9375,5])
  disc(.012,-.007,z+.062,.01,brass,bright,12)
  disc(.012,-.008,z+.062,.0063,black,ink,10)
  const point=a=>[.019+.026*sin(a),-.023,z+.077+.026*cos(a)]
  for(let i=0;i<12;i++)
    rod(point(i*PI/6),point((i+1)*PI/6),.00186,metal,bright,5)
  disc(.043,-.021,z+.046,.0166,gold,bright,14)
  disc(.043,-.022,z+.049,.0054,edge,ink,9)
  block(.043,-.02,z-.001,.008,.006,.077,brass,bright,.001)
  for(const [i,w] of [.014,.01,.016].entries())
    block(.045+w*.5,-.02,z-.019-.008*i,w,.006,.005,gold,bright)
}

export function counterMotion(c,C){
  const s=c.service
  if(!s)return
  if(s.kind==='shutter')shutter(C)
  else if(s.kind==='tube')carrier(C.sub(s.u,s.v,.227),s)
  else keyIssue(C.sub(s.u,s.v,.333),c)
}

