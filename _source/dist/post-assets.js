import {postKit} from './post-kit.js'
import {postRoll,mainFloor} from './post-plan.js'
import {letterPile,packet} from './post-stock.js'
const {fixture,ink,red,brass,rubber,zinc,silver,ceramic,paper,finishes,front,up,down,tint,sides,unit}=postKit
const beech=[.436,.293,.161],teak=[.239,.091,.044],board=[.423,.355,.258]
const lip=[.066,.062,.047],surface=.839
const tarp=[[.092,.162,.241],[.13,.205,.157],[.322,.194,.073],[.289,.102,.069]]

function taskLight(t,p,lamp){
  const {block,rod}=t
  const {ox:x,oy:y,power,tint:colour}=lamp,h=p.bar
  // A 4 ft lamp sits in a 1.27 m pressed enamel batten. The edge of
  // the folded shade covers the tube from the operator's usual stance.
  block(x,y,h+.011,1.278,.147,.053,ceramic,835,0,16)
  block(x,y,h+.001,1.254,.139,.014,power?paper:zinc,835,0,32)
  block(x,y-.07,h-.029,1.281,.009,.054,zinc)
  for(const s of sides){
    const u=x+s*.614
    block(u,y,h-.05,.037,.108,.073,rubber,840,0,16)
    block(x+s*.594,y,h-.034,.019,.058,.042,ceramic,840)
    block(x+s*.468,.029,h+.024,.036,.457,.035,zinc,836)
    block(x+s*.468,.219,p.top,.036,.042,h+.038-p.top,zinc,836)
  }
  rod([x-.59,y,h-.024],[x+.59,y,h-.024],.019,power?tint(colour,1.86+power*2.7):zinc,power?839:840,p.priority?10:6)
  if(p.priority){
    rod([x+.281,.203,h+.04],[x+.314,.29,h-.042],.006,ink,840)
    rod([x+.314,.29,h-.042],[x+.343,.38,h-.109],.006,ink,840)
    block(x+.522,y-.078,h+.014,.049,.004,.016,red)
  }
}
function stationBody(t,p){
  const {block,shadow,label,rod,screw}=t
  const enamel=finishes[p.shade],deck=p.wood?beech:board
  shadow(0,0,0,3.47,1.518,.109,.418)
  for(const s of sides){
    const x=s*1.391
    for(const k of sides){
      const y=k*.423
      shadow(x,y,0,.224,.239,.552,.41)
      block(x,y,0,.097,.094,.035,rubber,840,0,16)
      block(x,y,.035,.067,.068,.756,enamel)
      if(p.priority){
        block(x,y,.048,.072,.076,.057,zinc,836)
        screw(x,y-.039,.082,.009)
        screw(x,y-.038,.724,.008)
      }
    }
    block(x,0,.209,.057,.857,.052,enamel)
    block(x,0,.726,.061,.9,.046,enamel)
    block(0,s*.422,.726,2.77,.057,.055,enamel)
  }
  block(0,.412,.209,2.731,.073,.043,enamel)
  rod([-1.391,-.066,.221],[1.391,-.066,.221],.024,zinc,836,8)
  for(const s of sides)block(.754*s,-.073,.245,.501,.178,.028,lip,846)
  // Two worktops and a narrow butt joint. Trestles leave room beneath
  // for the blue letter trays and the sorter’s boots.
  for(const s of sides){
    block(.748*s,0,.782,1.493,1.076,.057,deck,837,0,16)
    block(.748*s,-.538,.786,1.493,.022,.042,p.wood?teak:lip,837)
    if(p.priority)block(.748*s,-.553,.797,1.478,.011,.014,deck,837)
  }
  block(0,.362,.84,2.908,.276,.063,enamel)
  for(const s of sides){
    block(s*1.452,.271,surface,.051,.502,p.top-surface,enamel)
    block(s*1.448,.009,surface,.064,.03,p.top-surface,lip,840)
    block(s*1.447,.269,p.top-.015,.067,.526,.039,enamel)
    if(p.priority)for(const z of [.902,1.378,p.top-.047])screw(s*1.451,-.01,z,.008)
  }
  block(0,.494,surface+.01,2.857,.033,p.top-surface-.014,enamel,835,0,1|2|4)
  block(0,.255,p.top-.025,2.898,.49,.038,enamel)
  block(0,.006,p.top-.031,2.905,.024,.044,p.wood?teak:lip,p.wood?837:835)
  // An enamel location board above the strip can be read from either
  // end of the hall. The drop-in cards on each shelf are independent.
  const side=p.number%2?1:-1,a=side*1.011
  const z=p.top+.31
  for(const k of sides)block(a+k*.188,.321,p.top,.02,.025,.336,zinc,836)
  block(a,.307,z-.097,.524,.028,.194,ink)
  label(p.lastRun?'postRoute22':'postWalk'+(p.number%8),a,.29,z,.506,p.lastRun?.144:.177,601,1.23)
  t.print('postSlot'+p.number,[a,.323,z],[-.278,0,0],[0,0,-.153],[0,1,0],601)
  for(const lamp of p.lamps)taskLight(t,p,lamp)
}

function scoop(t,x,y,z,w,h,p){
  // Scalloped plywood separators, like those in a travelling post
  // office. Share vertices all the way up each curved lip.
  const profile=p.priority?[[0,0],[.16,.045],[.5,.071],[.84,.045],[1,0]]:[[0,0],[.5,.06],[1,0]]
  const {api,pt,dir,colour}=t
  for(let i=0;i<profile.length;i++){
    const [a,u]=profile[i],height=z+h*a
    const [b,v]=profile[Math.max(0,i-1)],[c,r]=profile[Math.min(profile.length-1,i+1)]
    const n=unit([0,(b-c)*h,r-v])
    const lt=colour(beech,n,[x,y+u,height])
    for(const k of sides){
      const o=x+k*w*.5
      api.vert(pt([o,y+u,height]),dir(n),845,k>0?1:0,a,lt)
    }
    for(const k of sides){
      const o=x+k*w*.5,axis=[k,0,0]
      const near=[o,y+u,height],far=[o,.471,height]
      api.vert(pt(near),dir(axis),845,0,a,colour(teak,axis,near,.923))
      const q=api.vert(pt(far),dir(axis),845,1,a,colour(teak,axis,far,.44))
      if(i)api.quad(q-7,q-6,q-1,q)
      if(i&&k<0)api.quad(q-9,q-8,q-3,q-2)
    }
  }
}
function pocketBank(t,p,profile){
  const {face,quad,block,label,colour,api,pt,dir}=t
  const {wood,bins,levels,priority,style}=p
  const packets=style==='packets',auto=style==='inward',scooped=style==='walks'
  const palette=finishes[p.shade]
  const slat=wood?teak:tint(palette,1.31),m=wood?837:835
  const rear=wood?tint(teak,.609):tint(palette,.587),track=wood?lip:tint(palette,.693)
  const base=surface+.019,cell=2.866/bins,step=(p.top-.03-base)/levels
  const x0=-1.433,start=.025
  const X=j=>x0+cell*j,Z=i=>base+step*i
  const timing=postRoll(p.key^0x335b8327)
  const cleared=Math.floor(timing()*levels)
  const activity=.72+timing()*.498
  const departures=Array.from({length:bins},()=>timing()<.227?.519:1.101)
  for(let l=0;l<levels;l++){
    const z=Z(l),shift=auto?.017*l:0,depth=.448-shift
    const frontY=start+shift
    // Recesses have their own indirect return. The horizontal shelf
    // samples the bright front edge and occluded rear edge separately.
    for(const k of sides){
      const n=k>0?up:down,v=dir(n),h=z+(k>0?.009:0)
      for(let j=0;j<=bins;j++){
        const a=[X(j),frontY,h],b=[X(j),frontY+depth,h]
        const i=api.vert(pt(a),v,m,j/bins,0,colour(slat,n,a,.891))
        api.vert(pt(b),v,m,j/bins,1,colour(slat,n,b,.383))
        if(j)api.quad(i-2,i,i-1,i+1)
      }
    }
    face([x0,.469,z],[2.866,0,0],[0,0,step],front,rear,m,.61)
    block(0,frontY,z-.006,2.857,.025,.032,track,m,0,1|2|8|16)
    face([x0,frontY-.013,z+.022],[2.866,0,0],[0,0,.004],front,wood?beech:zinc,m)
    for(let j=0;j<bins;j++){
      const index=l*bins+j
      const rand=postRoll(p.key^Math.imul(index+1,0x7816e9a1))
      const x=X(j)+cell*.5
      const name=(p.number+7*l+3*j)%20
      if(rand()>.016*profile.wear){
        const route=p.lastRun&&l===cleared?22:profile.weirdness>.773&&j===bins-1&&l===2?21:name
        label('postRoute'+route,x,frontY-.014,z+.0095,Math.min(.141,cell*.61),.0255,600,.932)
      }
      if(j){
        if(scooped)scoop(t,X(j),start+.005,z+.011,.012,step-.012,p)
        else if(auto){
          const a=X(j),u=frontY+.025,slant=.047
          const n=unit([step,0,-slant])
          for(const k of sides){
            const x=a+.004*k
            quad([x,u,z+.017],[x,.466,z+.017],[x+slant,u+.013,z+step],[x+slant,.466,z+step],tint(n,k),track)
          }
          quad([a-.005,u,z+.017],[a+.005,u,z+.017],[a+slant-.005,u+.013,z+step],[a+slant+.005,u+.013,z+step],front,zinc)
        }else if(!l){
          // A full-height stamped partition. There is no need to cut
          // this profile into separate boxes between every pair of lips.
          block(X(j),.25,base,.012,.439,p.top-base-.026,slat,m,0,8|16|32)
        }
      }
      // The duty has its own departure board. Whole walks can be clear
      // already, while longer-running destinations keep accumulating.
      const late=p.lastRun&&l===cleared
      const pressure=activity*departures[j]*(l===cleared&&!late?.383:1)
      const rate=Math.min(.99,(.171+.898*profile.clutter)*pressure)
      if(profile.clutter<=0||rand()>rate&&!(late&&j===Math.floor(bins/2)))continue
      const span=auto?cell-.068:cell-.025
      const a=x+(auto?.028:0),z0=z+.00932
      const h=step*(.071+.72*rand()**1.36),w=Math.min(.381,span)*(.773+.211*rand())
      if(packets&&rand()<.604){
        const d=.213+.104*rand()
        packet(t,rand,a,frontY+d*.5+.021,z0,w,d,h,false)
      }else if(auto){
        // A wedge of letters stands on its bottom edges. Both the front
        // cover and the side edges share the actual rake of the stack.
        const ht=Math.min(step-.039,.108),wd=Math.min(.195,span-.005)
        const y=frontY+.055+.119*rand()
        const tilt=.023+.046*rand(),run=Math.min(.457-y-tilt,.013+.103*rand())
        const right=[wd,0,0],drop=[0,-tilt,-ht]
        t.print('postEnv'+(index%8),[a,y+tilt*.5,z0+ht*.5],right,drop,unit([0,-ht,tilt]),600,.799)
        face([a-wd*.5,y+tilt,z0+ht],right,[0,run,0],up,paper,841,.751)
        for(const k of sides)face([a+k*wd*.5,y,z0],[0,run,0],[0,tilt,ht],[k,0,0],paper,841,.616)
      }else{
        const y=frontY+.107+(.104*rand()-.044)*profile.disorder
        const width=Math.min(w,.228)
        const limits=[cell*.5-.008,frontY+.014,.466]
        letterPile(t,rand,a,y,z0,width,.142,h*.859,profile.disorder,priority&&rand()<.497?1:0,late?4:index,!priority,limits)
      }
    }
  }
}

function scale(t,r,x,full,stock){
  const {block,rod,label,shadow,screw}=t,y=-.287,z=surface
  shadow(x,y,z,.431,.383,.442,.232)
  block(x,y,z,.363,.323,.039,lip)
  block(x,y,z+.035,.345,.317,.177,ceramic,835,full?.017:0)
  block(x-.046,y-.159,z+.049,.189,.016,.154,ink,840)
  label('postBalance',x-.046,y-.169,z+.126,.153,.151,601)
  label('postSlot'+(stock%16),x+.105,y-.163,z+.159,.072,.039)
  rod([x+.104,y-.158,z+.106],[x+.104,y-.193,z+.106],.026,ink,840,10)
  t.cap([x+.104,y-.193,z+.106],front,.025,zinc,836,10)
  if(full)for(const s of sides)screw(x+.108+s*.039,y-.163,z+.066,.0045)
  block(x,y,z+.211,.157,.16,.031,zinc)
  block(x,y,z+.242,.392,.326,.025,silver,836)
  block(x,y+.156,z+.266,.389,.012,.036,zinc,836)
  if(stock)packet(t,r,x,y,z+.267,.221,.162,.079,full)
}
function cancel(t,x,stock,full){
  const {block,rod,shadow,label}=t,y=-.251,z=surface,c=[.18,.202,.181]
  shadow(x,y,z,.431,.422,.41,.29)
  block(x,y,z,.401,.358,.043,rubber,840)
  block(x,y+.081,z+.043,.398,.196,.235,c,835,full?.016:0)
  block(x,y-.024,z+.16,.39,.067,.115,ceramic,835)
  block(x,y-.064,z+.161,.38,.012,.03,zinc,836)
  label('postWarning',x+.028,y-.072,z+.224,.103,.057)
  for(const s of sides){
    const u=x+s*.148
    block(u,y-.016,z+.051,.031,.083,.162,zinc)
    rod([u-.011,y-.029,z+.118],[u+.011,y-.029,z+.118],.059,ink,846,10)
  }
  rod([x-.182,y-.044,z+.117],[x+.182,y-.044,z+.117],.021,zinc,836,8)
  block(x,y-.096,z+.041,.329,.123,.014,silver,836)
  block(x-.127,y-.037,z+.276,.043,.039,.018,red)
  if(stock)t.sheet('postEnv6',x,y-.091,z+.057,.209,.115,.044)
}
function kit(t,x,r,detail){
  const {block,shadow,rod}=t,z=surface,y=-.251
  shadow(x,y,z,.273,.25,.286)
  block(x,y,z,.231,.167,.029,ink,840,detail?.009:0)
  block(x,y,z+.029,.225,.161,.006,red,846)
  for(const k of sides){
    const a=x+.057*k
    block(a,y,z+.036,.076,.051,.025,zinc,836)
    rod([a,y,z+.059],[a,y,z+.129],.014,teak,837,7)
    rod([a,y,z+.115],[a,y,z+.158],.027,teak,837,9)
    t.cap([a,y,z+.158],up,.027,teak,837,10)
  }
  const shade=r()<.45?red:lip
  block(x,y+.112,z,.245,.04,.108,shade)
  t.label('postCase1',x,y+.089,z+.064,.191,.063)
}

export function postTub(t,r,x,y,z,width,depth,height,stock=true,detail=false){
  const {block,shadow,label}=t,w=width,d=depth,h=height,colour=tarp[Math.floor(r()*tarp.length)]
  shadow(x,y,z,w+.076,d+.084,.361,.151)
  block(x,y,z,w-.027,d-.026,.023,tint(colour,.469),840,0,16)
  for(const s of sides){
    const a=x+s*(w*.5-.013),b=y+s*(d*.5-.013)
    block(a,y,z+.011,.023,d-.05,h-.021,colour,840,0,16|8)
    block(x,b,z+.011,w,.023,h-.021,colour,840,0,16)
    block(a,y,z+h-.034,.036,d,.028,tint(colour,1.17),840,0,16)
    block(x,b,z+h-.034,w+.012,.036,.028,tint(colour,1.17),840,0,16)
    if(detail)for(const q of sides){
      block(x+w*.39*s,y+q*d*.5,z+.02,.011,.013,h-.052,colour,840)
    }
  }
  const front=y-d*.5
  block(x,front-.01,z+h*.703,.146,.017,.041,ink,840)
  block(x,front-.015,z+h*.717,.115,.021,.015,colour,840)
  label('postWalk'+(Math.floor(r()*8)),x,front-.002,z+h*.352,.17,.062)
  if(stock){
    // The compressed layer takes the weight. Envelopes above its fold
    // lean into the next row with matched feet, tops and side clearance.
    const n=4+Math.floor(r()*6),columns=w>.504?2:1,span=(w-.064)/columns
    const base=z+h-.079,spacing=(d-.125)/n,lean=.039
    for(let j=0;j<columns;j++)for(let i=0;i<n;i++){
      const width=Math.min(span-.026,.154+.068*r())
      const a=x+(j-.5*(columns-1))*span+(r()-.5)*Math.min(.077,span-width-.006)
      const b=y-.5*d+.036+spacing*(i+.22*r())
      const yaw=(r()-.5)*.009,rise=.093+.042*r()
      const depth=lean+.008*(rise-.091)
      const normal=unit([rise*yaw/width,-rise,depth])
      t.print('postEnv'+((i+3*j)%8),[a,b+depth*.5,base+rise*.5],[width,yaw,0],[0,-depth,-rise],normal,600,.811)
    }
    block(x,y,z+.023,w-.056,d-.056,h-.102,tint(paper,.54),841,0,15|16)
  }
}

function workingSurface(t,p,profile){
  const large=p.priority,rate=profile.clutter
  const stamp=p.style==='inward',pack=p.style==='packets'
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.479,r=postRoll(p.key^Math.imul(i+1,0x50c7136b))
    const y=-.231+.052*profile.disorder*(r()-.5)
    const stock=rate>0&&r()<.21+.75*rate
    if(i===1&&pack){scale(t,r,x,large,stock?1:0);continue}
    if(i===4&&stamp){cancel(t,x,stock,large);continue}
    if(i===5&&p.style==='letters'&&profile.density>.316){kit(t,x,r,large);continue}
    if(!stock)continue
    if((i===0||i===5)&&r()<.539){
      postTub(t,r,x,y,surface,.415,.314,.161,true,large)
    }else if(pack&&r()<.346){
      packet(t,r,x,y,surface,.29,.232,.13,large)
    }else{
      const k=r()<.47?1:2
      for(let j=0;j<k;j++){
        const a=x+(j-(k-1)/2)*.215
        const h=.003+.103*r(),w=k>1?.177:.228
        const half=k>1?.106:.231
        letterPile(t,r,a,y,surface,w,.122,h,profile.disorder,large?3:1,p.number+i+j,false,[half,y-.098,-.046])
        if(large&&r()<.722)letterPile(t,r,a,y-.18,surface,w*.923,.101,.002,profile.disorder,2,p.number+i+j+1,false,[half,-.52,y-.1])
      }
    }
  }
  const r=postRoll(p.key^0x7832993)
  for(const k of sides){
    if(rate<=0||r()>.097+.814*rate)continue
    postTub(t,r,.627*k,-.079,0,.565,.383,.185,true,large)
  }
  if(rate>.18&&large){
    t.sheet('postDuties',.074,.042,surface+.001,.194,.211,.081)
    t.label('postManifest',-.027,-.024,p.top-.178,.159,.229,600,.946,-.048)
    for(const k of sides){
      const x=.059*k
      t.rod([x,.011,p.top+.006],[x,-.029,p.top-.081],.0037,brass)
      t.screw(x,-.032,p.top-.081,.004)
    }
  }
}

export function sortingBench(room,api,p){
  // A lip shadows its own pocket, but it does not shadow a neighbour
  // as a solid cabinet would. Model the local return from the two
  // battens inside that broad blocker as a pair of finite line sources.
  const output=.83*2**(1.47*(room.profile.lighting-.5))
  const spill=(n,q)=>{
    if(q[2]<surface||q[2]>p.top||q[1]>.483||n[1]>.51)return
    const u=q[0],v=q[1],h=p.bar-.053-q[2]
    const reward=(.62+.31*n[2]-.34*n[1])*output*(1-.71*Math.max(0,v)*1.99)
    let R=0,G=0,B=0
    for(const l of p.lamps)if(l.power){
      const dx=Math.max(0,Math.abs(u-l.ox)-.49),dy=v-l.oy
      const light=l.power*reward/(.263+dx*dx+dy*dy+h*h)
      R+=l.tint[0]*light;G+=l.tint[1]*light;B+=l.tint[2]*light
    }
    return [R,G,B]
  }
  const t=fixture(api,p.x,p.y,mainFloor,p.dx,p.dy,spill)
  stationBody(t,p)
  pocketBank(t,p,room.profile)
  workingSurface(t,p,room.profile)
}
