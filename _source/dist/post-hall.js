import {postKit} from './post-kit.js'
import {postRoll,mainFloor} from './post-plan.js'
import {dutyClock} from './post-clock.js'
const {fixture,ink,zinc,silver,red,gold,brass,rubber,ceramic,up,front,down,tint,sides,finishes}=postKit
const top=2.76
const rim=[.094,.139,.121],dull=[.339,.376,.341],green=[.144,.238,.201]
const wallCork=[.34,.207,.101]
function arrow(t,z,way,bay,height=top){
  // Raised vitreous-enamel face, aluminium extrusion and the feed to
  // a shallow fluorescent box casting a faint wash onto the return.
  const key=(bay?'postWay':'postExit')+(way>0?'R':'L')
  const h=bay?.485:.403,w=h*2.5
  const {block,rod,label,screw,noteShadow}=t
  noteShadow(.021,-.003,z-.034,w+.164,h+.189,.295)
  block(0,-.042,z-h/2,w,.079,h,rim,835,.008)
  block(0,-.084,z-h/2+.011,w-.022,.022,h-.022,silver,836)
  label(key,0,-.097,z,w-.043,h-.038,602,.808)
  for(const s of sides)for(const e of sides)screw(s*(w*.5-.026),-.098,z+e*(h*.5-.028),.005)
  for(const s of sides)block(.354*s,-.067,z+h*.5-.006,.051,.041,.013,ink,840)
  rod([0,-.031,z+h*.5],[0,-.031,height+.001],.013,zinc,836,8)
  const n=Math.max(1,Math.round((height-z)/1.179))
  for(let i=0;i<n;i++)block(0,-.02,z+(i+.5)*(height-z)/n,.053,.051,.026,dull,836)
}
function board(t,z,p,seed,choice,wide=false){
  const r=postRoll(seed)
  const {block,label,screw,noteShadow,cap}=t
  const width=wide?2.143:1.524,h=.988
  noteShadow(.029,-.004,z-.031,width+.161,h+.169)
  block(0,-.023,z-h*.5,width,.044,h,wallCork,837,0,8)
  for(const s of sides){
    block(s*width*.5,-.04,z-h*.5,.035,.038,h+.032,rim)
    block(0,-.04,z+h*.5-.001,width+.025,.038,.033,dull,836)
    for(const k of sides)screw(s*width*.5,-.06,z+.407*k,.005)
  }
  const n=wide?4:3
  for(let i=0;i<n;i++){
    const a=width*((i+.5)/n-.5)
    const b=z+.059+(r()-.5)*.064
    const name=choice[i],flyer=name.startsWith('postStaff')
    const w=flyer?.423:.367,h=flyer?.6:.39
    const tilt=(r()-.5)*(.022+.138*p.disorder)
    noteShadow(a+.009,-.047,b-.012,w+.032,h+.047,.31)
    label(name,a,-.052,b,w,h,600,.994,tilt)
    for(const k of sides){
      const x=a+k*(w*.5-.023)*Math.cos(tilt)-.446*h*Math.sin(tilt)
      const u=b+.446*h*Math.cos(tilt)+k*(w*.5-.023)*Math.sin(tilt)
      cap([x,-.056,u],front,.008,r()>.53?red:brass,840)
    }
    if(!flyer&&p.clutter>0){
      const x=a+.03*r()
      label('postWalk'+Math.floor(8*r()),x,-.058,z-.326,.32,.127,600,1,.025*(r()-.5))
      cap([x,-.059,z-.277],front,.007,brass)
    }
  }
}

function windowRebate(room,api){
  const t=fixture(api,room.entry,13,0)
  const {block,cap,rod,label}=t
  // Rubber gaskets around the original wire glass, fixed mullions and
  // a clear central light. None of the additions crosses either sightline.
  for(const k of sides)for(const x of [1.1,2.55]){
    const a=k*x
    block(a,-.045,.679,.069,.056,1.793,dull)
    block(a,.092,.673,.084,.031,1.82,rubber,840)
    block(a,.071,.679,.063,.029,1.787,silver,836)
    block(a,.172,.677,.076,.062,1.797,rim)
    for(const z of [.759,1.519,2.401])t.screw(a,-.076,z,.0054)
    for(const y of [-.045,.246])block(a,y,.673,.081,.013,.081,rim)
  }
  for(const s of sides){
    const z=s<0?.683:2.427
    block(0,.098,z,5.095,.071,.053,rubber,840)
    block(0,.071,z+.006,5.087,.079,.049,dull)
    block(0,.175,z+.009,5.087,.078,.049,dull)
  }
  block(0,-.066,.684,5.243,.234,.023,[.339,.256,.154],837)
  block(0,-.182,.663,5.244,.031,.044,rim,835)
  block(0,-.057,.577,5.126,.133,.079,green)
  const x=1.896*room.custom.sign
  block(x,.037,.725,.616,.026,.186,ink,840)
  label('postArrivals',x,.021,.816,.596,.158,600)
  for(const s of sides){
    block(x+s*.247,.047,.683,.017,.041,.078,brass)
    cap([x+s*.272,.017,.815],front,.006,silver)
  }
  if(room.profile.clutter>.094&&room.profile.density>.055){
    const a=-.732*room.custom.sign
    t.sheet('postLabel',a,-.026,.709,.168,.17,-.05)
    t.sheet('postOrder',a+.041,-.045,.711,.162,.151,.064)
    // A red hexagonal pencil across the ledge. Its ferrule clears the
    // base of the glazing and the sharpened cedar reaches the graphite.
    const mark=d=>[a-.127-.349*d,-.121+.937*d,.711]
    rod(mark(.014),mark(.143),.0042,red,837)
    rod(mark(.143),mark(.158),.0041,silver,836,8)
    for(const d of [.144,.148,.156])rod(mark(d),mark(d+.001),.0044,brass,836,8)
    rod(mark(.158),mark(.166),.0037,[.539,.224,.117],840,8)
    rod(mark(.006),mark(.014),.003,[.674,.415,.168],837)
    rod(mark(0),mark(.006),.0014,ink,840)
  }
}

function batten(api,lamp,index,seed){
  const [x,y,z,power,c]=lamp,t=fixture(api,x,y,z)
  const {block,rod}=t
  const old=postRoll(seed^Math.imul(index+1,0x775ca415))()>.58
  const height=top-z
  for(const k of sides){
    rod([.586*k,0,.063],[.586*k,0,height],.0068,zinc,836)
    block(.586*k,0,.064,.043,.152,.026,dull)
    block(.586*k,0,height-.032,.045,.099,.034,rim)
    const a=k*.077
    const colour=power?tint(c,1.91):tint(zinc,.842)
    rod([-.733,a,-.027],[.733,a,-.027],.019,colour,power?839:840,8)
    block(0,k*.143,-.016,1.539,.014,.056,dull)
    block(k*.742,0,-.051,.034,.246,.075,old?rim:ceramic,840)
    block(k*.763,0,-.042,.016,.277,.108,ink,840)
  }
  block(0,0,.009,1.539,.288,.059,old?dull:ceramic,835)
  block(0,0,.004,1.415,.047,.022,rim,835)
  const yoke=.389
  rod([yoke,0,.072],[yoke+.03,.062,Math.min(height-.035,.213)],.006,rubber,840)
  rod([yoke+.03,.062,Math.min(height-.035,.213)],[.524,0,height-.014],.006,rubber,840)
}
function cabin(t,x,p,height){
  // High fixed glazing into a second closed office. Frosted glass and
  // a visibly heavy cill distinguish it from the inspection gallery.
  const {block,face}=t,r=postRoll(p.seed^Math.floor(x*5133))
  const num=3+Math.floor(p.complexity*2.37)
  const w=num*.638
  const white=r()<.514
  block(x,-.084,height-.07,w+.188,.173,.077,dull)
  block(x,-.045,height,w+.069,.087,1.048,rim)
  const alive=r()<.586
  for(let i=0;i<num;i++){
    const a=x-w/2+.638*i
    const lamp=alive?.347+.071*r():.097+.081*r()
    const c=tint(white?[.906,1.042,.988]:[1.124,.92,.556],lamp)
    t.api.face(t.pt([a,-.096,height+.047]),[.618,0,0],[0,0,.936],front,52,2,c)
    block(a-.01,-.103,height+.018,.031,.051,1.016,dull)
  }
  block(x+w/2-.012,-.103,height+.018,.035,.051,1.016,dull)
  for(const h of [.029,.793,1.004])block(x,-.111,height+h,w+.077,.033,.031,dull)
}
function shutter(room,api){
  const s=room.custom.sign
  const t=fixture(api,s*13.751,23.364,mainFloor,0,-s)
  const {block,rod,label,face,shadow}=t
  const p=room.profile
  const d=2.277+.369*p.complexity,h=3.485+.511*p.complexity
  const tone=finishes[room.custom.paint]
  face([-d,-.06,.029],[2*d,0,0],[0,0,h],front,tint(tone,1.34),852)
  block(0,-.132,h-.011,2*d+.491,.369,.407,rim,835)
  block(0,-.131,.008,2*d,.163,.068,rubber,840)
  shadow(0,-.166,0,2*d+.17,.406,.433,.28)
  for(const k of sides){
    const x=(d+.046)*k
    block(x,-.102,0,.22,.191,h,cast)
    block(x-.073*k,-.214,0,.067,.042,h,zinc,836)
    block(x,-.232,.013,.26,.159,.91,rubber,840)
    for(const q of [.177,.391,.61])block(x,-.243,q,.272,.172,.064,gold)
    for(let i=0;i<5;i++)t.screw(x,-.205,1.161+.497*i,.016)
    const a=1.577*k
    block(a,-.113,.202,.374,.119,.149,ink,840)
    rod([a-.123,-.195,.299],[a+.123,-.195,.299],.024,zinc)
    block(a,-.097,1.766,.46,.072,.337,ceramic)
    label('postWarning',a,-.137,1.931,.427,.309)
  }
  const x=d+.37
  block(x,-.105,1.147,.279,.184,.517,rim)
  block(x,-.198,1.178,.243,.022,.458,ceramic)
  for(const [z,c] of [[1.292,red],[1.462,green]])t.cylinder([x,-.218,z],[x,-.269,z],.05,c,840,12)
  rod([x,-.066,1.579],[x,-.066,h+.208],.019,dull)
  rod([x,-.066,h+.208],[d+.207,-.066,h+.208],.019,dull)
  block(0,-.334,h-.035,2.359,.066,.671,rim)
  label('postOutward',0,-.372,h+.299,2.291,.617,601)
  // Low guards show marks at wheel height and leave the roller path open.
  for(const k of sides){
    const x=k*(d+.167)
    for(const [a,b,r,c] of [[0,.103,.154,rubber],[.103,.956,.084,gold],[.712,.815,.086,ink],[.915,.991,.087,ink]]){
      t.cylinder([x,-.781,a],[x,-.781,b],r,c,835,12)
    }
    shadow(x,-.781,0,.476,.446,.423,.46)
  }
}
const cast=[.189,.206,.21]
function loadingDoor(room,api){
  // There is no loading aperture in the path. This closed roller is at
  // right angles to the cross-aisle and lies behind both warning posts.
  shutter(room,api)
  const s=room.custom.sign,t=fixture(api,0,34,mainFloor)
  const r=postRoll(room.profile.seed^0x9984316)
  for(const u of [-10.65,-4.87,1.1,6.45]){
    if(r()<.137||room.profile.complexity<.219)continue
    cabin(t,s*u,room.profile,3.567)
  }
  for(const k of sides){
    const x=s*10.6+1.671*k
    t.block(x,-.039,.014,.141,.113,2.552,rim)
    t.block(x,-.086,.034,.158,.092,.226,rubber,840)
    for(const z of [.385,.626,1.295])t.block(x,-.095,z,.161,.102,.069,gold)
  }
  t.block(s*10.6,-.039,2.506,3.462,.117,.146,rim)
  t.block(s*10.6,-.103,2.783,1.522,.172,.45,ink)
  t.label('postExit'+(s>0?'L':'R'),s*10.6,-.196,3.005,1.437,.402,602,.741)
}
function serviceDoor(api,s){
  // The concrete reveal is protected on both faces by bent steel. Keep
  // the threshold flush. Its strips must leave the crossing unobstructed.
  const t=fixture(api,-14.2*s,22.64,mainFloor,0,-s)
  const {block,rod,screw}=t
  const shell=[.098,.159,.129]
  for(const k of sides){
    const x=1.317*k
    block(x,.13,.003,.121,.339,2.447,shell)
    block(x-k*.062,.139,.002,.033,.304,2.401,dull,836)
    block(x-k*.081,.188,.014,.021,.036,2.407,rubber,840)
    block(x,.13,.012,.155,.357,.376,zinc,836)
    block(x,.13,.025,.166,.369,.084,rubber,840)
    for(let i=0;i<3;i++){
      const z=.441+.185*i
      block(x,.13,z,.131,.35,.048,i===1?ink:gold,835,0,16|32)
    }
    for(const z of [.161,.32,.998,1.814,2.284]){
      screw(x,-.051,z,.008)
      t.cap([x-k*.081,.018,z],[-k,0,0],.014,silver)
    }
    for(const z of [.578,1.772,2.116]){
      block(x-k*.017,.314,z-.066,.133,.043,.128,cast)
      rod([x+k*.059,.344,z-.069],[x+k*.059,.344,z+.069],.021,zinc)
    }
  }
  block(0,.134,2.404,2.778,.352,.108,shell)
  block(0,.13,2.388,2.493,.289,.033,dull)
  block(0,.13,.001,2.517,.124,.006,zinc,836,0,16)
}
function skirting(room,api){
  // A flexible vinyl return, a recessed scribe and the tarnished lip.
  // The stair section is laid to the same uninterrupted pitch as its rail.
  const s=room.custom.sign,e=room.entry*s,v=room.exit*s,F=mainFloor
  const t=fixture(api,0,0,0),vinyl=[.061,.091,.077]
  function run(a,b,x,y,nx,ny,z=0,end=z){
    const v=[(x-a)*s,y-b,end-z],N=[nx*s,ny,0]
    const at=(d,h)=>[s*(a+d*nx),b+d*ny,z+h]
    const h=end===z?.111:.207
    t.face(at(.022,.11-h),v,[0,0,h],N,vinyl,840)
    t.face(at(.025,.079),v,[0,0,.011],N,ink,840)
    t.face(at(.022,.11),v,[-.021*nx*s,-.021*ny,.003],up,dull,836)
  }
  for(const k of sides){
    const side=k===1?e+1.8:room.custom.site?.left??e-1.8
    run(e+1.14*k,.2,side,.2,0,1)
    run(side,.2,side,8.48,-k,0)
    run(side,8.48,k===1?13.78:-17.5,8.48,0,1)
    run(v+1.14*k,46.05,k===1?12.25:-.8,46.05,0,-1)
    run(v+1.14*k,46.05,v+1.14*k,room.depth,-k,0)
  }
  run(13.78,8.48,13.78,13,-1,0)
  run(-14.2,13,13.78,13,0,-1)
  run(-17.5,8.48,-17.5,14.4,1,0)
  run(-14.2,13,-14.2,14.4,-1,0)
  run(-17.5,14.4,-17.5,21,1,0,0,F)
  run(-14.2,14.4,-14.2,21,-1,0,0,F)
  run(-14.2,21,-14.2,21.32,-1,0,F)
  run(-14.2,23.96,-14.2,24.25,-1,0,F)
  run(-17.5,21,-17.5,24.25,1,0,F)
  run(-17.5,24.25,-14.2,24.25,0,-1,F)
  for(const k of sides){
    const x=10.6+k*1.65
    run(x,34.22,x,35.8,-k,0,F)
    run(x,35.8,x,42.4,-k,0,F,0)
    run(x,42.4,x,k<0?42.71:46.05,-k,0)
  }
  run(-.8,42.71,8.95,42.71,0,1)
  run(-.8,42.71,-.8,46.05,1,0)
}
function galleryServices(room,api){
  const {sign:s}=room.custom
  // Insulated runs turn into the wall before the inspection sash. Each
  // elbow has a screwed escutcheon and shares a bracket with its return.
  for(const [y,n] of [[8.48,1],[13,-1]]){
    const a=s*(n===1?-17.5:-14.2)
    const b=n===1&&room.custom.site?s*(room.custom.site.left-.112):room.entry-s*(n===1?1.912:2.764)
    const {block,rod,cap}=fixture(api,0,y,0)
    const colour=[.438,.448,.409]
    for(const z of [2.26,2.38]){
      const h=b-.054*s
      const start=n>0?a:a+.206*s
      rod([start,.092*n,z],[h,.092*n,z],.032,colour,840,8)
      if(n<0){
        const x=start-.054*s
        rod([start,.092*n,z],[x,.046*n,z],.033,dull,836,8)
        rod([x,.046*n,z],[x,0,z],.033,dull,836,8)
        rod([start-.008*s,.092*n,z],[start+.034*s,.092*n,z],.037,zinc,836,8)
        cap([x,.003*n,z],[0,n,0],.051,rim)
        cap([x,.006*n,z],[0,n,0],.046,silver)
      }
      rod([h,.092*n,z],[b,.046*n,z],.033,dull,836,8)
      rod([b,.046*n,z],[b,0,z],.033,dull,836,8)
      rod([h-.034*s,.092*n,z],[h+.008*s,.092*n,z],.037,zinc,836,8)
      cap([b,.003*n,z],[0,n,0],.051,rim)
      cap([b,.006*n,z],[0,n,0],.046,silver)
    }
    for(let x=a+.56*s;x*s<b*s-.132;x+=1.731*s){
      block(x,.012*n,2.182,.041,.022,.279,rim)
      for(const z of [2.26,2.38]){
        rod([x,.013*n,z],[x,.063*n,z],.014,dull)
        rod([x-.015,.092*n,z],[x+.015,.092*n,z],.036,zinc,836,8)
      }
    }
  }
}
export function hallDetails(room,api){
  const {sign:s,pendants}=room.custom
  const p=room.profile
  windowRebate(room,api)
  galleryServices(room,api)
  skirting(room,api)
  serviceDoor(api,s)
  arrow(fixture(api,-17.5*s,11.67,0,0,s),1.65,s,true)
  arrow(fixture(api,-15.8*s,24.25,mainFloor),1.65,s,true,top-mainFloor)
  arrow(fixture(api,10.6*s,46.05,0),1.65,-s,false)
  for(const [i,lamp] of pendants.entries())batten(api,lamp,i,p.seed)
  loadingDoor(room,api)
  if(p.density>.04){
    if(p.density>.184)dutyClock(room,api)
    const r=postRoll(p.seed^0x7d0371b4)
    const first=r()<.453?0:2,opposite=2-first
    const material='postStaff'+(r()<.86?4:3)
    const place=room.custom.site?.booth?
      fixture(api,s*room.custom.site.left,5.91,0,0,s):fixture(api,room.entry+1.8*s,5.91,0,0,-s)
    board(place,1.459,p,p.seed,
      ['postStaff'+first,'postDuties',material])
    board(fixture(api,-17.5*s,14.295,0,0,s),1.527,p,p.seed+1,
      ['postStaff1','postStaff'+opposite,'postOctober'])
    board(fixture(api,s*8.95,39.321,0,0,s),.366,p,p.seed+2,
      ['postStaff5','postDuties','postStaff4'])
    const x=s*13.742
    if(p.complexity>.414){
      board(fixture(api,x,27.285,mainFloor,0,-s),1.514,p,p.seed+3,
        ['postStaff1','postOctober','postDuties'])
    }
  }
}
