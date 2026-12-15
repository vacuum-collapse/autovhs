import {buildClassrooms} from './class-scene.js'
import {buildEnfilade} from './enfilade-scene.js'
import {lotBuffers} from './lot-stream.js'
import {routeBuffers} from './flight-path.js'
import {buildDebris} from './debris.js'
import {buildOverflow} from './overflow-scene.js'
import {buildPromenade} from './promenade-scene.js'
import {buildCinema} from './cinema-scene.js'
import {traceLighting} from './ray-field.js'
import {buildShowroom} from './showroom.js'
import {buildCloakroom} from './cloakroom.js'
import {buildGlasshouse} from './glasshouse.js'
import {buildFerry} from './ferry.js'
import {buildStudio} from './studio.js'
import {buildBowling} from './bowling.js'
import {buildSurvey} from './survey.js'
import {finishMask} from './palette.js'
import {compress} from './payload.js'
import {buildBanquet} from './banquet.js'
import {buildSalon} from './salon.js'
import {recordsFixtures} from './records.js'
import {buildMall} from './mall-scene.js'
import {buildLibrary} from './library-scene.js'
import {buildMunicipal} from './municipal.js'
import {cornice} from './interiors.js'
import {leaseDistances,drumPost,leaseFittings} from './lease-fit.js'
import {joinSection} from './cue.js'
import {lightGrid,partitionCover,solidCover} from './light-grid.js'
import {lightPlan} from './fittings.js'
import {buildSheet} from './loose-sheet.js'
import {signPainter} from './lettering.js'
import {lightFeatures,recoverBounce} from './transfer.js'
import {buildHouse} from './house.js'
import {buildForks} from './forks.js'
import {buildBathroom} from './bathroom.js'
import {boundRuns} from './frustum.js'
import {buildLaundry} from './laundry.js'
import {buildSorting} from './sorting.js'
import {buildSchool} from './school.js'
import {buildAtrium} from './atrium.js'
import {buildRamp} from './ramp.js'
import {buildDetour} from './detours.js'
import {buildPlace} from './places.js'
import {buildWitness} from './witness.js'
import {lobbyBounce} from './bounce.js'
import {officeHulls} from './casework.js'
import {vintageChair} from './chair.js'
import {buildStairs} from './stairs.js'
import {buildHotel} from './hotel.js'
import {buildConcourse} from './concourse.js'
import {buildPool} from './pool.js'
import {basement} from './below.js'
import {rig} from './maintenance.js'
import {borrowed} from './borrowing.js'
import {tableSetHulls} from './table-set.js'
import {furnishings,footprints} from './objects.js'
import {ceilingSchedule,ceilingSpill,fitCeiling,ceilingGrid} from './ceiling.js'
import {H,W,random,clamp,classicRooms} from './plan.js'
const up=[0,0,1],neg=v=>v.map(t=>-t),sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(x=>n*x),norm=a=>mul(a,1/(Math.hypot(...a)||1)),cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
function assembleSection(spec){
  // On a direct opening the previous exit is unknown. Plan the one or two
  // connecting sections here, off the UI thread, without baking their meshes.
  // The rear fittings still cast light into the opening shot.
  let rear
  if(spec.lead){
    for(const link of spec.lead)rear=lightPlan(joinSection(link,rear)).room
    spec=joinSection(spec,rear)
  }
  if(spec.id===0&&!spec.choose)spec={...spec,seed:2578}
  const {room,level,density}=lightPlan(spec)
  const {walls,props,lights,depth,entry,exit,emitters:live}=room
  const overhead=!room.custom&&(room.kind==='lobby'||classicRooms.includes(room.kind))?ceilingSchedule(room):null
  const rand=random(spec.seed+spec.id*71)
  const pool=room.kind==='pool',hotel=room.kind==='hotel'
  // A dense room used to grow three boxed arrays into the millions,
  // then allocate typed copies of all three at once. Keep the staging
  // store typed and grow vertices and bank coverage in lockstep.
  // Reserve one typical section. The detailed lobby and the hall
  // with instanced stock have different starting sizes.
  let capacity=room.kind==='overflow'?65536:room.kind==='lobby'?245760:163840,vCount=0,iCount=0
  let verts=new Float32Array(12*capacity),weights=new Uint8Array(4*capacity)
  let indices=new Uint32Array(4*capacity)
  function grow(a,n){
    const b=new a.constructor(n)
    b.set(a)
    return b
  }
  const decals=[],water=[],dark=walls.filter(w=>w.z<1.46&&w.Z>1.82)
  const {custom,large,width}=room
  // Rectangular proxy volumes, used by the direct-light and visibility bake.
  // Empty space below a seat and the shelves of the video cart stay open.
  const blocks=[]
  function solid(p,s,t,w,d,z,Z){
    const c=Math.cos(p.a||0),v=Math.sin(p.a||0)
    blocks.push({cx:p.x+c*s+v*t,cy:p.y+c*t-v*s,c,v,w:w*.5,d:d*.5,z,Z})
  }
  for(const [p,w,d,z,Z] of custom?.occluders||[])solid(p,0,0,w,d,z,Z)
  for(const p of props){
    if(p.upside)continue
    if(p.type==='chair'){
      solid(p,0,0,.49,.43,.40,.49)
      solid(p,0,-.214,.47,.067,.6,.91)
    }else if(p.type==='monitor'||p.type==='cart'){
      for(const h of [.11,.5,.884])solid(p,0,0,.598,.516,h,h+.047)
      if(p.type==='monitor')solid(p,0,0,.464,.463,.93,1.39)
    }else if(p.type==='desk'||p.type==='files'){
      for(const volume of officeHulls(p,room.profile?.disorder))solid(p,...volume)
    }else if(p.type==='sideboard'){
      for(const volume of tableSetHulls(room,p))solid(...volume)
    }else if(p.type==='lockers'||p.type==='dolly'){
      solid(p,0,0,.68,.5,.04,p.type==='lockers'?1.81:.9)
    }else if(footprints[p.type]){
      const w=footprints[p.type]
      solid(p,0,0,w*1.14,w,.05,({files:1.49,copier:1.1,boxes:.61,fan:.32})[p.type]||.87)
    }
  }
  if(hotel){
    for(const p of custom.seats)solid(p,0,0,2.11,.84,.105,.69)
    for(const p of custom.tables)solid(p,0,0,1.4,.61,.08,.44)
    solid({x:custom.front,y:custom.lobbyEnd-1.245},0,0,custom.desk.width-.14,.667,.005,1.145)
    if(custom.desk.returnSide)solid({x:custom.front,y:custom.lobbyEnd-2.085},
      custom.desk.returnSide*(custom.desk.width*.5-.414),0,.677,.99,.005,1.004)
  }
  if(room.kind==='house'){
    const {seat,split}=custom
    solid({x:seat,y:split-.44},0,0,1.75,.71,.01,.68)
    solid({x:seat,y:split-.44},0,0,1.03*custom.size,.61,.7,.717+.76*custom.size)
  }
  if(room.kind==='laundry'){
    for(const x of custom.machines)solid({x,y:custom.source[1]},0,.58,1.37,1.08,0,1.67)
    for(const [x,y] of custom.bins)solid({x,y},0,0,1.02,.62,.16,.82)
    for(const [x,y] of custom.tables)solid({x,y},0,0,2.28,.9,.80,.86)
    for(const p of custom.annex?.stock||[]){
      if(p.tag==='press'){
        solid(p,0,.53,1.951,.749,.03,2.366)
        solid(p,0,-.256,1.76,.704,1.229,2.292)
        solid(p,0,-.416,1.457,.739,.17,.81)
      }else solid(p,0,0,p.rx*1.71,p.ry*1.56,.189,Math.min(p.z-.23,p.fill+.52))
    }
  }
  if(room.kind==='concourse'){
    for(const p of custom.benches)solid(p,0,0,.614*p.n,.54,.339,.627)
    for(const p of custom.desks)solid(p,0,0,3.85,.78,.01,1.09)
    for(const p of custom.cases)solid(p,0,0,.42,.24,.075,.64)
  }
  // Bin emitters and partitions once per room. Gather direct and broad
  // secondary light separately, preserving warm spill in penumbras.
  const grid=lightGrid(width,depth,live,dark,blocks,props)
  // Full-height partitions cast the same horizontal shadow at
  // every sample height. Cache only that term. Furniture masks
  // and illumination are still worked out at each vertex height.
  const rowBits=9,rowLength=Math.min(live.length,32)
  const previous=new Float64Array(2<<rowBits).fill(NaN)
  const covers=new Float64Array((1<<rowBits)*rowLength)
  const inverted=props.filter(p=>p.upside)
  function smoothCone(v){
    const t=clamp((v-.52)/.36,0,1)
    return t*t*(3-2*t)
  }
  // The model learned only the diffuse response of low wallpapered
  // rooms. It never writes geometry, fixture output, water or glass.
  const blendAmount=clamp(spec.controls?.bounce??1,0,1)
  const trained=blendAmount>0&&!spec.exportMesh&&room.id!==0&&(!custom||room.kind==='forks'||room.kind==='house')
    &&room.kind!=='below'&&!room.sight
  // A gridded face consumes each light sample immediately. Other
  // geometry can retain a sample or tint it before writing vertices.
  const sample=[0,0,0]
  sample.banks=[0,0,0,0]
  function light(x,y,z,n,floor=false,spill,reuse=false){
    const nx=n[0],ny=n[1],nz=n[2]
    x+=.014*nx;y+=.014*ny;z+=.014*nz
    const bin=grid(x,y)
    let R=0,G=0,B=0,bleed=0,min=3.5,key=0
    const split=reuse?sample.banks:[0,0,0,0]
    if(reuse)split[0]=split[1]=split[2]=split[3]=0
    let tube=0
    for(let index=0;index<bin.near.length;index++){
      const a=bin.near[index]
      if(a.drum){
        const d=Math.hypot(x-a.cx,y-a.cy)-a.r
        if(d>.039||floor)min=Math.min(min,d*d)
        continue
      }
      const dx=Math.max(a.x-x,x-a.X,0),dy=Math.max(a.y-y,y-a.Y,0)
      if(dx===0&&dy===0||Math.abs(nx)>.9&&dx<.038&&dy===0||Math.abs(ny)>.9&&dy<.038&&dx===0)continue
      min=Math.min(min,dx*dx+dy*dy)
    }
    // The hash only selects a bucket. Require an exact coordinate
    // match before reading it, and calculate any excess lamps directly.
    const keyX=Math.imul(x*1024|0,747796405),keyY=Math.imul(y*1024|0,2891336453)
    const row=(keyX^keyY)>>>(32-rowBits),first=row*rowLength
    const saved=previous[2*row]===x&&previous[2*row+1]===y
    if(!saved){previous[2*row]=x;previous[2*row+1]=y}
    for(let i=0;i<bin.lamps.length;i++){
      const group=bin.lamps[i]
      const p=group.p
      const X=p.x-x,Y=p.y-y,Z=p.z-z,dd=X*X+Y*Y
      if(dd>46)continue
      const d=dd+Z*Z,inv=1/Math.sqrt(d+.16),normal=(X*nx+Y*ny+Z*nz)*inv
      let cover=1
      if(dd>.08&&group.partitions.length){
        if(saved&&i<rowLength)cover=covers[first+i]
        else{
          cover=partitionCover(x,y,X,Y,dd,p,group.partitions)
          if(i<rowLength)covers[first+i]=cover
        }
      }
      const power=p.energy*clamp((46-dd)*.077,0,1)*(p.practical?1:density)
      if(cover>.012&&z<1.94&&group.solids.length&&(floor||!nz&&z<1.2))cover*=solidCover(x,y,z,X,Y,Z,p,group.solids)
      // The lined shade transmits little light sideways. Its two open
      // ends throw soft lobes above and below the fitting.
      const elevation=p.beam||hotel&&p.practical?Math.abs(Z)/Math.sqrt(d+.012):0
      let lambert=hotel&&p.practical?.174+.94*smoothCone(elevation):p.practical&&p.z<2?.53+.47*Math.abs(Z)*inv:.09+.91*Math.max(0,Z)*inv
      // Angular transmission through the shade. Follow the actual open
      // ends, including the desks attached to an inverted ceiling.
      if(p.beam){
        const down=Z>=0?elevation:-elevation
        switch(p.beam){
          case 'pleat': case 'vellum': lambert=.132+1.063*smoothCone(elevation*(Z>0?1.23:1.067));break
          case 'bowl': lambert=.111+.174*elevation+1.28*smoothCone(-down*1.36);break
          case 'banker': case 'inverted': lambert=.141+1.052*smoothCone(down*(p.beam==='banker'?1.47:-1.47));break
          case 'paper': lambert=Z<0?.218+.083*elevation:.547+.49*elevation;break
          case 'plafond': lambert=.246+.814*Math.max(0,down);break
          case 'enamel': lambert=.139+.94*Math.max(0,down);break
        }
      }
      const direct=power*cover*(.045+.955*Math.max(0,normal))*lambert/(.43+d)*(nz>.5?5.83:5.11)
      const bounce=power*(.035+.965*cover)*(.58+.42*Math.max(0,normal))/(1+.31*dd)
      bleed+=bounce;key=Math.max(key,direct)
      let li=direct+bounce*(nz<-.5?.173:.172)
      if(spill&&dd<4.2&&cover>0)li+=power*cover*ceilingSpill(spill,p.source,X,Y,z)
      R+=li*p.r;G+=li*p.g;B+=li*p.b
      if(!p.practical)split[p.circuit]+=li*p.g+.045*bounce
      else if(p.raster!=null&&li>tube){
        // Keep the strongest television at this vertex. Include its
        // diffuse bounce in each channel, including the warmer return.
        tube=li
        split[0]=li*p.r+.049*1.24*bounce
        split[1]=li*p.g+.049*1.035*bounce
        split[2]=li*p.b+.049*.635*bounce
        split[3]=.25*(p.raster+1)
      }
    }
    // Diffuse return off the floor and walls. Contact occlusion across
    // short and long distances prevents the washed-out corners of a box.
    const d=Math.sqrt(min),corner=(1-(floor?.48:.31)*Math.exp(-d*7))*(1-.18*Math.exp(-d*1.8))
    const b=(Math.sqrt(level)*.033+(nz<-.5?.018:0)+bleed*.049)
    R+=b*(pool?.51:1.24);G+=b*(pool?1.02:1.035);B+=b*(pool?1.32:.635)
    const edge=Math.min(y,depth-y),port=Math.abs(x-(y<depth*.5?entry:exit))
    const seam=clamp(1-edge/1.26,0,1)**2*clamp(2.85-port,0,1)
    let oc=corner
    if(nz<-.5&&z>2.61)for(const p of inverted)oc*=1-.81*Math.exp(-7*((x-p.x)**2+(y-p.y)**2))
    if(floor)for(const p of bin.feet){
      const ds=(p.x-x)**2+(p.y-y)**2
      if(ds<2)oc*=1-.48*Math.exp(-ds*2.7/(footprints[p.type]||.45)**2)
    }
    const stand=room.cable
    if(stand?.stand&&stand.lit){
      const vx=stand.X-x,vy=stand.Y-y,vz=1.64-z,dd=vx*vx+vy*vy+vz*vz
      if(dd<47){
        const beam=Math.max(0,vy/Math.sqrt(dd+.01))
        const strength=(.094+1.8*beam**3)*Math.max(.15,(vx*nx+vy*ny+vz*nz)/Math.sqrt(dd+.09))
        const projected=strength*3.1/(.64+dd)
        R+=1.51*projected;G+=.81*projected;B+=.31*projected
      }
    }
    if(pool){
      // In the baths a high window sees the timber intrados, even
      // when a masonry arcade blocks direct light at deck height.
      const r=custom.roof,high=r.kind!=='low'&&y>=r.a-.007&&y<=r.b+.007
      const screen=custom.court&&y>=custom.court.a
      const fill=(custom.night?.026:.056)*Math.sqrt(level)
      const upper=high?clamp((z-2.27)*.73,0,1):0
      const sky=upper*(custom.night?.056:.28)*Math.sqrt(level)*(.54-.31*nz+.48*Math.exp(-Math.min(y-r.a,r.b-y,12-Math.abs(x))*.56))
      R=R*(screen?.99:high?.948:.739)+fill*.61+sky*.83
      G=G*(screen?.93:.976)+fill+sky
      B=B*(screen?.926:high?1.047:1.161)+fill*(high?1.22:1.38)+sky*1.11
    }
    if(hotel){
      // A low cool return through the drapes. Restrict it to the room
      // containing the glass. It never leaks into the guest passages.
      const night=y>custom.lobbyStart&&y<custom.lobbyEnd
        ?Math.exp(-.74*Math.abs(4.96-Math.abs(custom.c-x)))*(.3+.7*Math.max(0,Math.sign(x-custom.c)*nx)) :0
      R=R*.96+.076*night;G=G*.949+.186*night;B=B*.917+.365*night
      if(!nz)oc*=(1-.31*Math.exp(-Math.abs(z-.8)*22))*(1-.38*Math.exp(-z*5.2))
    }
    const bridge=seam*(.38+.10*nz),weight=(1-seam)*oc
    const rgb=reuse?sample:[0,0,0]
    rgb[0]=R*weight+bridge;rgb[1]=G*weight+bridge*.951;rgb[2]=B*weight+bridge*.782
    // Irradiance attributed to each switchable bank. A practical, doorway
    // spill and sky light remain when the fluorescents lose power.
    if(tube){
      // These rooms have no ballast banks. Instead RGB are fractional
      // losses and the fourth byte identifies the matching collapse.
      for(let i=0;i<3;i++)split[i]=Math.min(1,split[i]*weight/Math.max(.0001,rgb[i]))
    }else{
      const normalize=weight/Math.max(.0001,G*weight+bridge*.951,weight*(split[0]+split[1]+split[2]+split[3])/.963)
      for(let i=0;i<4;i++)split[i]*=normalize
    }
    rgb.banks=split
    if(trained||spec.examples){
      rgb.bleed=bleed;rgb.distance=d;rgb.oc=oc;rgb.key=key
    }
    return rgb
  }
  // 12 floats per vertex. Translucent contacts follow the opaque triangles.
  const finish=room.id&&!room.custom&&!room.sight&&room.kind!=='below'?
    ({hotel:[1.08,.88,.94],school:[.83,.98,1.22],service:[.8,.92,1.11],dispatch:[.9,.9,.96],house:[1.07,.91,.84]})[room.profile.theme]:null
  function vert(p,n,m,u,v,l){
    if(vCount===capacity){
      capacity=Math.ceil(capacity*1.6)
      verts=grow(verts,12*capacity)
      weights=grow(weights,4*capacity)
    }
    const idx=vCount++
    let red=l[0],green=l[1],blue=l[2]
    if(l.key!=null&&(m<=2||m===38||m===39)&&p[2]>=0&&p[2]<=H){
      const frac=l.banks[0]+l.banks[1]+l.banks[2]+l.banks[3]
      if(spec.examples)spec.examples[idx]=lightFeatures(l[1],p[2],n[2],l.bleed,l.distance,l.oc,l.key,frac)
      else if(trained){
        const edge=clamp(Math.min(p[1],depth-p[1])*.69,0,1)
        const confidence=clamp(1.7-l[1],0,1)*edge
        const value=recoverBounce(l[1],p[2],n[2],l.bleed,l.distance,l.oc,l.key,frac)
        const gain=1+(value-1)*confidence*blendAmount*(room.kind==='house'?.21:.44)
        red*=gain;green*=gain;blue*=gain
      }
    }
    const i=idx*12,j=idx*4
    verts[i]=p[0];verts[i+1]=p[1];verts[i+2]=p[2]
    verts[i+3]=n[0];verts[i+4]=n[1];verts[i+5]=n[2]
    verts[i+6]=m;verts[i+7]=u;verts[i+8]=v
    const dye=finish&&(m===0||m===1||m===4)
    verts[i+9]=dye?red*finish[0]:red
    verts[i+10]=dye?green*finish[1]:green
    verts[i+11]=dye?blue*finish[2]:blue
    const b=l.banks
    if(b){
      weights[j]=Math.round(255*b[0]);weights[j+1]=Math.round(255*b[1])
      weights[j+2]=Math.round(255*b[2]);weights[j+3]=Math.round(255*b[3])
    }
    return idx
  }
  function quad(a,b,c,d){
    if(iCount+6>indices.length)indices=grow(indices,Math.ceil(indices.length*1.6))
    indices[iCount++]=a;indices[iCount++]=b;indices[iCount++]=c
    indices[iCount++]=b;indices[iCount++]=d;indices[iCount++]=c
  }
  function face(p,u,v,n,m,scale=.28,fixed=null){
    const h=Math.max(1,Math.ceil(Math.hypot(...u)/scale)),k=Math.max(1,Math.ceil(Math.hypot(...v)/scale))
    const offset=iCount
    const spill=overhead&&(m===2||m===39)?overhead.patches:null
    const floor=m===1||m===26||m===23||m===83||m===109,tiled=m<3,point=[0,0,0]
    for(let j=0;j<=k;j++){
      const b=j/k
      for(let i=0;i<=h;i++){
        const a=i/h,x=p[0]+u[0]*a+v[0]*b,y=p[1]+u[1]*a+v[1]*b,z=p[2]+u[2]*a+v[2]*b
        const l=fixed||light(x,y,z,n,floor,spill,true)
        const U=tiled?(n[0]?y:x):a,V=tiled?(n[2]?y:z):b
        point[0]=x;point[1]=y;point[2]=z
        const id=vert(point,n,m,U,V,l)
        if(i&&j)quad(id-h-2,id-h-1,id-1,id)
      }
    }
    if(m===15||m===329||m===880||m===68||m===71||m===24||m===286||m===292||m===296){
      const group=m===24?water:decals
      for(let j=offset;j<iCount;j++)group.push(indices[j])
      iCount=offset
    }
  }
  function box(x,y,z,X,Y,Z,m,step=2,fixed=null){
    const u=[X-x,0,0],v=[0,Y-y,0],w=[0,0,Z-z]
    if(Z<H-.001)face([x,y,Z],u,v,up,m,step,fixed)
    if(z>.001)face([x,y,z],u,v,neg(up),m,step,fixed)
    face([x,y,z],v,w,[-1,0,0],m,step,fixed);face([X,y,z],v,w,[1,0,0],m,step,fixed)
    face([x,y,z],u,w,[0,-1,0],m,step,fixed);face([x,Y,z],u,w,[0,1,0],m,step,fixed)
  }
  // Rolled edges on equipment, veneer and cushions. Project the six
  // face grids onto a radiused box. Shared normals at each tangent
  // continue the reflection all the way around a moulded edge.
  function rounded(center,half,r,point,direction,m,paint){
    r=Math.min(r,...half.map(x=>x*.76))
    const core=half.map(x=>x-r)
    for(let k=0;k<3;k++)for(const side of [-1,1]){
      const U=(k+1)%3,V=(k+2)%3
      const u=[-half[U],-core[U],core[U],half[U]]
      const v=[-half[V],-core[V],core[V],half[V]]
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const d=[0,0,0];d[k]=half[k]*side;d[U]=u[i];d[V]=v[j]
        const base=d.map((x,b)=>clamp(x,-core[b],core[b]))
        const normal=norm(sub(d,base)),q=add(center,add(base,mul(normal,r)))
        const idx=vert(point(q),direction(normal),m,.5+.5*d[U]/half[U],.5+.5*d[V]/half[V],paint(normal,q))
        if(i&&j)quad(idx-5,idx-4,idx-1,idx)
      }
    }
  }
  // Cross section of a partition with a shallow bullnose. The first
  // centimetres around an exposed corner catch light from both rooms.
  const distance=leaseDistances(room)
  function paperedWall(x,y,z,X,Y,Z,lod){
    const step=lod==null?room.kind==='lobby'?.107:.164:[.211,.334,.493][lod]
    if(lod===2){box(x,y,z,X,Y,Z,0,step);return}
    const R=Math.min(.011,(X-x)*.375,(Y-y)*.375)
    if(R<.004){box(x,y,z,X,Y,Z,0,.164);return}
    const u=[X-x-2*R,0,0],v=[0,Y-y-2*R,0],h=[0,0,Z-z]
    if(Z<H-.001)face([x,y,Z],[X-x,0,0],[0,Y-y,0],up,0,.21)
    if(z>.001)face([x,y,z],[X-x,0,0],[0,Y-y,0],neg(up),0,.21)
    for(const i of [-1,1]){
      const ax=i===1?X:x,ay=i===1?Y:y
      face([ax,y+R,z],v,h,[i,0,0],0,step)
      face([x+R,ay,z],u,h,[0,i,0],0,step)
      for(const j of [-1,1]){
        const by=j===1?Y:y
        const rows=Math.ceil((Z-z)/(lod==null?.164:lod===0?.285:.496))
        const arc=lod==null?4:lod===0?2:1
        for(let l=0;l<=rows;l++)for(let k=0;k<=arc;k++){
          const a=k*Math.PI/(2*arc),n=[i*Math.cos(a),j*Math.sin(a),0]
          const w=z+(Z-z)*l/rows
          const q=[ax+R*(n[0]-i),by+R*(n[1]-j),w]
          const id=vert(q,n,38,k/arc,w,light(...q,n))
          if(k&&l)quad(id-arc-2,id-arc-1,id-1,id)
        }
      }
    }
  }
  // A split in the pasted seam exposes the brown paper lining. Both
  // layers share a ragged contour. Only the free edge rolls off the wall.
  const wearRand=random(spec.seed^Math.imul(spec.id+91,558721))
  function peel(base,along,n,w,h){
    const steps=19
    for(let i=0;i<=steps;i++){
      const t=i/steps
      const spread=Math.sin(Math.PI*t)**.52
      const width=w*spread*(.64+.18*Math.sin(t*12)+.36*wearRand())
      const torn=.006*(wearRand()-.5)+.011*Math.sin(t*8)
      const u=add(base,[0,0,t*h])
      const at=(a,k)=>add(add(u,mul(along,a)),mul(n,k))
      const q=at(0,.0028),lit=light(...q,n)
      // Leftmost fibres of the damaged area catch the light.
      for(const k of [0,.064,.62,1]){
        const v=vert(at(torn+k*width,.0028),n,34,k,t,lit)
        if(i&&k)quad(v-10,v-9,v-1,v)
      }
      for(const k of [0,.25,.5,.75,1]){
        const phi=k*2.35,away=.004+Math.min(width*.54,.043)*(1-Math.cos(phi))*.64
        const normSide=norm(add(mul(n,Math.cos(phi)),mul(along,Math.sin(phi))))
        const c=lit.map(v=>v*(1-.66*k+.17*Math.sin(phi)))
        const v=vert(at(torn+width*(1-.33*Math.sin(phi)),away),normSide,35,k,t,c)
        if(i&&k)quad(v-10,v-9,v-1,v)
      }
    }
  }
  if(room.kind==='lobby'){
    peel([2.805,8.52,.128],[1,0,0],[0,-1,0],.118,.56)
    peel([-2.719,15.26,.126],[-1,0,0],[0,-1,0],.071,.33)
    peel([.98,9.033,.126],[0,1,0],[-1,0,0],.063,.45)
  }
  // A self-contained wing can bound broadloom to its actual footprint.
  // Its own tile work supplies the kitchen, bathroom and recessed floors.
  if(custom?.floorRuns){
    for(const [x,X,y,Y,step] of custom.floorRuns)face([x,y,0],[X-x,0,0],[0,Y-y,0],up,1,step)
  }else if(!large&&!pool&&!hotel&&room.kind!=="stairs"&&room.kind!=="below")face([-W,0,0],[W*2,0,0],[0,depth,0],up,1,room.kind==="lobby"?.086:room.lease?.166:blocks.length?.124:.19)
  if(!large&&!hotel&&!pool&&!custom?.plaster)face([-W,0,H],[W*2,0,0],[0,depth,0],neg(up),2,room.kind==="lobby"?.172:.285)
  if(!pool&&!large&&!hotel&&!custom?.plaster){
    // Steel flanges under the acoustic tiles.
    const down=neg(up)
    for(let i=1;i<20;i++){
      const x=-W+i*1.2
      face([x-.012,0,H-.008],[.024,0,0],[0,depth,0],down,39,.32)
    }
    for(let i=1;i*.6<=depth+.001;i++){
      const y=i*.6
      face([-W,y-.012,H-.0085],[2*W,0,0],[0,.024,0],down,39,.32)
    }
  }
  if(!large&&!hotel)for(const a of walls){
    const {x,y,z,X,Y,Z}=a
    if(X-x<.001||Y-y<.001)continue
    const lod=distance?.(x,y,X,Y)
    if(a.drum){
      drumPost(room,{vert,quad,light},a,lod)
      continue
    }
    if(room.kind==='bathroom'){
      // The lined bays have ceramic coves and their own tile substrate.
      // Keep just a coarse backing behind the tiles. Hidden paper tears
      // and the thick rubber foot used to protrude through wall joints.
      const gates=custom.gates
      if(X<=-W||x>=W)continue
      if(y>=gates[0].y-.001&&Y<=gates.at(-1).y+.157){
        box(x,y,z,X,Y,Z,28,.68)
        continue
      }
    }
    if(pool)box(x,y,z,X,Y,Z,22,.164)
    else paperedWall(x,y,z,X,Y,Z,lod)
    if(pool)continue
    if(!z){
      // Rolled rubber wall base. The toe curls over the carpet and
      // the exposed top bead has a small forward return.
      const timber=room.kind==='house'
      const profile=room.lease?
        (lod===0?[[.028,.001],[.028,.006],[.011,.019],[.01,.108],[.012,.116],[.009,.122],[0,.122]]:
          [[.019,.001],[.011,.023],[.011,.115],[0,.122]]):timber?
        [[.033,.0004],[.033,.006],[.031,.011],[.026,.016],[.018,.018],[.018,.096],[.021,.099],[.021,.104],[.016,.107],[.012,.116],[.005,.121],[0,.121]]:
        [[.029,.0004],[.029,.003],[.021,.005],[.015,.009],[.011,.016],[.01,.023],[.01,.11],[.012,.115],[.012,.119],[.009,.122],[0,.122]]
      for(let j=1;j<profile.length;j++){
        const [r,h]=profile[j-1],[R,H]=profile[j],m=timber?574:j<(room.lease?profile.length-2:7)?3:4
        const height=H-h,out=R-r
        for(const sign of [-1,1])for(const axis of [0,1]){
          const P=axis?[sign<0?x-r:X+r,y-r,h]:[x-r,sign<0?y-r:Y+r,h]
          const length=(axis?Y-y:X-x)+r*2,steps=Math.ceil(length/(room.lease?.893+lod*.55:.51))
          const n=norm(axis?[sign*height,0,-out]:[0,sign*height,-out])
          for(let k=0;k<=steps;k++)for(let row=0;row<2;row++){
            const t=k/steps,q=[...P]
            q[axis]+=t*length+row*out*(2*t-1)
            q[1-axis]+=row*sign*out;q[2]+=row*height
            const id=vert(q,n,m,t,q[2],light(...q,n))
            if(k&&row)quad(id-3,id-2,id-1,id)
          }
        }
      }
    }
    if(Z===H)box(x-.015,y-.015,H-.026,X+.015,Y+.015,H,4,room.lease?1.237:.71)
    if(lod===2)continue
    if(!z&&Z>1.8&&!hotel&&room.kind!=='lobby')for(let k=0;k<4;k++){
      const v=k%2,side=k<2?-1:1,width=v?Y-y:X-x
      if(width<1.6||room.profile.material!=='auto'&&room.profile.material!=='yellow'||wearRand()>.382*room.profile.wear**1.36)continue
      const t=.19+wearRand()*(width-.43),foot=wearRand()>.29?.126:.65+.21*wearRand()
      const origin=[v?(side<0?x:X):x+t,v?y+t:(side<0?y:Y),foot]
      peel(origin,[1-v,v,0],[v*side,(1-v)*side,0],.032+.124*wearRand(),.14+.59*wearRand())
    }
    // Duplex electrical outlets, in scale, fixed to long sections of wall.
    if(!z&&Z>1.2&&!hotel)for(let f=0;f<4;f++){
      let axis=f%2,side=f<2?-1:1,width=axis?Y-y:X-x
      if(width<2.2||rand()>.51)continue
      let t=.28+rand()*(width-.56),px=axis?(side<0?x:X):x+t,py=axis?y+t:(side<0?y:Y)
      let base=[px+axis*side*.014,py+(1-axis)*side*.014,.224]
      let dir=[1-axis,axis,0],normal=[side*axis,side*(1-axis),0]
      const matte=light(...base,normal)
      const l=add(base,mul(dir,-.049))
      face(add(l,mul(normal,-.005)),mul(dir,.098),[0,0,.143],normal,12,1,matte)
      for(const s of [-1,1]){
        const q=add(base,mul(dir,s*.047))
        face(add(q,mul(normal,-.007)),mul(normal,.008),[0,0,.143],mul(dir,s),20,1,matte.map(v=>v*.43))
      }
      face(add(l,mul(normal,-.007)),mul(dir,.098),mul(normal,.008),neg(up),20,1,matte.map(v=>v*.26))
      face(add(l,[0,0,.143]),mul(dir,.098),mul(normal,-.01),up,20,1,matte.map(v=>v*.73))
      face(l,mul(dir,.098),[0,0,.143],normal,5,1)
    }
  }
  if(!overhead)for(const p of lights){
    let x=p.x,y=p.y,z=H-.014,m={light:6,dead:7,vent:8,hole:9}[p.type]
    let value=p.energy?[1.0+p.warm*.09,1,.83+.14*p.warm].map(k=>k*p.energy):light(x,y,z,neg(up))
    if(m===6){value.banks=[0,0,0,0];value.banks[p.circuit]=1}
    if(m===6||m===7){
      // Steel lip, shadow gap, and a suspended diffuser.
      const rail=value.map(k=>m===6?.21*k:k*.61)
      box(x-.596,y-.295,z-.019,x+.596,y+.295,H,28,2,rail)
      z-=.021
      for(const sign of [-1,1]){
        const t=y+sign*.283
        box(x-.585,t-.006,z-.013,x+.585,t+.006,z+.003,28,2,rail.map(k=>k*.64))
        const b=x+sign*.58
        box(b-.006,y-.281,z-.013,b+.006,y+.281,z+.003,28,2,rail.map(k=>k*.82))
        for(const v of [-1,1])box(x+v*.49-.022,t-.008,z-.016,x+v*.49+.022,t+.008,z,11,2,rail)
      }
    }else if(m===8){
      // A slotted return air grille with blades in front of a dark duct.
      const rail=value.map(k=>k*.63)
      box(x-.578,y-.277,z-.006,x+.578,y+.277,H,28,2,value)
      face([x-.53,y-.219,z-.007],[1.06,0,0],[0,.438,0],neg(up),12,2,rail)
      for(let j=0;j<14;j++){
        const s=y-.213+j*.032
        face([x-.53,s,z-.009],[1.06,0,0],[0,.018,-.015],[0,-.64,-.768],28,2,value)
      }
      for(const t of [-.54,-.267,0,.267,.54])box(x+t-.006,y-.232,z-.026,x+t+.006,y+.232,z-.006,28,2,rail)
      continue
    }
    face([x-.587,y-.289,z],[1.174,0,0],[0,.578,0],neg(up),m,2,value)
  }
  function tube(a,b,r,m,c,segments=12){
    const w=norm(sub(b,a)),u=norm(cross(Math.abs(w[2])>.94?[1,0,0]:up,w)),v=cross(w,u)
    let off=vCount
    for(let i=0;i<=segments;i++){
      const t=2*Math.PI*i/segments,n=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)))
      vert(add(a,mul(n,r)),n,m,i/segments,0,c)
      vert(add(b,mul(n,r)),n,m,i/segments,1,c)
      if(i>0)quad(off,off+1,off+2,off+3),off+=2
    }
  }
  const letter=signPainter({light,vert,decals})
  for(const p of props){
    if(p.type==='lockers'||p.type==='sideboard'||p.type==='dolly'){
      borrowed(room,{letter,face,box,tube,light,rounded,vert,quad},p)
      continue
    }
    if(footprints[p.type]){
      furnishings(room,{letter,face,box,tube,light,rand,prop:p,rounded,vert,quad})
      continue
    }
    const {x,y,a}=p,cs=Math.cos(a),sn=Math.sin(a)
    const loc=(u,v,w)=>[x+cs*u+sn*v,y+cs*v-sn*u,p.upside?H-w:w]
    let li=light(x,y,.57,up).map(v=>v*(p.upside?.36:.68))
    if(p.type==='door'){
      box(x-.58,y-.06,0,x+.58,y,2.18,13,4,li)
      face([x-.514,y-.066,.013],[1.028,0,0],[0,0,2.12],[0,-1,0],14,4,li)
      tube([x+.4,y-.092,.95],[x+.4,y-.17,.95],.044,11,li)
      continue
    }
    vintageChair({loc,li,light,face,tube,vert,quad,room,p})
    for(const s of [-1,1]){
      for(const b of [-1,1]){
        const f=loc(s*.24,b*.25,.004)
        face(add(f,[-.094,-.094,0]),[.188,0,0],[0,.188,0],p.upside?neg(up):up,15,.3,li)
        // The narrow shadow of each leg trails away from the key light.
        if(!p.upside){
          const key=live.reduce((acc,l)=>{
            const w=l.energy/((l.x-f[0])**2+(l.y-f[1])**2+3)
            return w>acc.w?{w,l}:acc
          },{w:0}).l
          if(key){
            const toward=[f[0]-key.x,f[1]-key.y,0],d=Math.hypot(...toward)
            if(d>.15&&d<5){
              const along=mul(norm(toward),Math.min(.55,d*.18)),wide=mul(norm(cross(up,along)),.068)
              face(sub(sub(f,mul(along,.19)),mul(wide,.5)),along,wide,up,15,1,li)
            }
          }
        }
      }
    }
  }
  if(!overhead)for(const p of lights)if(p.type==='hole'){
    let last
    for(let i=0;i<=18;i++){
      const q=i/18,c=[p.x-.38+.71*q+.043*Math.sin(6.28*q),p.y-.1+.22*q,H-.028-.32*4*q*(1-q)]
      if(last)tube(last,c,.005,12,[.4,.4,.4],6)
      last=c
    }
  }
  const api={letter,face,box,tube,light,rand,rounded,vert,quad,
    // Attach motion to the vertices of a finished assembly. Letters,
    // cylinders and rounded cases can pivot together without new meshes.
    articulate:(draw,attach)=>{
      const first=vCount
      draw()
      for(let j=first;j<vCount;j++)attach(verts,j*12)
    },
    decal:(a,b,c,d)=>decals.push(a,b,c,b,d,c)}
  if(overhead){
    ceilingGrid(room,api,[{x:0,y:depth*.5,z:H,w:2*W,d:depth,existing:true}],overhead)
    fitCeiling(room,api,overhead)
  }
  cornice(room,api,distance)
  leaseFittings(room,api,distance)
  recordsFixtures(room,api)
  if(room.cable)rig(room,api)
  buildSheet(room,api)
  const special={ferry:buildFerry,studio:buildStudio,glasshouse:buildGlasshouse,bowling:buildBowling,promenade:buildPromenade,classrooms:buildClassrooms,enfilade:buildEnfilade,overflow:buildOverflow,cinema:buildCinema,showroom:buildShowroom,banquet:buildBanquet,cloakroom:buildCloakroom,survey:buildSurvey,salon:buildSalon,municipal:buildMunicipal,mall:buildMall,library:buildLibrary,forks:buildForks,house:buildHouse,bathroom:buildBathroom,laundry:buildLaundry,sorting:buildSorting,school:buildSchool,atrium:buildAtrium,ramp:buildRamp,shutter:buildDetour,arcade:buildDetour,undercroft:buildDetour,assembly:buildPlace,cubicles:buildPlace,witness:buildWitness,pool:buildPool,concourse:buildConcourse,hotel:buildHotel,stairs:buildStairs,below:basement}
  if(special[room.kind])special[room.kind](room,api)
  buildDebris(room,api)
  room.opaque=iCount
  room.waterCount=water.length
  // WebGL2 reserves all-ones for primitive restart.
  const Index=vCount<65536?Uint16Array:Uint32Array
  room.i=new Index(iCount+water.length+decals.length)
  room.i.set(indices.subarray(0,iCount))
  room.i.set(water,iCount)
  room.i.set(decals,iCount+water.length)
  room.banks=weights.slice(0,vCount*4)
  room.v=spec.compact?verts.subarray(0,vCount*12):verts.slice(0,vCount*12)
  if(room.kind==='lobby'&&spec.id===0&&!spec.choose&&!spec.exportMesh&&lobbyBounce){
    // Decode the static diffuse pass once on the worker. Lighting at
    // both sides of the doorway still comes from the live room model.
    const lightData=atob(lobbyBounce)
    const data=room.v,match=m=>m<=4||m===38||m===39
    let bytes=0
    for(let i=6;i<data.length;i+=12)if(match(data[i]))bytes+=3
    if(bytes===lightData.length){
      let j=0
      for(let i=0;i<data.length;i+=12){
        const m=data[i+6]
        if(!match(m))continue
        const fade=clamp((depth-data[i+1]-.1)*.52,0,1)
        const mix=(m===2||m===39?.68:m===0||m===1?.872:.596)*fade
        for(let band=0;band<3;band++){
          const value=lightData.charCodeAt(j++)/255
          const li=i+9+band
          data[li]+=mix*((value*value*3.2+.013)*level-data[li])
        }
      }
    }
  }
  return {room,rear}
}

export function build(spec,forecast){
  // Let temporary lamp lists, construction helpers and padded buffers
  // become collectible before allocating the ray grid.
  const {room,rear}=assembleSection(spec)
  // Geometry, lettering and furniture choices are now final. Tracing
  // changes light values only, so the driver and the image decoder can
  // prepare the exact finishes while this worker completes the room.
  const finishes=finishMask(room.v)
  if(typeof forecast==='function'){
    const {id,kind,lots}=room
    forecast({forecast:true,id,kind,finishes,lots:lots?.count?
      {count:lots.count,printed:lots.printed,tubes:lots.tubes}:null})
  }
  if(!spec.exportMesh&&(spec.trace||spec.controls?.rays!=null)){
    traceLighting(room,spec.controls?.rays??.58,spec.traceReport)
  }
  room.runs=boundRuns(room)
  room.finishes=finishes
  if(spec.compact)compress(room)
  if(spec.backlight)room.backlight=rear
  return room
}
if(typeof self!=='undefined'&&typeof window==='undefined')self.onmessage=e=>{
  const result=build(e.data,e.data.forecast?note=>self.postMessage(note):null)
  const routes=routeBuffers(result)
  self.postMessage(result,[result.v.buffer,result.i.buffer,result.banks.buffer,result.runs.buffer,...lotBuffers(result.lots),...routes])
}
