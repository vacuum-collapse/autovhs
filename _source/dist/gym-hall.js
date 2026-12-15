import {rolledGoal} from './gym-survey.js'
// The depth of each corridor defines which side of a masonry wall is
// actually visible. The closed service voids have no ceiling or flooring.
// Retain the outside entrance and exit faces for a look back from the pool.
const up=[0,0,1],down=[0,0,-1],sides=[-1,1]
export function masonry(room,api){
  const {face}=api,{parts,sign,far}=room.custom,{entry,exit,depth}=room
  const inlet=room.custom.crossing?.inlet,outlet=room.custom.crossing?.outlet
  const hall=(a,b)=>a===15.8||b===42.2||a===11.24||b===49.74||a===53.93
  const across=(x,X,y,z,Z,n,scale=.51)=>{
    if(X>x&&Z>z)face([x,y,z],[X-x,0,0],[0,0,Z-z],[0,n,0],65,scale)
  }
  const along=(x,y,Y,z,Z,n,scale=.51)=>{
    if(Y>y&&Z>z)face([x,y,z],[0,Y-y,0],[0,0,Z-z],[n,0,0],65,scale)
  }
  for(const [x,y,X,Y,z,Z] of parts){
    const w=X-x,d=Y-y
    // A transverse wall has a 200 mm return. Keep both jambs including
    // the little reveal above the tighter pairs of fire doors.
    if(d<.21){
      if(y===0||Y===depth){
        const cx=y===0?entry:exit
        across(x,X,y===0?y:Y,z,Z,y===0?-1:1,.876)
        const run=y===0&&inlet
        across(Math.max(x,run?run.l:cx-1.83),Math.min(X,run?run.r:cx+1.83),y===0?Y:y,z,Z,y===0?1:-1)
      }else if(hall(y,Y)){
        if(y===15.8||Y===42.2){
          const front=y===15.8
          across(x,X,front?Y:y,z,Z,front?1:-1,.585)
          if(front)across(x,X,y,z,Math.min(2.76,Z),-1)
          else {
            across(Math.max(x,sign*far-1.83),Math.min(X,sign*far+1.83),Y,z,Math.min(2.76,Z),1)
            if(outlet)across(Math.max(x,outlet.l),Math.min(X,outlet.r),Y,z,Math.min(2.76,Z),1)
          }
        }else{
          across(x,X,y===53.93?y:Y,z,Z,y===53.93?-1:1)
          const run=y===11.24?inlet:Y===49.74?outlet:null
          if(run)across(Math.max(x,run.l),Math.min(X,run.r),y,z,Z,-1)
          if(outlet&&Y===49.74)across(Math.max(x,sign*far-1.83),Math.min(X,sign*far+1.83),y,z,Z,-1)
        }
      }else{
        across(x,X,y,z,Z,-1)
        across(x,X,Y,z,Z,1)
      }
      for(const s of sides)along(s<0?x:X,y,Y,z,Z,s,.74)
      if(z>.01)face([x,y,z],[w,0,0],[0,d,0],down,65,.8)
      if(Z<2.76)face([x,y,Z],[w,0,0],[0,d,0],up,65,.8)
      continue
    }
    const mid=(x+X)*.5
    if(Math.abs(mid)>23)continue
    if(Math.abs(mid)>18){
      const inward=mid>0?-1:1,wall=mid>0?x:X
      along(wall,11.44,16,0,2.76,inward)
      along(wall,16,42,0,Z,inward,.58)
      along(wall,49.74,53.93,0,2.76,inward)
    }else{
      const path=y===0?entry:y===42?sign*far:exit,inward=mid>path?-1:1
      along(inward<0?x:X,y,Y,z,Z,inward)
    }
  }
}

// Diffuse return from the high wired-glass bands on the end walls. The
// stripes between each opening remain in their original positions as the
// practicals change. Preserve the existing fluorescent circuit split.
export function courtLight(sample,panes){
  const strips=Array.from({length:384},(_,i)=>{
    const y=(i+.5)*26/384-13
    let amount=0
    for(const [u,level] of panes){
      const d=(Math.abs(y)-u)*.739
      amount+=level/((1+d*d)*(1+d*d))
    }
    return amount
  })
  return (x,y,z,n,floor=false)=>{
    const c=sample(x,y,z,n,floor)
    if(y<16||y>42)return c
    const light=strips[Math.min(383,Math.floor((y-16)*384/26))]
    const dx=Math.abs(x)
    const transfer=(1.+.8*Math.max(0,Math.sign(x)*n[0]))*
      (.357+.643*Math.max(n[2],0))*(.041+.187*Math.exp((dx-18.3)*.361))
    const b=light*transfer
    c[0]+=.712*b;c[1]+=.947*b;c[2]+=1.32*b
    return c
  }
}
// The flat surround, pressed recess and folded lift-pull share a datum
// on each leaf, including a leaf which has swung out from the carcass.
// A 1970s order fitted a separate lock escutcheon above a nickel lever.
export function lockerCatch(api,frame,v,handle,lever,nickel,iron,showLock){
  const {f,normal,at}=frame
  const {vert,quad}=api
  const x=handle
  const lift=(u,z,w,shape)=>{
    for(let i=0;i<shape.length;i++){
      const [d,h,depth,tone]=shape[i],rise=Math.sign(i-1)*Math.sqrt(1.-depth*depth)
      const n=normal.map((p,j)=>depth*p+up[j]*rise)
      for(const m of sides){
        const p=at(u+.5*w*m,v+d,z+h)
        const c=nickel.map(a=>a*tone)
        c.banks=nickel.banks
        const id=vert(p,n,131,m*.5+.5,i/(shape.length-1),c)
        if(m>0&&i)quad(id-3,id-2,id-1,id)
      }
    }
  }
  if(lever){
    f(x,v+.001,1.116,.085,.114,nickel,414)
    f(x,v+.003,1.141,.061,.061,nickel,134)
    f(x,v+.001,1.009,.042,.093,iron)
    lift(x,1.011,.028,[[.001,0,.49,.21],[.024,.013,.93,.69],[.026,.082,.92,.89],[.002,.092,.03,1.]])
    f(x,v+.027,1.038,.017,.041,iron)
  }else{
    f(x,v+.001,1.008,.094,.191,nickel,414)
    if(showLock)f(x,v+.004,1.124,.051,.051,nickel,134)
    else f(x,v+.003,1.128,.014,.017,iron)
    lift(x,1.077,.059,[[.003,.014,.14,.351],[.019,-.002,.941,.62],
      [.022,.018,.883,1.28],[.014,.022,.316,.918],[.002,.022,.03,.521]])
    f(x,v+.0225,1.081,.039,.006,iron)
  }
}
// Two period fittings can occupy the same attachment on the longitudinal
// channel. The reflector, throat and cool-running ballast are continuous
// spun profiles. A fluorescent replacement is suspended by a pair of rods.
export function installLights(room,api,fit){
  const {highBays,court}=room.custom,{vert,quad,face}=api
  const {steel,white,block,rod,tint,rand}=fit
  const dark=tint(steel,.382)
  for(const {x,y,power:p,hidden} of highBays){
    if(hidden)continue
    const live=p>0
    const strength=live?p*(.946+rand()*.185):0
    if(court.pendants){
      rod([x,y,6.852],[x,y,7.069],.019,dark,131,5)
      const glint=live?.98:.31,hue=tint(white,.586+.289*glint)
      // radius, elevation, horizontal normal, vertical normal, return
      const rim=[[.286,6.346,0,-1,.21],[.307,6.346,.72,-.69,.67],
         [.311,6.364,1,0,.81],[.304,6.375,.931,.365,1.26],
         [.292,6.376,.829,.56,.58],[.244,6.473,.921,.393,.93],
         [.162,6.598,.764,.645,1.09],[.091,6.632,.36,.932,.82],
         [.091,6.653,1,0,.39],[.118,6.665,1,0,.54],
         [.118,6.823,.968,.25,.71],[.086,6.849,.42,.907,.56],[0,6.854,0,1,.46]]
      const sides=12
      for(let j=0;j<rim.length;j++){
        const [r,z,d,n,g]=rim[j]
        for(let i=0;i<=sides;i++){
          const a=i*Math.PI*2/sides,c=Math.cos(a),s=Math.sin(a)
          const light=tint(hue,g*(.63+.229*c+.068*s+.186*glint))
          const id=vert([x+r*c,y+r*s,z],[d*c,d*s,n],400,i/sides,j,light)
          if(i&&j)quad(id-sides-2,id-sides-1,id-1,id)
        }
      }
      const shade=live?tint([1.66,1.562,1.414],strength):tint(steel,.519)
      // The clear lens is held below a white enamelled reflector. A
      // circular aperture cut into one square is cheaper than a fan and
      // cannot leak through the rim as the remote mesh streams in.
      face([x-.29,y-.29,6.353],[.58,0,0],[0,.58,0],down,401,2,shade)
    }else{
      for(const d of [-.582,.582])rod([x+d,y,6.506],[x,y,7.078],.011,steel,43)
      block(x,y,6.433,1.735,.625,.166,tint(steel,.691),400)
      block(x,y,6.397,1.686,.578,.085,tint(white,.497),40)
      const shade=live?tint([1.047,1.04,.878],strength):tint(steel,.518)
      face([x-.824,y-.264,6.393],[1.648,0,0],[0,.528,0],down,135,2,shade)
      for(const d of [-.763,.763])
        block(x+d,y,6.383,.027,.584,.022,dark,40)
      for(const sy of [-1,1])rod([x-.779,y+sy*.129,6.376],[x+.779,y+sy*.129,6.376],.006,dark,131,4)
    }
  }
}
// The roller and mounting straps stay on the trusses. The UV channels
// carry distance along the roller and height above the weighted hem.
export function installDivider(api,x){
  if(!x)return
  const {box,vert,quad,tube}=api
  const rail=[.063,.089,.092],strap=[.24,.249,.223]
  for(const y of [20.64,24.8,28.96,33.12]){
    box(x-.106,y-.067,6.53,x+.106,y+.067,7.218,404,2,strap)
    box(x-.239,y-.09,6.362,x+.239,y+.09,6.61,404,2,rail)
  }
  tube([x,17.92,6.441],[x,36.08,6.441],.157,403,strap,14)
  box(x-.191,17.78,6.258,x+.191,18.127,6.643,404,2,rail)
  box(x-.191,35.873,6.258,x+.191,36.22,6.643,404,2,rail)
  const n=[-Math.sign(x),0,0]
  for(let i=0;i<=96;i++)for(let j=0;j<=8;j++){
    const u=i/96,v=j/8
    const a=vert([x,18+18*u,6.41-.17*v],n,921,u,v,[.58,.556,.484])
    if(i&&j)quad(a-10,a-9,a-1,a)
  }
  // A steel tube, capped at both ends by the webbing pockets.
  box(x-.059,18,6.162,x+.059,36,6.247,922,.74,rail)
}

// Sweep a bent steel channel or a bullnosed maple board. UV.y stores the
// length of the lever arm for the one hinged seat that can move. The end
// caps are independent of the smooth normals around each broad edge.
function extrusion(api,x,w,y,z,profile,m,col,closed=false){
  const {vert,quad}=api
  const sideColor=(factor)=>col.map(t=>t*factor)
  const point=([d,h],s)=>[x+.5*w*s,y+d,z+h]
  for(let j=0;j<profile.length;j++){
    const [d,h,ny,nz,shade]=profile[j],light=sideColor(shade)
    for(const s of sides){
      const id=vert(point([d,h],s),[0,ny,nz],m,.5*s+.5,d,light)
      if(j&&s===1)quad(id-3,id-2,id-1,id)
    }
  }
  if(!closed)return
  for(const s of sides){
    let first
    for(let j=0;j<profile.length-1;j++){
      const p=profile[j]
      const id=vert(point(p,s),[s,0,0],m,.5,p[0],sideColor(.549))
      if(!j)first=id
      if(j>1)quad(first,id-1,id,id)
    }
  }
}

export function installSeating(room,api,fit){
  const {sign,retracted,court}=room.custom
  const {light,block,rod,shadow,tint,ink,steel,white,teal,oak,honey,rand}=fit
  const {face,letter}=api
  const lane=tint(ink,1.56),black=tint(steel,.119),shoe=tint(steel,.551)
  const pale=[.706,.547,.276]
  const steelAt=[.173,.173,.166]
  // The bottom of one bench can catch on its spring return. The shape
  // is built at the resting angle, hinged 258 mm behind its front arris.
  const profile=[
    [-.005,.296,0,-1,.29],[-.016,.303,-.84,-.54,.48],
    [-.017,.375,-1,0,.775],[-.012,.389,-.78,.626,1.077],
    [-.003,.393,0,1,1.23],[.251,.393,0,1,1.06],
    [.26,.386,.764,.645,.891],[.26,.309,1,0,.565],
    [.251,.296,.341,-.94,.317],[-.005,.296,0,-1,.29]]
  const steelLip=[[.004,.012,0,-1,.39],[.0,.019,-1,0,.71],[.0,.069,-1,0,1.09],
    [.006,.073,-.33,.945,1.16],[.09,.073,0,1,.71]]
  const front=(x,y,z,w,h,color,m=20)=>face([x-.5*w,y,z],[w,0,0],[0,0,h],[0,-1,0],m,12,color)
  const top=(x,y,z,w,d,color,m=20)=>face([x-.5*w,y,z],[w,0,0],[0,d,0],up,m,12,color)
  for(const s of sides){
    const spec=court.stands
    if(s>0&&spec?.single)continue
    const center=sign*(s*6.79+(spec?.delta||0)),folded=s===1&&retracted
    const w=spec?.width??4.62+.51*court.density,gap=6.26-w-.026
    const rows=spec?.sliver?spec.rows:folded?court.rows:Math.max(4,court.rows-(s===1?1:0))
    const depth=folded?.081:s===-1&&court.visitorTread?court.visitorTread:.562+.038*court.scale
    const rise=.325
    const start=41.87-rows*depth
    const striped=court.scheme%2===0
    for(const half of spec?.sliver?[sign]:sides){
      const x=center+half*3.13,left=x-.5*w
      for(let j=0;j<rows;j++){
        const z=rise*j,y=start+j*depth
        const local=light(x,y,.49+z,up)
        const beam=tint(tint(oak,local),.67+.12*rand())
        const plank=tint(tint(honey,local),.854+.29*rand())
        const frame=tint(steelAt,local)
        if(folded){
          // A telescoped bank presents the seat faces vertically, set
          // back by the exact guide-shoe depth of the preceding tread.
          const c=striped?tint(tint(teal,local),.965+.069*(j%3)):plank
          block(x,y+.053,z+.016,w,.104,.284,c,403)
          block(x,y+.02,z+.267,w+.011,.06,.021,tint(c,.718),403)
          front(x,y-.009,z+.035,w-.018,.021,tint(ink,1.08))
          if(half<0){
            block(center,y+.052,z+.017,gap,.103,.288,lane)
            front(center,y-.001,z+.229,gap-.086,.028,shoe,131)
            front(center,y-.003,z+.031,gap-.048,.031,black)
          }
          if(striped){
            for(const a of sides)front(x+a*.54,y-.002,z+.013,.334,.296,tint(pale,local),403)
            if(j===Math.floor(rows*.5))front(x,y-.004,z+.013,.764,.296,tint(pale,local),403)
          }
          continue
        }
        // Open under the tread. Nested channels rest on steel feet.
        // The narrow end remains open, showing the diagonal stay behind it.
        const end=x+half*(w*.5-.045),inner=x-half*(w*.5-.078)
        const deck=tint(beam,.725),lip=tint(frame,.914)
        const underside=tint(beam,.211)
        front(x,y+.293,z+.25,w-.068,.141,underside,403)
        top(x,y+.025,z+.251,w-.031,depth-.017,deck,403)
        extrusion(api,x,w-.018,y+.019,z+.162,steelLip,404,lip)
        front(x,y+.019,z+.234,w-.018,.018,tint(deck,.79),403)
        const moving=s===-1&&half===sign&&j===0
        extrusion(api,x,w,y,z,profile,moving?402:403,plank,true)
        // Four bent brackets with a relieved slot. A common rail and
        // roller frame run the full width under each row.
        for(let k=0;k<5;k++){
          const a=left+.244+(w-.488)*.25*k
          const leg=tint(frame,.662)
          front(a,y+.049,z+.091,.057,.206,leg,404)
          front(a,y+.047,z+.128,.015,.082,black)
          top(a,y+.047,z+.294,.066,.226,lip,404)
          if(j&&k%2===0)rod([a,y+.282,.05],[a,y+.276,z+.229],.031,shoe,404,4)
          if(j===0){
            block(a,y+.106,0,.14,.181,.036,black)
            front(a,y+.014,.013,.081,.017,lip,131)
            shadow(a,y+.187,.819,.741)
          }
        }
        if(j===0&&half<0&&!moving){
          front(x-.841,y-.021,.315,.18,.042,tint(white,.622))
          letter('BAY '+(s<0?'A':'B'),[x-.841,y-.022,.335],[0,-1,0],.024,ink,.153)
        }
        for(const a of [end,inner]){
          block(a,y+.27,.001,.056,.073,z+.296,tint(frame,.676),404)
          if(j<rows-1)rod([a,y+.271,z+.087],[a,y+depth+.266,.084],.017,shoe,404,5)
          if(!j)continue
          rod([a,y+.271,z+.057],[a,y-depth+.272,z-.126],.024,shoe,404,4)
        }
        if(half<0&&!spec?.sliver){
          const tread=depth*.5
          // Two shorter steps for every seating tier. A brushed strip
          // is fixed just behind each replaceable non-slip leading edge.
          for(let k=0;k<2;k++){
            const floor=z+.089+.5*rise*k,start=y+k*tread
            front(center,start,floor-.162,gap,.162,black,404)
            top(center,start,floor,gap,tread,lane,404)
            front(center,start-.002,floor-.022,gap-.017,.022,pale)
            top(center,start+.031,floor+.001,gap-.036,.034,tint(white,.521))
          }
        }
        // Tapered aisle posts and a round, three-rail outer balustrade.
        // Folded banks nest the rails inside the end section.
        const rim=end+half*.019
        rod([rim,y+.272,z+.087],[rim,y+.272,z+1.183],.019,lip,131,6)
        rod([rim,y+.272,z+.087],[rim,y+.272,z+.173],.033,shoe,404,5)
        if(j<rows-1)for(const level of [.426,.782,1.187])
          rod([rim,y+.272,z+level],[rim,y+.272+depth,z+level+rise],level>1?.027:.014,lip,131,6)
        if(j===0){
          rod([rim,y+.273,z+1.185],[rim,y-.114,z+1.002],.026,lip,131)
          rod([rim,y-.114,z+1.002],[rim,y-.114,.091],.026,lip,131)
          block(rim,y-.079,.004,.083,.176,.106,shoe,404)
        }
        if(half===1&&j%3===0&&!moving){
          const serial=String(j+1)
          front(inner+.032,y-.019,z+.313,.144,.056,tint(teal,.47))
          letter('ROW '+serial,[inner+.032,y-.021,z+.341],[0,-1,0],.031,white,.131)
        }
      }
      if(!folded){
        // Front edges remain open, with the back wall in a broad
        // pocket of shade behind the undercarriage.
        const rear=start+rows*depth-.046
        front(x,rear,.072,w-.039,(rows-1)*rise+.208,tint(ink,1.176),404)
        for(let bay=0;bay<4;bay++){
          const a=left+(bay+.5)*w/4
          for(let k=0;k<rows;k+=2)shadow(a,start+(k+.724)*depth,2.733,2.98)
        }
        // The higher edges and glazing stay clear of all the handrails.
        const back=start+rows*depth-.018,h=(rows-1)*rise
        front(x,back,h+.149,w,.602,tint(oak,half<0?.231:.246),403)
        block(x,back,h+.742,w+.013,.093,.069,tint(honey,.74),403)
      }
      for(let k=0;k<4;k++)shadow(left+(k+.5)*w/4,start+.196,2.528,1.27)
    }
    if(spec?.sliver)continue
    if(!folded){
      const origin=center+.5*gap-.121
      const topRail=rise*(rows-1)+1.052,y0=start+.32
      for(const row of [0,Math.floor(rows*.5),rows-1]){
        const y=y0+row*depth,z=rise*row+.249
        rod([origin,y,z],[origin,y,z+.804],.023,shoe,131)
        block(origin,y,z-.006,.088,.131,.044,shoe,404)
      }
      rod([origin,y0,1.053],[origin,y0+(rows-1)*depth,topRail],.026,tint(steel,.913),131,8)
      for(const y of [y0,y0+(rows-1)*depth]){
        const z=y===y0?1.053:topRail
        rod([origin,y-.024,z-.027],[origin,y+.03,z+.028],.032,shoe,404)
      }
    }else{
      shadow(center,start+.344,3.8,1.683)
      for(const side of sides)block(center+side*.435,start+.021,.01,.071,.11,rows*rise,shoe,404)
    }
  }
}
// A 14-foot school timer. Each digit is one recessed Bakelite cartridge
// containing a rectangular matrix of small incandescent lamps. The minutes
// and seconds are independent of the two score counters and period eyes.
export function installClock(room,api,fit){
  const {court,bleachers,retracted}=room.custom
  const {wallFrame,tint,teal,steel,ink,white,roll,light}=fit
  const {b,f,t,at,normal}=wallFrame(bleachers.x,42,0,-1)
  const l=light(bleachers.x,41.57,4.87,normal)
  const rim=tint(steel,.714),back=tint(ink,.583),face=tint(tint(teal,l),.684)
  const amber=[.778,.331,.089],label=[.983,.751,.42]
  const z=3.536,w=4.267
  const letters=(s,x,y,h,c,width)=>api.letter(s,at(x,.36,z+y),normal,h,c,width,{tracking:.119})
  b(0,.154,z,w,.263,2.573,back,404)
  b(0,.297,z+.023,w-.049,.037,2.528,face,404)
  for(const a of sides){
    b(a*2.091,.318,z+.012,.044,.036,2.551,rim,131)
    b(0,.317,z+1.268+1.241*a,w-.087,.039,.037,rim,131)
    b(a*1.791,.034,z-.059,.076,.064,2.863,tint(steel,.311),404)
    for(const u of [z+.09,z+.961,z+1.359,z+2.446])f(a*2.094,.338,u,.016,.018,back)
    b(a*1.082,.328,z+1.971,1.861,.036,.476,back,404)
    b(a*1.017,.328,z+1.128,1.37,.033,.787,tint(ink,.246))
    b(a*1.403,.329,z+.474,1.245,.033,.591,tint(ink,.238))
    b(a*1.401,.333,z+.073,1.277,.035,.337,back,404)
    for(const dy of [.093,.374,2.009,2.395])f(a*(dy<1?1.401:1.085),.354,z+dy,dy<1?1.269:1.857,.011,amber)
    letters(a<0?'MINUTES':'SECONDS',a*1.082,2.197,.168,label,1.548)
    letters(a<0?'HOME':'VISITOR',a*1.403,.243,.139,label,1.137)
    for(let i=0;i<8;i++){
      const y=z+1.262+.066*i
      f(a*1.879,.335,y,.201,.026,back)
      f(a*1.879,.336,y+.026,.197,.007,tint(rim,.816))
    }
  }
  // Bakelite period annunciators and the name plate left by the installer.
  b(0,.329,z+.237,1.279,.033,.736,tint(steel,.574),404)
  b(0,.341,z+.26,1.153,.016,.168,tint(ink,.86))
  letters('PERIOD',0,.553,.116,white,1.01)
  letters('DISTRICT TIME',0,.337,.061,label,1.016)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.266
    t([u,.337,z+.784],[u,.358,z+.784],.094,ink,404,9)
    f(u,.359,z+.694,.18,.18,[0,0,i===2?2:1],405)
  }
  const masks=[63,6,91,79,102,109,125,7,127,111]
  const digit=(x,y,n,pitch,change=false)=>{
    f(x,.352,z+y,pitch*5,pitch*7,[masks[n],change?masks[6]:masks[n],0],405)
  }
  // 11:47 loses a second only once, after the last row clicks.
  for(const [i,n] of [1,1,4,7].entries())digit([-1.316,-.717,.717,1.316][i],1.175,n,.099,i===3)
  for(const y of [1.341,1.663])f(0,.352,z+y,.107,.107,[0,0,2],405)
  for(const a of sides){
    const value=retracted?0:Math.floor(roll()*87)
    for(let i=0;i<court.scoreDigits;i++){
      const n=Math.floor(value/Math.pow(10,i))%10
      const u=a*1.403+((court.scoreDigits-1)*.5-i)*.391
      digit(u,.521,n,.071)
    }
  }
  // Short strain-relieved feed, drooping to the trunk above the support.
  const path=[[1.27,.152,6.105],[1.27,.152,6.174],[1.49,.117,6.197],
    [1.753,.133,6.139],[1.981,.072,6.116],[2.219,.071,6.146],[2.326,.051,6.299]]
  for(let i=1;i<path.length;i++)t(path[i-1],path[i],.016,back,404,6)
  b(2.327,.055,6.212,.139,.11,.149,tint(steel,.619),404)
  t([2.327,.077,6.359],[2.327,.077,7.127],.02,steel,131,7)
}
// Twelve hooks carry two crossing families of braided cord. The hems and
// the enameled ring share the same centre as the painted free-throw lane.
export function basket(api,fit,frame,depth,team,wallMount=false){
  const {vert,quad}=api,{tint,steel,ink,white}=fit
  const {b,t,f,at,normal,along,vertical=up}=frame
  const radius=.229,z=3.048
  const beam=tint(steel,.856),metal=tint(steel,.598),chrome=tint(steel,1.392)
  const target=[.88,.876,.793],rim=[.729,.082,.01],darkRim=[.29,.041,.013]
  // Upper bearer, folding fork and locked cross-brace. Load lands on a
  // pair of flanged girders tied back through the 5 m purlin spacing.
  for(const s of sides){
    b(s*.416,depth-.109,2.978,.061,.099,.882,beam,404)
    b(s*.408,depth-.179,3.407,.132,.082,.19,metal,404)
    if(wallMount){
      b(s*.416,.017,2.978,.127,.046,.891,metal,404)
      t([s*.416,0,3.756],[s*.416,depth-.026,3.224],.024,metal,404)
    }else{
      t([s*.417,depth-.197,3.197],[s*.719,depth-1.042,7.53],.052,steel,404,8)
      t([s*.417,depth-.168,3.542],[s*.72,depth+1.226,7.53],.036,metal,404,8)
      t([s*.417,depth-.219,3.265],[s*1.336,.068,6.813],.011,ink,43,5)
      b(s*1.336,.049,6.747,.106,.107,.194,chrome,131)
      t([s*.417,depth-.197,3.971],[-s*.465,depth-.633,5.291],.022,metal,404,5)
      t([s*.719,depth-1.042,7.53],[s*.72,depth+1.226,7.53],.041,metal,404)
      b(s*.72,depth+.043,7.34,.097,6.193,.123,metal,404)
      for(const v of [depth-2.2,depth+2.8])b(s*.72,v,7.128,.134,.116,.281,metal,404)
      for(const v of [depth-1.042,depth+1.226])
        b(s*.72,v,7.381,.138,.164,.195,chrome,404)
    }
    // Rear frame and bolted brackets around a glass 72 x 42 inch board.
    b(s*.895,depth-.026,2.89,.038,.071,1.087,beam,131)
    b(0,depth-.032,s>0?3.927:2.894,1.829,.063,.045,beam,131)
    b(s*.896,depth+.006,2.902,.027,.018,1.057,target)
    f(0,depth+.009,s>0?3.936:2.903,1.803,.027,target)
    f(s*.279,depth+.013,3.052,.051,.451,target)
    f(0,depth+.013,s>0?3.452:3.052,.511,.051,target)
    b(s*.851,depth-.015,2.847,.127,.148,.258,team,406)
    for(const h of [3.176,3.835])
      f(s*.876,depth+.017,h,.023,.023,metal,131)
  }
  // Clear float glass is a single translucent pane. The outline, edge
  // guard and pads are distinct objects on the court side of the panel.
  f(0,depth,2.905,1.793,1.046,[.47,.605,-1],68)
  b(0,depth-.022,2.831,1.834,.133,.107,team,406)
  b(0,depth-.126,3.064,.961,.059,.096,beam,404)
  b(0,depth+.019,2.997,.236,.065,.139,darkRim,404)
  b(0,depth+.136,3.004,.146,.204,.062,rim,40)
  for(const s of sides){
    t([s*.104,depth+.033,3.011],[s*.153,depth+.224,z-.002],.011,rim,40)
    for(const h of [3.019,3.111])f(s*.101,depth+.056,h,.015,.015,chrome,131)
  }
  const pos=(angle,R,h)=>[Math.sin(angle)*R,depth+.375+Math.cos(angle)*R,h]
  // Round rim and a narrow highlight along the smooth top of its enamel.
  for(let j=0;j<=32;j++)for(let k=0;k<=6;k++){
    const a=2*Math.PI*j/32,d=Math.PI*k/3
    const x=Math.sin(a),y=Math.cos(a),r=Math.cos(d),v=Math.sin(d)
    const n=normal.map((p,i)=>(p*y+along[i]*x)*r+vertical[i]*v)
    const id=vert(at(...pos(a,radius+.011*r,z+.011*v)),n,40,j/32,k/6,tint(rim,.889+.309*v))
    if(j&&k)quad(id-8,id-7,id-1,id)
  }
  const cord=tint(white,.683)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    t(pos(a,.232,z-.014),pos(a,.221,z-.033),.009,darkRim,404,4)
    for(const s of sides){
      const shape=[[.222,.029],[.196,.107],[.163,.194],[.134,.292],[.112,.384],[.116,.434]]
      for(let i=0;i<shape.length;i++){
        const [r,h]=shape[i],angle=a+s*i*Math.PI/12
        for(const v of sides){
          const id=vert(at(...pos(angle+.0051*v/r,r,z-h)),normal,frame.vertical?20:920,v*.5+.5,i*.2,cord)
          if(i&&v>0)quad(id-3,id-2,id-1,id)
        }
      }
    }
  }
}
// A 2-inch bonded foam pad hangs between its varnished nail rails. Old
// cotton-backed vinyl is pulled tight at the fasteners and wrinkles where
// the foam turns the corner, with a seam on the inside return at each end.
function cushion(api,frame,u,q,w,color){
  const {at,normal,along}=frame,{vert,quad}=api
  const positions=[-.499,-.482,-.434,0,.434,.482,.499]
  const levels=[0,.006,.024,.288,.737,.976,.994,1]
  for(let j=0;j<levels.length;j++)for(let i=0;i<positions.length;i++){
    const a=positions[i],d=levels[j],xEdge=i===0||i===6,yEdge=j===0||j===levels.length-1
    const cross=xEdge?.917:i===1||i===5?.391:.062*Math.abs(a)*2.
    const end=yEdge?.927:j===1||j===levels.length-2?.356:.039*Math.abs(d-.5)*2.
    const normalScale=Math.sqrt(Math.max(.01,1.-cross*cross-end*end))
    const n=normal.map((p,k)=>p*normalScale+Math.sign(a)*cross*along[k]+Math.sign(d-.5)*end*up[k])
    const dent=Math.max(0,1.-1.92*Math.abs(a))*.008*Math.cos(4.09*u+11.312*d)
    const dept=q+.067-.035*cross-.029*end+dent
    const p=at(u+w*a,dept,.128+1.873*d)
    const shade=.626+.368*d-.193*cross-.221*end+1.92*dent
    const c=color.map(v=>v*shade)
    c.banks=color.banks
    const id=vert(p,n,406,.5+a,d,c)
    if(i&&j)quad(id-8,id-7,id-1,id)
  }
}
function nailRail(api,frame,at,depth,w,ink,rim){
  for(const z of [.074,1.967]){
    frame.b(at,depth+.011,z,w,.017,.087,ink,404)
    frame.f(at,depth+.021,z+.009,w-.014,.066,rim,410)
  }
}
export function installRebound(room,api,fit){
  const {court,sign}=room.custom,{wallFrame,light,tint,teal,steel,ink,white,oak,rand}=fit
  const wood=court.scheme===3||room.profile.material==='wood'
  const color=tint(teal,1.146)
  const paired=room.custom.crossing&&court.scheme>0&&(court.roomKey>>>7)%3===1
  const changing=court.scheme===1?[.036,.081,.224]:[.319,.042,.022]
  const teams=[['NORTH','UNION'],['NORTH','STARS'],['VALLEY','HIGH'],['FALCON','HILL']]
  const words=teams[court.scheme]
  const stencils=(court.roomKey>>>2)%7<4
  if(room.custom.annex?.aisle){
    const support=wallFrame(0,42,0,-1)
    basket(api,fit,rolledGoal(support,room.custom.annex.skew),.321,changing,true)
  }
  // The visiting end retains its signwriter's stencils. The home end
  // has been recently re-covered in plain vinyl after the post repair.
  if(stencils){
    api.letter(words.join(' '),[0,20.422,.0023],up,.461,tint(teal,.829),7.726,{tracking:.236,up:[0,-1,0]})
    if(court.rows<7)api.letter(words.join(' '),[0,37.192,.0023],up,.461,tint(teal,.829),7.726,{tracking:.236,up:[0,1,0]})
  }
  for(const s of sides){
    const annex=s===sign?room.custom.annex:null
    const extent=annex?.x??18.3
    const frame=wallFrame(s*extent,29,-s,0)
    const local=wallFrame(s*extent,28.96,-s,0)
    const {b,f,t,at}=local
    const metal=tint(steel,.621)
    const campus=room.custom.campus
    const gate=campus&&(s===sign?campus.finish:campus.start)
    // An entrance under the rim takes the place of one of the wall
    // pads. Only remove the timber or padding in that particular bay.
    const passage=u=>gate&&gate.ny&&Math.abs(gate.x-campus.x0-sign*(.04+s*u))<3.115
    for(const a of sides){
      const center=a*2.08
      const w=3.776,n=6
      if(passage(center))continue
      b(center,.014,.108,w,.023,1.909,tint(ink,.932))
      f(center,.002,.005,w*1.287,2.311,ink,15)
      for(const dz of [.12,1.973])f(center,.003,dz-.137,w*1.494,.321,ink,15)
      nailRail(api,local,center,0,w,ink,metal)
      for(let i=0;i<n;i++){
        const u=center+w*((i+.5)/n-.5)
        const p=at(u,.085,1.321)
        const direct=light(...p,local.normal)
        const shade=direct.map(l=>.43+1.021*l)
        shade.banks=direct.banks
        // Some districts replaced alternating panels with a second team colour.
        const cover=paired&&(i+(a>0?1:0))%2===1?changing:color
        const team=tint(tint(cover,shade),.953+.093*rand())
        cushion(api,local,u,.025,w/n-.005,team)
        if(stencils&&s===-sign){
          const word=words[+(a>0)]
          const inset=room.custom.crossing?Math.floor(.5*(6-word.length)):a<0?6-word.length:0
          const index=i-inset
          if(index>=0&&index<word.length){
            const z=1.311+Math.cos(i*.48)*.003
            api.letter(word[index],at(u,.106,z),local.normal,.437,tint(white,.914),.444,{font:'bold'})
          }
        }
      }
    }
    for(const u of [-4.16,0,4.16]){
      // The posts project past the flat row of mats. A three-sided sleeve
      // wraps each one, held by two bars over velcro-backed fabric wings.
      b(u,.193,.111,.374,.274,1.891,tint(color,.581),406)
      for(const k of sides){
        // Folded canvas wings return around the stanchion. Three webbing
        // straps emerge from nickel eyelets and fold into a wall keeper.
        for(const z of [.331,.929,1.647]){
          const route=local.normal.map(x=>x*.239),side=local.along.map(x=>k*x)
          api.face(at(u+k*.194,.125,z),route,[0,0,.032],side,404,1,tint(ink,.831))
          api.face(at(u+k*.196,.092,z-.011),route.map(x=>x*.331),[0,0,.053],side,131,1,tint(steel,1.054))
          api.face(at(u+k*.198,.115,z+.002),route.map(x=>x*.146),[0,0,.023],side,404,1,tint(ink,.792))
        }
      }
      nailRail(api,local,u,.327,.377,ink,metal)
      cushion(api,local,u,.319,.376,tint(color,.816))
      for(const q of sides){
        b(u+q*.187,.22,.141,.009,.246,1.835,tint(color,.692),406)
      }
    }
    if(wood)for(let k=-3;k<3;k++){
      const u=(k+.5)*4.16
      const inlet=room.custom.crossing?.inlet
      if(passage(u)||annex?.inset&&Math.abs(u)>4.16)continue
      if(inlet?.frontage==='end'&&s===sign&&Math.abs(28.96-u*s-inlet.door)<3.05)continue
      const blocked=Math.abs(u)<4.16,z=blocked?2.08:.113
      b(u,.031,z,3.795,.057,3.728-z,tint(oak,.364),404)
      f(u,.064,z,3.762,3.712-z,tint(oak,.614),407)
      b(u,.061,3.701,3.794,.049,.067,tint(oak,.451),403)
    }
    const depth=annex?extent-annex.rim-.375:5.5
    basket(api,fit,frame,depth,color,!!annex?.fault)
    if(annex?.skew){
      for(const q of annex.paired?sides:[annex.skew]){
        const end=wallFrame(s*extent,29+q*3.108,-s,0)
        basket(api,fit,rolledGoal(end,q*s),.291,changing,true)
      }
    }
    // Steel industrial windows with two tall lights beneath an inward
    // opening ventilator. A few darkened panes are sheet repairs. Put a
    // stool and cold shadow under the reveal at the foot of each bank.
    for(const side of sides){
      const short=annex?.inset
      const panes=short?court.panes.slice(0,3):court.panes
      const u0=side*(short?2.871:7.722),width=short?4.94:8.122
      const l=tint(steel,.684)
      b(u0,.026,5.037,width,.048,1.864,tint(ink,.93))
      for(const [pos,level] of panes){
        const u=pos-(short?3.238:0)
        const x=side*u,flat=level<.14
        const base=flat?tint(steel,.514):tint([.29,.452,.573],level)
        f(x,.054,5.095,1.573,1.771,base,flat?404:408)
        b(x,.075,5.061,.042,.068,1.793,tint(l,.658),404)
        b(x-side*.8055,.085,5.041,.066,.081,1.834,tint(l,.682),404)
        b(x,.083,6.171,1.565,.065,.044,l,131)
        if(!flat){
          for(const d of sides)b(x+d*.396,.122,6.168,.128,.045,.053,metal,404)
          t([x-.314,.091,6.034],[x-.314,.116,6.172],.009,l,131,5)
        }
      }
      b(u0,.139,5.015,width+.061,.272,.057,tint(l,.899),404)
      b(u0,.133,5.071,width+.061,.106,.021,tint(steel,.843),131)
      b(u0,.123,6.869,width+.041,.118,.043,tint(l,.751),404)
    }
  }
}
// Two generations of district secondary clock. A short counterweight and
// narrow index sweep over metal dials, protected from a rebound by a deeply
// rolled bezel. The return corridor can have a square, flush-set surround.
function wallClock(api,fit,frame,z,square){
  const {f,b,t,at,normal,along}=frame
  const {light,steel,ink,tint}=fit
  const {vert,quad,letter}=api
  const l=light(...at(0,.117,z),normal)
  const nickel=tint(tint(steel,l),1.376)
  const outline=tint([.027,.034,.031],l)
  const face=tint([.872,.841,.724],l)
  if(square){
    api.rounded([0,.034,z],[.225,.046,.223],.032,p=>at(...p),
      n=>normal.map((p,i)=>p*n[1]+along[i]*n[0]+up[i]*n[2]),131,()=>nickel)
    b(0,.079,z-.2,.403,.019,.401,outline,404)
    face[2]=-face[2]
  }else{
    const profile=[[.22,.004,1],[.224,.068,1],[.221,.084,.813],
      [.217,.093,.533],[.209,.098,.089],[.198,.099,0],[.191,.094,-.683],[.19,.084,-.971]]
    const sides=36
    for(let i=0;i<profile.length;i++){
      const [r,d,side]=profile[i]
      for(let j=0;j<=sides;j++){
        const theta=Math.PI*2*j/sides,x=Math.cos(theta),h=Math.sin(theta)
        const n=normal.map((p,k)=>p*Math.sqrt(1.-side*side)+side*(x*along[k]+h*up[k]))
        const id=vert(at(x*r,d,z+h*r),n,404,j/sides,i,tint(i===4?nickel:outline,.98+.211*h))
        if(i&&j)quad(id-sides-2,id-sides-1,id-1,id)
      }
    }
  }
  f(0,.09,z-.194,.388,.388,face,413)
  for(let i=1;i<=12;i++){
    const theta=i*Math.PI/6,x=.139*Math.sin(theta),y=.139*Math.cos(theta)
    letter(String(i),at(x,.091,z+y),normal,.035,ink,.062,{font:'regular'})
  }
  letter('ELECTRIC',at(0,.091,z-.077),normal,.009,ink,.082,{font:'regular',tracking:.121})
  t([0,.092,z],[0,.108,z],.011,nickel,131,9)
}
export function installBenches(room,api,fit){
  const {sign,far,court}=room.custom
  const {light,steel,ink,honey,oak,teal,white,tint,wallFrame,block,rod,shadow,rand}=fit
  const {face,letter,quad,vert}=api
  const finish=tint(steel,.714)
  // Slatted benches on three welded, splayed feet. A powder-coated
  // cross member carries a sliding rack and leather heel end caps.
  for(const s of sides){
    const q=room.custom.campus
    if(s>0&&q&&(q.split||q.out==='side'&&q.endSide.y-q.C<8.981))continue
    const x=sign*s*5.31,y=17.74
    const l=light(x,y,.51,up)
    const timber=tint(honey,l)
    const dark=tint(ink,l)
    for(const delta of [-.134,0,.134])
      block(x,y+delta,.424,4.096,.125,.043,tint(timber,1.05+delta*.517),403)
    block(x,y,.237,3.319,.043,.039,finish,404)
    for(const dx of [-1.636,0,1.636]){
      const ax=x+dx
      block(ax,y,.394,.071,.438,.03,tint(finish,.591),404)
      for(const q of sides){
        rod([ax,y+q*.17,.037],[ax,y+q*.109,.405],.021,steel,404,6)
        rod([ax,y,.26],[ax,y+q*.136,.251],.016,steel,404,6)
        rod([ax,y+q*.168,.026],[ax,y+q*.217,.026],.026,dark,404,7)
        face([ax-.017,y+.132*q-.016,.4674],[.034,0,0],[0,.032,0],up,131,1,steel)
        shadow(ax,y+q*.173,.366,.411)
      }
      rod([ax,y-.21,.026],[ax,y+.21,.026],.022,steel,404)
    }
    for(let i=-1;i<=1;i++)shadow(x+i*1.374,y+.066,3.113,1.322)
    letter(s>0?'HOME':'VISITOR',[x,y+.199,.445],[0,1,0],.025,dark,.457,{tracking:.16})
  }
  // Standing rolls are bound by two canvas straps fixed back to a
  // keeper rail. The exposed end of the mat shows the final spiral.
  const count=Math.round(1+court.density*7)
  const width=count*.567-.009,center=-sign*(11.33+(count-1)*.2835)
  for(const z of [.225,1.694]){
    block(center,16.104,z,width,.103,.071,tint(finish,.533),404)
    for(const q of sides)block(center+q*width*.436,16.053,z-.046,.063,.12,.166,finish,404)
  }
  for(let i=0;i<count;i++){
    const x=-sign*(11.33+i*.567),y=16.428
    const shade=tint(teal,.664+rand()*.484)
    const top=1.872+.042*Math.sin(i+court.scale)
    rod([x,y,.004],[x,y,top],.268,shade,406,18)
    for(const z of [.225,1.694]){
      rod([x,y,z],[x,y,z+.046],.273,ink,404,16)
      block(x,y+.268,z-.003,.061,.018,.052,finish,131)
      block(x,y+.28,z+.006,.037,.009,.033,tint(ink,.714),404)
    }
    const hue=tint(white,.441)
    for(let j=0;j<=44;j++){
      const a=j*Math.PI/5.5,d=j/44
      for(const k of [0,1]){
        const r=.011+.203*d+.052*k
        const id=vert([x+r*Math.cos(a),y+r*Math.sin(a),top+.003],up,404,d,k,k?shade:hue)
        if(k&&j)quad(id-3,id-2,id-1,id)
      }
    }
    shadow(x,y,1.267,1.246)
  }
  wallClock(api,fit,wallFrame(sign*(far-2.268),42,0,-1),2.677,false)
  if(room.custom.campus)return
  // The wall clock stays clear of the switchroom bulletin cabinet.
  const back=wallFrame(sign*(-11.513),49.74,0,1)
  wallClock(api,fit,back,2.218,court.scheme%2===1)
  const {entry,exit}=room
  const inlet=room.custom.crossing?.inlet
  const last=inlet?.cells.find(a=>a.x===inlet.mouth)
  const hanger=wallFrame(inlet?.frontage?inlet.r-.414:last?last.r-.414:entry+1.411,10.631,0,-1)
  hanger.b(.402,0,2.081,.038,.216,.259,finish,404)
  hanger.b(.401,.001,2.098,.041,.201,.226,ink,404)
  for(const z of [2.148,2.262])hanger.t([.147,.041,z],[.416,.041,z],.021,ink,131)
  wallClock(api,fit,hanger,2.208,false)
  // Lay-in return-air fittings occupy a complete module beside a run of
  // tubes. Never displace a circuit fixture to make space for the grille.
  for(const [a,d] of [[inlet?.mouth??entry,10.5],[entry,3.913],[sign*far,46.19],[exit,57.37],[sign*6.303,14.73]]){
    const x=1.2*Math.floor(a/1.2)+.6
    const y=.6*Math.floor(d/.6)+.3
    if(room.lights.some(p=>Math.abs(p.x-x)<1.17&&Math.abs(p.y-y)<.586))continue
    for(const q of sides){
      block(x+q*.568,y,2.734,.039,.578,.021,tint(steel,.681),404)
      block(x,y+q*.273,2.734,1.091,.028,.021,tint(steel,.616),404)
    }
    const matte=tint(white,light(x,y,2.717,down))
    face([x-.553,y-.266,2.742],[1.106,0,0],[0,.532,0],down,416,2,matte)
  }
  // Flexible threshold changes to straight millwork between floor types.
  for(const [x,y,a] of [[sign*far,42,-1],[sign*room.custom.turn,16,1]]){
    if(y===16&&inlet?.frontage==='end')continue
    const l=light(x,y,.097,up)
    const stone=tint(tint(steel,l),1.68)
    block(x,y+.028*a,.002,2.007,.056,.005,stone,131)
    for(const s of sides){
      const X=x+s*.915
      face([X-.011,y-.011+.028*a,.0076],[.022,0,0],[0,.022,0],up,404,1,ink)
    }
  }
}
// Rolled I sections. A single sweep for each chord leaves the arris on
// the flange and a pocket of shade where the narrower web begins.
function beam(api,at,normal,w,d,color){
  const {vert,quad}=api
  const p=[[-1,-1,0,-1,.48],[-1,-.813,-1,0,.72],[-.129,-.813,0,1,.517],
    [-.129,.813,-1,0,.293],[-1,.813,0,-1,.371],[-1,1,-1,0,.759],
    [1,1,0,1,1.129],[1,.813,1,0,.621],[.129,.813,0,-1,.442],[.129,-.813,1,0,.314],
    [1,-.813,0,1,.721],[1,-1,1,0,.877],[-1,-1,0,-1,.48]]
  for(let i=0;i<p.length;i++){
    const [u,v,a,b,shade]=p[i]
    for(const s of sides){
      const id=vert(at(s,u*w,v*d),normal(a,b),404,s*.5+.5,i/12,color.map(k=>k*shade))
      if(i&&s>0)quad(id-3,id-2,id-1,id)
    }
  }
}

export function installFrame(room,api,fit){
  const {sign,court}=room.custom
  const {steel,teal,white,ink,block,rod,tint,wallFrame,shadow}=fit
  const {face,letter,vert,quad}=api
  const zinc=tint(steel,.845),light=tint(white,.518)
  const extent=room.custom.annex
  const extra=extent&&!extent.inset?extent.x-18.3:0
  const l=-18.3-(sign<0?extra:0),r=18.3+(sign>0?extra:0)
  const frame=court.scheme===3?[.071,.11,.182]:[.274,.284,.272]
  const pigment=tint(frame,.872),web=tint(frame,.537)
  // The pendant stem seats into the lower face of each purlin.
  for(const x of [-15,-10,-5,0,5,10,15])
    beam(api,(s,a,b)=>[x+a,29+s*13,7.088+b],(a,b)=>[a,0,b],.067,.078,frame)
  for(let i=0;i<=6;i++){
    const y=16.48+i*4.16
    const end=room.custom.annex
    const shift=end&&y>end.a&&y<end.b?end.x-18.3:0
    const left=-18.3+(sign<0?-shift:0),right=18.3+(sign>0?shift:0)
    for(const z of [7.221,8.448])
      beam(api,(s,a,b)=>[s<0?left:right,y+a,z+b],(a,b)=>[0,a,b],.085,.102,pigment)
    const w=(right-left)/18
    for(let j=0;j<18;j++){
      const x=left+j*w
      rod([x,y,7.244+1.151*(j%2)],[x+w,y,7.244+1.151*((j+1)%2)],.046,web,404,4)
      if(j%3===0)rod([x,y,7.261],[x,y,8.402],.021,zinc,404,4)
    }
    for(const s of sides){
      const d=s===sign?shift:0
      // A newer block wall picks up the centre post over the ghost
      // bracket. Leave the protruding net clear below the transfer beam.
      const nib=s===sign&&end?.fault&&i===3
      const foot=nib?4.256:0
      beam(api,(u,a,b)=>[s*(18.13+d)+b,y+a,foot+(u+1)*.5*(7.1-foot)],(a,b)=>[b,a,0],.168,.146,frame)
      block(s*(18.123+d),y,7.059,.369,.434,.084,pigment,404)
      block(s*(18.13+d),y,foot+.001,.34,.369,.099,web,404)
      rod([s*(18.099+d),y,6.835],[s*(17.458+d),y,7.181],.041,zinc,404,5)
      if(nib)continue
      for(const q of sides){
        // Flange doubler and holding bolts just above impact height.
        face([s*(17.981+d),y+q*.087-.033,2.139],[0,.066,0],[0,0,.192],[-s,0,0],410,1,zinc)
      }
      shadow(s*(18.156+d),y,.986,1.073)
    }
  }
  // Braced outer bays keep a visible load path above the trusses. The
  // exposed electrical trunk is separate from the supply-air pipe.
  for(const q of sides){
    const y=28.96+q*10.4
    for(const s of sides){
      rod([-14.7,y+2.08*s,8.398],[-5.21,y-2.08*s,8.398],.016,zinc,404,5)
      rod([5.21,y+2.08*s,8.398],[14.7,y-2.08*s,8.398],.016,zinc,404,5)
    }
    for(const h of [7.382,7.491])
      rod([l,y,h],[r,y,h],.023,light,404,6)
    for(const x of [-15,-10,-5,0,5,10,15])
      block(x,y,7.146,.053,.041,.417,zinc,404)
  }
  // The neck of each diffuser enters a single spiral galvanised duct.
  // Its three-dimensional louvres share the acoustic source's coordinates.
  for(const y of [16.82,41.28]){
    rod([l,y,6.587],[r,y,6.587],.336,light,409,16)
    for(let i=-5;i<=5;i++){
      const x=i*3.09
      if(room.custom.campus&&(x+.78>r-.441||x+.78<l+.441))continue
      rod([x-.043,y,6.587],[x+.043,y,6.587],.352,zinc,404,14)
      for(const q of sides)rod([x,y+q*.318,6.526],[x,(y<20?16.48:41.44)+q*.037,7.211],.014,zinc,404,4)
      block(x+.78,y,6.188,.878,.432,.198,zinc,404)
      face([x+.377,y-.193,6.186],[.806,0,0],[0,.386,0],down,20,2,ink)
      for(const d of [-.141,-.052,.052,.141])
        face([x+.378,y+d-.019,6.172],[.802,0,0],[0,.038,.019],[0,.447,-.894],131,2,steel)
    }
  }
  // Stitched division pennants on a cord, positioned between the
  // score clock and the air supply. Only a runaway schedule can award
  // next year's championship before the year is out.
  const count=2+Math.round(4*court.density)
  const x0=sign*7.551
  const banner=[.491,.316,.102],border=[.71,.501,.209]
  const spacing=1.219
  rod([x0-spacing*count*.526,41.853,5.992],[x0+spacing*count*.526,41.853,5.992],.021,zinc,131)
  for(const q of sides)rod([x0+q*spacing*count*.511,42,5.992],[x0+q*spacing*count*.511,41.853,5.992],.019,zinc,404)
  for(let i=0;i<count;i++){
    const x=x0+(i-.5*(count-1))*spacing
    const base=i%3===0?tint(banner,.573):tint(teal,.643+.071*(i%3))
    const tintInk=i%3===0?ink:border
    const y=41.842
    for(let k=0;k<=4;k++)for(let j=0;j<=6;j++){
      const u=j/6,v=k/4
      const hang=(1.-v)*.019*Math.sin(u*19.241+i*.49)
      const lower=4.454-.268*(1.-Math.abs(2*u-1))
      const point=[x+(u-.5)*.972,y+hang,lower+(5.977-lower)*v]
      const n=[-.169*Math.cos(u*19.241+i*.49),-1,0]
      const id=vert(point,n,411,u,v,base)
      if(j&&k)quad(id-8,id-7,id-1,id)
    }
    for(const q of sides)rod([x+q*.387,41.84,5.938],[x+q*.387,41.855,6.014],.014,border,404,5)
    const last=1995+(court.echoes?2:0)
    const year=last-(count-1-i)*3
    for(const [msg,z,h] of [['DISTRICT',5.725,.093],['FINALS',5.475,.081],[String(year),4.701,.169]])
      letter(msg,[x,41.816,z],[0,-1,0],h,tintInk,.733,{font:'serif',tracking:.056})
  }
}
// The last cross corridor takes a different programme from the trophy
// cases. Dated notices and the service fittings belong to a school day
// that stopped just before the lunch bell.
export function installRearHall(room,api,fit){
  const {court,sign,far}=room.custom
  const {clutter=.5,disorder=.5}=room.profile
  const {wallFrame,tint,light,ink,steel,white,teal,scarlet,honey,shadow,roll}=fit
  const {face,rounded,quad,vert,letter}=api
  const X=u=>u*sign
  const direction=({normal,along})=>v=>normal.map((p,i)=>v[1]*p+v[0]*along[i]+v[2]*up[i])
  function bulletin(fr,w,num,heading,location){
    const {at,normal,along,b,f}=fr
    const l=light(...at(0,.121,1.48),normal)
    const metal=tint(tint(steel,l),1.146),shadow=tint(ink,l)
    const cork=tint([.351,.176,.061],l)
    f(0,.002,.329,w*1.781,2.218,shadow,15)
    b(0,.027,.85,w,.055,1.221,tint(metal,.412),404)
    f(0,.057,.873,w-.056,1.18,cork,30)
    for(const s of sides){
      b(s*(w*.5-.017),.051,.844,.034,.061,1.227,metal,131)
      f(s*(w*.5-.032),.083,.858,.005,1.20,tint(metal,.391),404)
      b(0,.051,1.438+s*.591,w-.052,.061,.037,metal,131)
      f(0,.083,1.445+s*.591,w-.052,.006,tint(metal,.341),404)
      for(const z of [.857,2.033])f(s*(w*.5-.016),.083,z,.009,.009,shadow)
    }
    const header=location===1?[.022,.067,.141]:[.121,.176,.142]
    const len=Math.min(1.147,w*.62)
    f((len-w)*.5+.056,.058,1.859,len,.162,tint(header,l))
    letter(heading,at((len-w)*.5+.056,.059,1.939),normal,.078,white,len-.112,{font:'serif',tracking:.074})
    // Stapled flyers and photocopied timetables. Each sheet has its own
    // pin, hanging angle, short curl, soft-edged print and folded corner.
    const labels=['TRYOUTS','FOUND','LUNCH','VISITORS','TOURNAMENT','SWIM TEAM','OCTOBER','FIELD DAY','STAFF','REHEARSAL','FRIDAY']
    const palette=[white,[.842,.751,.333],[.322,.577,.568],[.877,.436,.191],[.682,.72,.694],[.213,.352,.56]]
    const cols=Math.min(Math.floor((w-.12)/.327),Math.max(3,Math.round(num*.617)))
    for(let i=0;i<num;i++){
      const row=Math.floor(i/cols)%3
      const u=(i%cols+.5)*(w-.116)/cols-(w-.116)*.5+disorder*(roll()-.5)*.127
      const top=1.803-row*.312+disorder*(roll()-.5)*.163
      const h=.242+.087*roll(),width=h*(i%7===2?1.026:.771)
      const yaw=(roll()-.5)*(.066+.251*disorder),a=Math.cos(yaw),b=Math.sin(yaw)
      const color=palette[(i+location*3)%palette.length],sheet=tint(color,l)
      const v=.062+.00072*i+.007*Math.floor(i/(cols*3))
      const curl=.006+.022*roll()*disorder
      const point=(x,d,y)=>at(u+x*a+b*y,v+d,top+x*b-a*y)
      const textUp=along.map((p,j)=>up[j]*a-p*b)
      // The top band stays flat beneath the pin. The bottom edge
      // lifts off the cork and catches a little indirect light.
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const d=[0,.786,1][j],offset=curl*(.21+.285*k)
        const p=point((k-1)*width*.5,j===2?offset:0,h*d)
        const n=j===2?normal.map((p,m)=>.97*p+up[m]*.241):normal
        const idx=vert(p,n,418,k*.5+2*(i%9),1.-d,tint(sheet,j===2?.837:1.04))
        if(j&&k)quad(idx-4,idx-3,idx-1,idx)
      }
      const main=labels[(i+location*4)%labels.length]
      letter(main,point(0,.0013,.183*h),normal,.023,ink,width-.025,
        {font:i%5===0?'serif':'bold',tracking:i%7===0?.139:.027,up:textUp})
      if(i===1||i===3)letter('11.47 AM',point(0,.0014,.314*h),normal,.016,ink,.712*width,{up:textUp})
      const pin=point((roll()-.5)*width*.39,.002,.013)
      face(pin,along.map(v=>.012*v),[0,0,.012],normal,404,2,tint(i%3?scarlet:teal,l))
    }
    b(0,.067,.834,w+.012,.099,.017,tint(metal,.794),131)
  }
  bulletin(wallFrame(0,49.74,0,1),2.589,4+Math.round(19*clutter),'STUDENT NEWS',0)
  bulletin(wallFrame(X(-9.83),53.93,0,-1),3.12,6+Math.round(22*clutter),'ATHLETICS',1)
  if(!room.custom.crossing?.outlet)bulletin(wallFrame(X(far)+1.83*sign,48.02,-sign,0),1.85,4+Math.round(12*clutter),'THIS WEEK',2)
  // Two long pressed radiators on wall brackets. A folded upper grille
  // covers the fins. The plaster behind the valve has a copper drop and
  // escutcheon. One head is yellowed with age.
  for(const s of sides){
    const fr=wallFrame(s*4.54,15.8,0,-1)
    const {b,f,t,at,normal}=fr
    const l=light(...at(0,.203,.541),normal),direct=light(...at(0,.18,.747),up)
    const ivory=tint([.672,.626,.504],l),metal=tint(tint(steel,l),1.91)
    const pipe=tint([.373,.143,.049],l)
    for(const d of [-1.243,-.454,.454,1.243])f(d,.002,.019,2.241,.848,ink,15)
    b(0,.092,.127,3.221,.092,.537,tint(ivory,.314),404)
    for(const u of [-1.239,-.388,.388,1.239]){
      b(u,.066,.094,.048,.132,.583,tint(metal,.517),404)
      b(u,.12,.113,.048,.112,.027,tint(ivory,.716),404)
      const [x,y]=at(u,.092,0)
      shadow(x,y,1.512,.57)
    }
    b(0,.158,.138,3.247,.039,.536,tint(ivory,.804),404)
    f(0,.178,.139,3.232,.534,ivory,417)
    const top=tint(white,direct)
    b(0,.114,.673,3.264,.149,.033,tint(top,.86),404)
    face(at(-1.601,.183,.7068),[3.202,0,0],[0,.124,0],up,417,4,tint(top,.83))
    for(const q of sides){
      b(q*1.621,.118,.139,.016,.147,.552,tint(ivory,.737),404)
      const [u,v]=[q*1.719,.119]
      const z=q>0?.613:.214
      t([u,v,0],[u,v,z],.016,pipe,131,8)
      for(const h of [.004,z-.071]){
        t([u,v,h],[u,v,h+.029],.023,metal,131,8)
        t([u,v,h],[u,v,h+.009],.033,tint(pipe,.584),131,8)
      }
      t([q*1.619,v,z],[u,v,z],.017,pipe,131)
      t([q*1.643,v,z],[q*1.681,v,z],.027,metal,131)
      t([u,v,z-.047],[u,v,z+.026],.032,pipe,131,8)
      t([u,v,z],[q*1.775,v,z],.024,metal,131,9)
      if(q>0){
        const body=tint(s>0?white:[.604,.533,.354],l)
        t([1.764,v,z],[1.842,v,z],.039,body,404,12)
        t([1.842,v,z],[1.853,v,z],.036,tint(ink,l),404,12)
        b(1.851,v,z-.024,.007,.047,.048,metal,131)
        for(let i=0;i<5;i++)f(1.771+i*.015,v+.037,z-.014,.004,.027,tint(metal,.628))
      }
    }
  }
  // One short fountain beside a taller wall chiller. Pressed pans turn
  // down over the shell, rolled edges around the top, then slope inward
  // to the drain. Service leads return to a common duplex outlet.
  for(const s of sides){
    const x=X(-9.32)+s*.451
    const fr=wallFrame(x,49.74,0,1),h=.834+.103*s
    const {at,b,f,t,normal}=fr,dir=direction(fr)
    const l=light(...at(0,.424,h),normal)
    const grey=tint(tint(steel,l),1.378)
    const metal=tint(tint(steel,light(...at(0,.331,h+.051),up)),1.37)
    const ivory=tint([.571,.422,.279],l),black=tint(ink,l)
    rounded([0,.182,.307+(h-.361)*.5],[.292,.181,(h-.361)*.5],.024,q=>at(...q),dir,
      404,n=>tint(ivory,.76+.24*n[1]))
    // Electrical and mechanical panel clearances interrupt the side slots.
    for(const k of sides){
      const holes=12
      const u=k*.293
      for(let j=0;j<holes;j++){
        const z=.39+.018*j
        face(at(u,.103,z),[0,.168,0],[0,0,.008],[k,0,0],20,1,tint(black,.51))
      }
      f(k*.267,.364,.326,.003,h-.423,tint(grey,.751))
      for(const z of [.348,h-.154])f(k*.252,.365,z,.011,.011,grey,131)
    }
    b(0,.217,h-.095,.591,.422,.04,black,404)
    // The fountain on the right retains the compressor housing over
    // the pan. A shallow hood and splashback face the aisle.
    if(s>0){
      rounded([0,.082,h+.265],[.298,.091,.336],.037,q=>at(...q),dir,404,()=>ivory)
      f(0,.174,h+.031,.528,.486,tint(grey,.633),131)
      for(let j=0;j<11;j++)f(0,.175,h+.23+.021*j,.378,.009,tint(black,1.832))
      b(0,.197,h+.483,.541,.058,.031,metal,131)
      t([-.314,.059,.322],[-.314,.059,.462],.012,black)
    }
    const depth=s>0?.19:.234,cy=s>0?.357:.251
    const tiers=[
      [.283,depth-.011,-.095,1,0,.28],[.298,depth+.003,-.079,1,.04,.57],
      [.298,depth+.003,-.007,.952,.306,.873],[.291,depth-.005,.006,.42,.841,1.32],
      [.265,depth-.029,.009,-.071,.991,1.16],[.241,depth-.056,-.005,-.51,.82,.863],
      [.194,depth-.087,-.034,-.32,.93,.542],[.018,.017,-.053,0,1,.683]
    ]
    const N=16
    for(let i=0;i<tiers.length;i++)for(let j=0;j<=N;j++){
      const [a,d,z,p,q,k]=tiers[i]
      const side=Math.floor((j%N)*4/N),theta=Math.PI*.5*(side+j%4/3),r=Math.min(.044,d*.81)
      const u=(side===0||side===3?1:-1)*(a-r)+r*Math.cos(theta)
      const v=(side<2?1:-1)*(d-r)+r*Math.sin(theta)
      const pinch=i===7?.108:i===6?.026:0
      const n=dir([p*Math.cos(theta),p*Math.sin(theta),q])
      const id=vert(at(u-pinch,v+cy,h+z),n,131,j/N,i/7,tint(metal,k))
      if(i&&j)quad(id-N-2,id-N-1,id-1,id)
    }
    face(at(-.14,cy-.025,h-.052),[-.064,0,0],[0,.05,0],up,20,1,black)
    t([-.108,cy,h-.052],[-.108,cy,h-.044],.027,grey,131,12)
    for(let i=-1;i<=1;i++)face(at(-.126,cy+i*.008-.002,h-.043),[-.036,0,0],[0,.004,0],up,131,2,grey)
    const reach=cy+depth-.026
    t([.214,reach,h-.008],[.214,reach,h+.024],.036,tint(metal,.64),131,12)
    t([.214,reach,h+.019],[.214,reach,h+.071],.023,metal,131,9)
    t([.213,reach,h+.061],[.164,reach-.024,h+.086],.022,metal,131,9)
    t([.164,reach-.024,h+.082],[.152,reach-.048,h+.087],.019,metal,131,9)
    for(const k of sides)t([.192+k*.02,reach-.019,h+.076],[.185+k*.02,reach-.023,h+.109],.01,metal,131)
    t([.165,reach-.023,h+.109],[.205,reach-.023,h+.109],.01,metal,131)
    b(0,.374,h-.188,.344,.022,.079,black,404)
    b(0,.389,h-.177,.302,.027,.059,tint(grey,.893),131)
    f(0,.403,h-.169,.099,.042,tint(black,.807))
    letter('PUSH',at(0,.404,h-.148),normal,.016,white,.071)
    f(-.181,.364,.418,.105,.044,tint(black,1.15))
    letter('CHILLED',at(-.181,.365,.442),normal,.012,white,.094,{font:'regular'})
    const drain=[[0,.114,.331],[0,.114,.183],[-.014,.096,.156],[-.046,.042,.148],[-.061,0,.148]]
    for(let i=1;i<drain.length;i++)t(drain[i-1],drain[i],.023,grey,131)
    fr.f(0,.002,.209,1.147,1.244,black,15)
    shadow(x,49.931,1.322,1.264)
  }
  const station=wallFrame(X(-9.32),49.74,0,1)
  // Non-slip drain mat. The rubber bevel keeps the leading edge down.
  station.b(0,.373,.002,1.928,.721,.009,tint(ink,.98),404)
  face(station.at(.953,.023,.0116),[1.906,0,0],[0,.697,0],up,417,2,tint(steel,.217))
  station.b(0,.013,.234,.093,.027,.153,tint(white,.42),404)
  station.b(0,.04,.286,.041,.039,.037,ink,404)
  const cord=[[0,.05,.303],[-.004,.068,.258],[-.041,.081,.217],[-.104,.097,.196],[-.195,.089,.222],[-.23,.081,.319]]
  for(let i=1;i<cord.length;i++)station.t(cord[i-1],cord[i],.007,ink)
  // Varnished folding tables rest on their vinyl edges. Stamped steel
  // frames are parked flush under the top with a linked diagonal stay.
  const table=wallFrame(X(10.43),49.74,0,1)
  for(let j=0;j<Math.ceil(.4+2.6*court.density);j++){
    const d=.058+j*.121
    const l=light(...table.at(0,d,.517),table.normal)
    const metal=tint(tint(steel,l),1.368),edge=tint(ink,l)
    const oak=tint(tint(honey,l),.618+j*.138)
    table.b(0,d,0,1.84,.041,.789,edge,404)
    table.f(0,d+.021,.009,1.82,.773,oak,403)
    for(const s of sides){
      const u=s*.673
      for(const z of [.094,.692]){
        table.b(u,d+.031,z-.032,.133,.019,.066,tint(metal,.47),404)
        table.t([u,d+.058,z],[s*.101,d+.058,z],.017,metal,131)
        table.t([s*.081,d+.058,z],[s*.143,d+.058,z],.02,edge,404)
        table.t([s*.117,d+.058,z],[s*.117,d+.058,z+.031*(z<.1?1:-1)],.014,metal,131)
      }
      table.t([u,d+.058,.094],[u,d+.058,.692],.017,metal,131)
      table.t([s*.117,d+.058,.123],[s*.117,d+.058,.664],.017,metal,131)
      table.t([u,d+.07,.122],[s*.323,d+.07,.661],.009,metal,131)
      table.t([u,d+.07,.661],[s*.323,d+.07,.122],.009,metal,131)
      table.b(s*.501,d+.078,.38,.037,.011,.032,metal,131)
    }
  }
  shadow(X(10.43),50.006,2.426,1.12)
  // A return trolley with three tray lips, bent handles, offset caster
  // forks and a pair of ratchet brakes. Papers settle on the top tray.
  const cart=wallFrame(X(6.26),49.74,0,1)
  const {t,b,f,at,normal}=cart
  const dl=light(...at(0,.391,.725),normal)
  const frame=tint(tint(steel,dl),1.572),coat=tint(teal,dl),rubber=tint(ink,dl)
  for(const s of sides)for(const d of [.229,.651]){
    const x=s*.422
    t([x,d,.115],[x,d,.911],.017,frame,131)
    t([x,d,.914],[x+s*.021,d,.943],.017,frame,131)
    t([x+s*.019,d,.94],[x+s*.111,d,.953],.017,frame,131)
    t([x,d,.114],[x,d,.142],.031,frame,131)
    const p=x-.036
    t([p,d-.019,.054],[p,d+.019,.054],.054,rubber,404,11)
    for(const q of sides){
      t([x,d+.024*q,.12],[p,d+.024*q,.054],.012,frame,131)
      t([p,d+.022*q,.054],[p,d+.032*q,.054],.009,frame,131)
    }
    const [u,v]=at(p,d,.006)
    shadow(u,v,.327,.269)
  }
  for(const s of sides)t([s*.533,.229,.953],[s*.533,.651,.953],.018,frame,131)
  for(const z of [.162,.477,.833]){
    b(0,.437,z,.902,.474,.033,coat,404)
    for(const q of sides){
      b(0,.437+q*.237,z,.911,.018,.062,tint(coat,.971),404)
      b(q*.447,.437,z,.017,.472,.062,coat,404)
    }
    f(0,.684,z+.052,.883,.008,frame,131)
  }
  const amount=Math.round(clutter*9)
  let x=-.171,y=.447,z=.866
  for(let j=0;j<amount;j++){
    const h=.016+.017*roll()
    x+=(roll()-.5)*.032*disorder;y+=(roll()-.5)*.028*disorder
    b(x,y,z,.306,.227,h,tint(tint(white,dl),.764+.136*roll()))
    b(x,y,z+h,.336,.231,.004,j%2?coat:tint(honey,dl),403)
    z+=h+.004
  }
  shadow(X(6.26),50.169,1.804,1.282)
}
