import {frame,airlineColors} from './terminal-fit.js'

const up=[0,0,1],down=[0,0,-1]
const edge=[.048,.053,.051],steel=[.205,.219,.217],seal=[.018,.021,.022]

// A local datum on the centre of each aisle keeps the surround and
// the flooring in register as the lateral jog changes with the seed.
function slab(api,lo,y,hi,Y,z,origin,start,material,pitch){
  const n=z?down:up,nx=Math.ceil((hi-lo)/pitch),ny=Math.ceil((Y-y)/pitch)
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=lo+(hi-lo)*i/nx,v=y+(Y-y)*j/ny
    const light=api.light(u,v,z,n,!z)
    const k=api.vert([u,v,z],n,material,u-origin,v-start,light)
    if(i&&j)api.quad(k-nx-2,k-nx-1,k-1,k)
  }
}

function lining(api,x,y,Y,r,h,scheme){
  const f=frame(api,x,0,0,0,[1,1,1])
  const wood=scheme===1,m=wood?482:480,mid=(y+Y)/2,depth=Y-y
  const paint=wood?[.164,.061,.029]:[.236,.25,.246]
  const strip=wood?[.441,.248,.082]:[.373,.388,.369]
  for(const s of [-1,1]){
    f.block(s*(r-.011),mid,0,.027,depth+.106,h-.021,paint,m)
    for(const k of [-1,1]){
      const v=mid+k*(depth/2+.033),u=s*(r+.026)
      f.block(u,v,.001,.131,.057,h+.057,seal)
      f.block(u,v+.019*k,.024,.124,.038,h+.032,paint,m)
      f.block(u-.047*s,v+.038*k,.034,.012,.008,h+.011,strip,480)
      f.block(u,v+.039*k,0,.124,.009,.183,steel,480)
      for(const z of [.08,.146,.941,1.05,2.127])f.block(u,v+.044*k,z,.009,.004,.009,edge)
    }
    f.block(s*(r-.027),mid,0,.009,depth+.043,.178,steel,480)
    f.block(s*(r-.027),mid,.181,.009,depth+.043,.011,edge,485)
    f.block(s*(r-.031),mid,.755,.021,depth+.017,.038,strip,480)
  }
  f.block(0,mid,h-.038,r*2-.037,depth+.111,.037,seal)
  for(const k of [-1,1]){
    const v=mid+k*(depth/2+.044)
    f.block(0,v,h-.037,2*r+.158,.051,.092,paint,m)
    f.block(0,v+.028*k,h+.039,2*r+.167,.009,.009,strip,480)
    for(const s of [-1,1])f.block(s*(r-.21),v+.03*k,h-.011,.013,.007,.013,edge)
  }
  f.block(0,mid,h-.046,2*r-.044,depth-.068,.011,steel,480)
  if(y===4.51){
    f.block(0,mid,.001,r*2-.079,.121,.011,steel,480)
    for(const k of [-1,1])f.top(0,mid+.046*k,.0125,r*2-.084,.009,seal)
  }
}

export function pierShell(room,api){
  const {A,B,scheme,journey}=room.custom
  const H=2.76,W=room.width
  const floor=[95,493,494][scheme],wall=[94,491,492][scheme]
  const rail=scheme===1?[.316,.177,.054]:steel,m=scheme===1?31:480
  if(journey)lining(api,room.entry,.077,.192,1.2,2.25,scheme)
  lining(api,journey?.portal??A,4.51,4.97,journey?.throat??1.89,2.32,scheme)
  lining(api,B,18.91,19.33,1.29,2.23,scheme)
  lining(api,B,33,33.77,1.6,2.32,scheme)
  lining(api,A,47.71,48.13,1.29,2.23,scheme)
  // Only the bridge has a floor in the open slice between the piers.
  for(const [x,y,Y,d] of [[A,0,19.33,0],[B,33,room.depth,28.8]]){
    slab(api,-W,y,W,Y,0,x,d,floor,.217)
    const loft=journey?.lofts.find(b=>b.d===d)
    const ceiling=scheme===1?2:495
    if(!loft)slab(api,-W,y,W,Y,H,0,0,ceiling,.379)
    else{
      const {width,roof,flip}=loft
      const a=x-width,b=x+width,u=d+5.06,v=d+15.27
      slab(api,-W,y,W,u,H,0,0,ceiling,.379)
      slab(api,-W,u,a,v,H,0,0,ceiling,.379)
      slab(api,b,u,W,v,H,0,0,ceiling,.379)
      slab(api,-W,v,W,Y,H,0,0,ceiling,.379)
      slab(api,a,u,b,v,roof,x,d,flip?floor:495,.379)
    }
  }
  api.face([B-1.61,19.33,0],[3.22,0,0],[0,13.67,0],up,93,.197)
  slab(api,B-1.61,19.33,B+1.61,33,H,0,0,495,.29)
  if(journey?.sleeve){
    const s=-journey.dir,u=B+s*1.61,w=journey.sleeve,v=u+s*w
    api.face([Math.min(u,v),23.49,0],[w,0,0],[0,6.2,0],up,93,.197)
    slab(api,Math.min(u,v),23.49,Math.max(u,v),29.69,H,0,0,495,.29)
  }
  for(const {x,y,z,X,Y,Z} of room.walls){
    api.box(x,y,z,X,Y,Z,wall,.36)
    if(z)continue
    // A metal dado, extruded vinyl toe and mitred top fillet. The
    // narrow shadow below the rail also follows the portal returns.
    api.box(x-.015,y-.015,0,X+.015,Y+.015,.102,485,6,edge)
    api.box(x-.012,y-.012,.758,X+.012,Y+.012,.791,485,6,seal)
    api.box(x-.019,y-.019,.772,X+.019,Y+.019,.813,m,6,rail)
    const pillar=X-x<.49&&Y-y<.611
    if(pillar){
      api.box(x-.033,y-.033,2.669,X+.033,Y+.033,H,m,3,rail)
      for(const u of [x,X])for(const v of [y,Y])
        api.box(u-.011,v-.011,.104,u+.011,v+.011,2.673,m,6,rail)
    }
  }
}

export function suspendedCeiling(api,A,{scheme,journey},profile,d=0){
  const {wood}=airlineColors[scheme]
  const finish=scheme===1?wood:scheme===2?[.238,.251,.235]:[.412,.427,.414]
  const panel=scheme===1?482:481
  const f=frame(api,A,0,0,0,[1,1,1])
  const stretch=profile.complexity>.51?12.96:10.748
  const cut=journey?.lofts.find(b=>b.d===d)?.width||0
  for(const y of [6.902,10.605,14.397]){
    if(profile.complexity<.25&&y!==10.605)continue
    for(const s of cut?[-1,1]:[0]){
      const u=s*(stretch/2+cut)*.5,w=cut?stretch/2-cut:stretch
      f.block(u,y,2.613,w,.192,.147,finish,panel)
      f.block(u,y,2.602,w,.155,.012,edge)
      f.block(u,y,2.594,w,.125,.009,steel,480)
    }
    for(const s of [-1,1]){
      const x=s*5.15
      f.block(x,y,2.6,.416,.218,.153,finish,panel)
      f.block(x,y,2.578,.424,.242,.029,steel,480)
    }
  }
  // Returns on the transverse duct. Slim slots are canted away from
  // the aisle, with a bright edge under the recessed black opening.
  for(const s of [-1,1]){
    for(const y of [8.377,12.148,16.137]){
      const x=s*4.991
      f.block(x,y,2.737,.376,.943,.021,steel,480)
      f.block(x,y,2.731,.339,.906,.009,seal)
      for(let j=0;j<12;j++)
        f.face([x-.157,y-.415+j*.072,2.707],[.314,0,0],[0,.057,.024],[0,.389,-.921],steel,481)
    }
  }
}

export function airlineClock(api,x,y,second){
  const f=frame(api,x,y,2.272,0)
  const black=[.013,.018,.017]
  f.tube([0,.058,0],[0,-.045,0],.254,edge,481,36)
  f.tube([0,-.042,0],[0,-.061,0],.257,steel,498,36)
  f.front(0,-.062,-.259,.518,.518,[.871,.863,.772],second?497:496)
  for(const s of [-1,1])f.block(s*.146,.047,-.044,.113,.067,.067,black,485)
  f.block(0,.032,.159,.024,.028,.329,edge,485)
  f.type('T R A N S I T',[0,-.064,-.074],.009,black,.093)
}
