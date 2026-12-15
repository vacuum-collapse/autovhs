import {rollFS} from './interiors.js'
import {serviceNumber} from './banquet.js'
import {airside} from './airside.js'
import {guestDoor} from './guest-door.js'
import {hotelDraw as sampler,hotelFloor,nightService} from './hotel-floor.js'
import {installHotel,nightStaffFS} from './hotel-service.js'
// The terminal hotel. Keep the two guest corridors clear even when the
// preceding wing comes in at the far edge of the building.
const pi=Math.PI, up=[0,0,1], brass=[.5,.276,.073],wood=[.211,.079,.033]
const black=[.023,.018,.014],cream=[.81,.66,.42],lamp=[2.5,1.34,.429]
const tint=(c,v)=>c.map(x=>x*v)
const cloth=[[.36,.065,.044],[.07,.226,.173],[.448,.258,.081],[.185,.104,.213]]

export function planHotel(ctx){
  const {id,seed,last,entry,sign,r,ri,aim,depth,profile={}}=ctx
  const k=((seed>>>0)^Math.imul(id+1,0x310d13))>>>0
  const {density=.54,consistency=.65,weirdness=.5,mixedness=.3,decoherence=.12}=profile
  const dice=sampler((profile.seed??k)^0x3c5a17),chain=sampler((profile.family??seed)^0x348777d)
  const classic=id===5&&seed===2592
  const choice=a=>a[Math.floor(dice()*a.length)]
  const {rest,exit,px,windows:bays,reserve}=hotelFloor(ctx,sampler(profile.seed^0x486f746c),{
    out:2.42+r()*.39,a:7.52+r()*.86,b:20.62+r()*.86,half:1.16+r()*.12})
  const {c,inlet,outlet,start:head,end:tail,name,lobbyStart,lobbyEnd,half,win}=rest
  const revised=name!=='lounge',door=2.24
  const seats=[],lamps=[],suite=[],windows=[],tables=[]
  const palette=ri(0,3),reverse=r()<.5
  const styles=[[.211,.079,.033],[.094,.039,.025],[.16,.19,.175],[.407,.296,.149]]
  const finish=classic?0:Math.floor((dice()<consistency?chain():dice())*styles.length)
  const width=classic?3.96:2.79+density*.66+dice()*.76
  // Leave the entire exit clear, including the lip of the writing shelf.
  const front=px(-Math.min(3.49-width/2,Math.max(.41,width/2+half+.16-Math.abs(outlet-c))+(classic?0:dice()*.74)))
  const desk={width,finish:styles[finish],grain:finish!==2,seed:(dice()*4294967296)>>>0,
    returnSide:dice()<.31+.35*density?-sign:0, ribs:choice([0,5,9,13,17]),
    keys:Math.round(6+6*density+4*dice()),tiers:choice([3,4,5]),filled:.11+.62*density,
    digit:dice()<.24+.32*weirdness&&!classic,clocks:classic?3:choice([1,2,3,3,4,5]),
    seconds:dice()<mixedness+.15,sync:dice()>decoherence*.72,
    radius:.155+.135*dice(),cabinets:Math.floor(dice()*3),ledger:dice()<.4?-1:1,
    copies:Math.floor(1+dice()*3+density*2)}
  let base=(classic?300:choice([100,200,300,400,700,1100,1200]))+2*((k>>>4)%12+1)
  if(last==='banquet')base=serviceNumber(seed,id-1)-((k&1)?2:3)
  const target=base+((k&1)?2:3)
  let doorA,doorB
  const pairs=!classic&&dice()<density*.51
  for(const s of [-1,1]){
    const facing=sign*s
    const a=facing*pi*.5
    const sy=14.13+s*(r()-.5)*.8+(classic?0:(dice()-.5)*1.62)
    const second=pairs&&s===-1
    const lampOn=s===1||r()>.28
    const pick=dice()<consistency?palette:choice([0,1,2,3])
    const sofaX=px(s*(3.46+.47*dice()))
    const waiting=!(rest.office&&s===1||rest.porter&&s===-1)
    const seat=seats.length,table=tables.length
    for(const y of second?[12.24,15.41]:[sy]){
      seats.push({x:sofaX,y,a,palette:classic?palette:pick})
      if(dice()<.66+.3*density||classic)tables.push({x:px(s*(2.08+.41*dice())),y,a,
        stack:Math.floor(dice()*3+density*2),side:choice([-1,1]),offset:.06*dice()})
    }
    const ly=second?13.825:sy+(reverse?-1:1)*(1.43+.32*dice())
    lamps.push({x:px(s*(3.54+.57*dice())),y:ly,lit:lampOn,rim:.202+dice()*.108})
    if(revised){
      const x=px(s*(win-1.124)),y=rest.arcade?(lobbyEnd+rest.arcade.y-3.166)*.5:
        (lobbyStart+lobbyEnd)*.5-.023
      seats.length=Math.min(seats.length,seat+Number(waiting))
      tables.length=Math.min(tables.length,table+Number(waiting))
      if(waiting){
        Object.assign(seats[seat],{x,y})
        if(tables[table])Object.assign(tables[table],{x:px(s*(win-2.214)),y})
        Object.assign(lamps.at(-1),{x:px(s*(win-1.234)),y:y+(rest.arcade||reverse?1:-1)*1.565})
        aim(x,y)
      }else lamps.pop()
    }
    for(const y of bays)windows.push({x:px(s*win),y,a,lit:r()>.72,
      pleats:choice([4,5,7,9]),color:dice()<mixedness*.65?cloth[pick]:cream})
    for(const [axis,start,end] of [[inlet,head,lobbyStart],[outlet,lobbyEnd,tail]]){
      const hall=start===lobbyEnd,span=end-start
      const old=[r()>.32,r()>.84,r()>.32,r()>.84]
      const count=classic?2:1+Math.min(2,Math.floor(dice()*2.2+density*.87))
      const n=revised?Math.min(count,span<4.96?1:span<6.935?2:3):count
      // The scripted doors stay at fixed fractions of their corridors.
      // Split the remaining run, reserving room for a protruding sconce.
      const pivot=hall?Math.max(.234*span,tail<depth?1.827:0):Math.min(.699*span,span-1.587)
      for(let j=0;j<n;j++){
        const anchor=hall?j===0:j===n-1
        const local=anchor?pivot:hall?pivot+j*(span-1.49-pivot)/(n-1):1.41+j*(pivot-1.41)/(n-1)
        const door={x:axis+s*half,y:start+local,a:s*pi*.5,lit:j<2?old[2*j]:dice()>.34,ajar:false,
          number:base+6*hall+2*j+(s>0?1:0)+6,finish:styles[finish],shade:.111+.039*dice(),
          inset:dice()<consistency?finish:choice([0,1,2,3]),kick:.105+.086*dice()}
        suite.push(door)
        if(anchor&&hall)door.lit=false
        if(anchor&&!hall&&s===((k&1)?-1:1))doorA=door
        if(anchor&&hall&&s===((k&2)?-1:1))doorB=door
      }
    }
    if(!revised)aim(sofaX,sy)
  }
  aim(front,lobbyEnd-.04)
  aim(outlet+half-.17,lobbyEnd+1.79)
  const answered=id===5||k%3!==0
  doorA.lit=true
  doorB.number=doorA.number=target
  doorB.lit=true
  doorB.ajar=true
  const stops=[{type:'bolt',x:inlet,y:doorA.y-.21,sign:Math.sign(doorA.a),
    atX:doorA.x-.222*Math.sign(doorA.a),atY:doorA.y-.32*Math.sign(doorA.a),z:.996}]
  if(answered)stops.push({type:'inside',x:outlet,y:lobbyEnd+.14,sign:Math.sign(doorB.a),
    atX:doorB.x-.125*Math.sign(doorB.a),atY:doorB.y,z:1.758})
  // Practical lights are fixed to actual fixtures. Leave the two
  // dropped ceiling strips above the windows free of fluorescents.
  const lights=revised?[...rest.lights,[front,lobbyEnd-1.11,.34]]:[[entry,1.02,.254],[entry,4.07,0,'vent'],[entry,7.14,.229],
    [c,10.48,.29],[c,13.55,0,'dead'],[c,17.33,.217],
    [front,lobbyEnd-1.11,.34],[exit,lobbyEnd+1.25,0,'dead'],[exit,depth-1.76,.295]]
  // Finishes and stationery have their own stream. Choosing a cleaner
  // room cannot renumber a door or change which hand tries the handle.
  const roll=sampler(desk.seed^0xa03b9d1),pick=n=>Math.floor(roll()*n)
  const panels=classic?0:pick(3)
  const joinery=[[.161,.064,.027],[.218,.108,.042],[.054,.081,.071]][panels]
  const decor={rug:classic?0:pick(4),weave:classic?0:pick(3),paper:classic?2:pick(4),
    panels,joinery,seed:pick(0x100000000),shade:pick(4),phone:classic?1:pick(2)}
  const practicals=[...rest.practicals,[front+desk.ledger*(desk.width*.5-.323),lobbyEnd-1.195,1.457,
    .293,1.124,.98,.568,.131,.042]]
  for(const side of [-1,1]){
    practicals.push([front+side*desk.width*.291,lobbyEnd-.784,2.622,.171,1.337,.936,.663,.138,.123])
  }
  const custom={...rest,sign,front,suite,windows,seats,tables,lamps,
    desk,minute:ri(0,59),hour:ri(0,11),stops,lights,practicals,decor,noAuto:true,doorA,doorB,answered}
  if(revised)nightService(ctx,custom,reserve,sampler(profile.seed^0x53c10ef7))
  return {exit,door,custom}
}

// Local X across the object, negative Y forward. The same transform is used
// by the sofa sections, doors, sconce shades, windows and the reception desk.
function fixture(api,x,y,a=0,amb=.16){
  const {face,tube,light}=api,cs=Math.cos(a),sn=Math.sin(a)
  const rot=([u,v,w])=>[u*cs+v*sn,v*cs-u*sn,w]
  const at=(u,v,w)=>[x+cs*u+sn*v,y+cs*v-sn*u,w]
  const L=light(...at(0,-.17,1.28),up)
  const F=light(...at(0,-.14,1.43),rot([0,-1,0]))
  const shade=(col,n,m)=>m===21||m===41||m===32?col:col.map((v,i)=>v*(L[i]*.52+.46*F[i]+amb*(1-.18*i))*(.8+.32*n[2]-.16*n[1]+.044*n[0]))
  function material(col,m){
    if(m===29)return 210
    if(m===31)return 211
    if(m!==20)return m
    if(col===brass)return 211
    if(col===wood)return 210
    if(amb===.19)return 30
    return 20
  }
  function panel(p,u,v,n,col,m=20){
    m=material(col,m)
    face(at(...p),rot(u),rot(v),rot(n),m,8,shade(col,n,m))
  }
  function block(u,v,z,w,d,h,col,m=20){
    if(Math.min(w,d,h)>.018&&Math.max(w,d,h)>.107&&m!==21&&m!==32&&m!==41){
      const mat=material(col,m)
      const radius=mat===30?.048:mat===211?.005:.0042
      api.rounded([u,v,z+h*.5],[w*.5,d*.5,h*.5],radius,q=>at(...q),rot,mat,(n,q)=>shade(col,n,mat))
      return
    }
    const l=u-w/2,f=v-d/2,W=[w,0,0],D=[0,d,0],Z=[0,0,h]
    panel([l,f,z],W,Z,[0,-1,0],col,m)
    panel([l,f+d,z],W,Z,[0,1,0],col,m)
    panel([l,f,z+h],W,D,up,col,m)
    if(z>.01)panel([l,f,z],W,D,[0,0,-1],col,m)
    panel([l,f,z],D,Z,[-1,0,0],col,m)
    panel([l+w,f,z],D,Z,[1,0,0],col,m)
  }
  function bar(p,q,w,c,m=20,k=8){
    tube(at(...p),at(...q),w,material(c,m),shade(c,up,m),k)
  }
  function shadow(w,d){
    panel([-w/2,-d/2,.003],[w,0,0],[0,d,0],up,black,15)
  }
  return {panel,block,bar,shadow,at,rot,shade}
}

// The original lounge pieces were specified by their seat widths. Rebuild
// them around that same envelope. A webbed seat gives in the middle, while
// the foam backs dip towards the covered buttons and the piping stays taut.
export function couch(api,x,y,a=0,palette=0,style={}){
  const f=fixture(api,x,y,a,.11),{at,rot,bar,shadow,block}=f
  const {age=.42,wear=.31,ornament=.57,seed=601}=style
  const roll=sampler(seed^Math.floor(x*2291+y*401))
  const velvet=tint(cloth[palette%cloth.length],1.041-.21*age)
  const welt=tint(velvet,.451),edge=tint(velvet,1.203)
  const {light,quad,vert}=api
  const unit=(x,y,z)=>{const d=Math.hypot(x,y,z)||1;return [x/d,y/d,z/d]}
  function thread(p,n,col,shadow=1){
    const l=light(...at(...p),rot(unit(n[0],n[1],n[2]+.162)))
    const rgb=col.map((v,i)=>v*(.038+l[i])*shadow)
    rgb.banks=l.banks
    return rgb
  }
  shadow(3.21,1.63)
  block(0,-.004,.113,2.035,.836,.068,tint(wood,.583),210)
  block(0,.01,.183,2.046,.818,.153,welt,212)
  block(0,.351,.306,2.024,.175,.589,welt,212)
  block(0,-.427,.155,2.033,.013,.008,brass,211)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      bar([s*.94,t*.373,0],[s*.89,t*.34,.132],.035,wood)
      bar([s*.94,t*.373,0],[s*.933,t*.367,.021],.036,brass)
    }
    block(s*.94,0,.228,.219,.802,.365,tint(velvet,.818),212)
    block(s*.944,-.404,.244,.191,.035,.329,tint(velvet,.667),212)
    const arm=s*.941
    if(ornament<.099){
      block(arm,-.004,.567,.211,.824,.119,velvet,212)
      block(arm,-.423,.582,.21,.019,.018,edge,212)
    }else{
      // Scroll arms. End discs, outer cord and the bolster share a centre.
      bar([arm,-.425,.594],[arm,.365,.594],.109,velvet,212,16)
      bar([arm,-.424,.594],[arm,-.414,.594],.113,welt,212,16)
      for(let j=0;j<=16;j++){
        const q=j*pi*.125,u=Math.sin(q),v=Math.cos(q)
        for(let i=0;i<3;i++){
          const r=[.111,.102,0][i],p=[arm+r*u,[-.425,-.429,-.436][i],.594+r*v]
          const n=i? [0,-1,0]:unit(u,-1,v)
          const k=vert(at(...p),rot(n),212,.5+u*r,.5+v*r,thread(p,n,i===1?edge:velvet))
          if(i&&j)quad(k-4,k-3,k-1,k)
        }
      }
      for(let i=0;i<4;i++)bar([arm,-.424,.278+i*.052],[arm,-.428,.278+i*.052],.006,brass,211,6)
    }
  }

  function pad(u,back,ageSpot){
    const width=.505,len=back?.424:.566
    const nx=back?12:8,ny=back?10:7
    const dip=ageSpot*(back?.017:.031),phase=roll()*5.28
    const button=back&&ornament>.081
    function top(s,t){
      const x=2*s-1,y=2*t-1
      const crown=(.028+.014*back)*(1-x*x)*(1-y*y)
      const dist=(x+.1)**2+(y-.187)**2
      const wear=dip*Math.exp(-dist*2.7)
      const fold=.0021*Math.sin(16*y+phase+5*x)*Math.abs(x)**3
      let d=0
      if(button){
        const dx=Math.abs(x)-.5,dy=Math.abs(y)-.4
        d=.029*Math.exp(-37*dx*dx-24*dy*dy)
      }
      return crown-wear-d+fold
    }
    function pos(s,t,h){
      const u1=2*s-1,t1=2*t-1
      // Cushion corners draw in where both taped seams meet.
      const bend=u1**8*t1**8
      const x=u+u1*(.5*width-.011*bend),f=t1*(.5*len-.011*bend)
      return back?[x,.165+.18*f-h,.665+f]:[x,-.128+f,.453+h]
    }
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const s=i/nx,t=j/ny,h=top(s,t),p=pos(s,t,h)
      const ds=(top(s+.017,t)-top(s-.017,t))/(width*.034)
      const dt=(top(s,t+.017)-top(s,t-.017))/(len*.034)
      const n=back?unit(-ds,-1,.18-dt):unit(-ds,-dt,1)
      const oc=.804+.226*(1-Math.exp(-Math.min(s,1-s,t,1-t)*15))
      const q=vert(at(...p),rot(n),212,s,t,thread(p,n,velvet,oc))
      if(i&&j)quad(q-ny-2,q-ny-1,q-1,q)
    }
    // Return the upholstery down its four edges. The piping casts a dark
    // line along the upper seam. The lower edge disappears in the frame.
    for(const side of [-1,1])for(const axis of [0,1]){
      const steps=axis?nx:ny
      const ring=[[0,0,.18,1],[.012,-.007,.67,.95],[.017,-.015,.97,1.22],
        [.016,-.024,1,.62],[.019,-.053,1,.928],[.014,-.106,.84,.733],[.003,-.132,.64,.449]]
      const A=ring.length
      for(let j=0;j<=steps;j++){
        const a=(side+1)*.5,b=j/steps,s=axis?b:a,t=axis?a:b
        const base=pos(s,t,top(s,t))
        for(let i=0;i<A;i++){
          const [dr,dz,lift,shade]=ring[i]
          const d=Math.sqrt(1-lift*lift)*Math.sign(4-i)
          const draw=(2*b-1)**15,unit=1/Math.hypot(draw,1)
          const rx=unit*(axis?draw:side),ry=unit*(axis?side:draw)
          const p=[base[0]+rx*dr,base[1]+(back?-dz:ry*dr),base[2]+(back?ry*dr:dz)]
          const n=back?[rx*lift,-d,ry*lift]:[rx*lift,ry*lift,d]
          const id=vert(at(...p),rot(n),212,s,t,thread(p,n,velvet,shade))
          if(i&&j)quad(id-A-1,id-A,id-1,id)
        }
      }
    }
    if(button)for(const s of [.25,.75])for(const t of [.3,.7]){
      const [x,y,z]=pos(s,t,top(s,t)),n=[0,-1,.18]
      const c=thread([x,y,z],n,velvet,.739)
      for(let j=0;j<=8;j++)for(let k=0;k<2;k++){
        const a=j*pi*.25,r=k?.016:0
        const id=vert(at(x+r*Math.sin(a),y-(k?.006:.013),z+r*Math.cos(a)),rot(n),212,s,t,c)
        if(k&&j)quad(id-3,id-2,id-1,id)
      }
    }
  }
  for(const i of [-1,0,1]){
    const area=wear*(.302+roll()*.45+(i===0?.37:0))
    pad(i*.543,false,area)
    pad(i*.543,true,area)
  }
}

function door(api,p){
  const dressing=fixture(api,p.x,p.y,p.a,p.ajar?.238:p.lit?.115:.04),{block,bar}=dressing
  if(!p.fit)guestDoor(api,p,dressing)
  else api.articulate(()=>guestDoor(api,p,dressing),(v,i)=>{
    // Rotate in the plane of the wall, including the lettering, rebates,
    // peephole and all the door furniture. The wall light stays upright.
    v[i+1]=p.y+(v[i+1]-p.y)*p.fit
    v[i+2]=p.fit<0?2.76-v[i+2]:p.fit*v[i+2]
    if(p.fit<0){v[i+4]*=-1;v[i+5]*=-1}
    else{
      const k=Math.hypot(v[i+3]*p.fit,v[i+4],v[i+5])||1
      v[i+3]*=p.fit/k;v[i+4]/=k;v[i+5]/=k
    }
  })
  const side=-.95
  block(side,-.049,1.396,.118,.089,.44,wood)
  lightingShop(api,dressing).shade(side,-.082,1.449,.331,p.shade,.105,p.lit,true)
  for(const z of [1.42,1.802]){
    bar([side,-.074,z],[side,-.134,z],.016,tint(brass,.32),211,10)
    // Domed cap over the hollow support, visible from the second door.
    block(side,-.135,z-.011,.023,.005,.022,tint(brass,.634),211)
    block(side,-.127,z-.002,.014,.014,.003,tint(wood,.422),210)
  }
}

// Double-glazed flightline windows. Brass traverse rods carry snap pleats.
// Each drop gathers at the fixed rings and swings out just above the floor.
function runway(api,p,style){
  const f=fixture(api,p.x,p.y,p.a,.13),{block,bar,panel,at,rot}=f
  const {vert,quad,light}=api
  const dice=sampler(style.seed^Math.floor(3109*p.x+908*p.y))
  panel([-1.49,-.047,.52],[2.98,0,0],[0,0,1.68],[0,-1,0],brass,71)
  for(const s of [-1,1]){
    block(s*1.491,-.039,.471,.1,.132,1.79,wood)
    block(s*1.436,-.062,.52,.015,.083,1.68,black)
  }
  block(0,-.038,2.15,3.073,.115,.084,wood)
  block(0,-.118,.418,3.2,.229,.107,tint(wood,.48),210)
  block(0,-.232,.482,3.2,.008,.014,tint(brass,.51),211)
  block(0,-.076,.519,2.96,.094,.035,black)
  for(const s of [-1,1]){
    block(s*.698,-.062,.54,.046,.09,1.637,wood)
    block(s*.699,-.112,.551,.031,.011,1.609,tint(brass,.422),211)
    bar([s*1.543,-.238,2.26],[s*1.543,0,2.26],.014,brass)
  }
  bar([-1.664,-.238,2.26],[1.664,-.238,2.26],.018,brass,211,12)
  // Snib with a small lever against the lower gasket.
  block(0,-.113,.532,.108,.053,.026,tint(brass,.462),211)
  block(-.055,-.146,.552,.129,.019,.016,brass,211)
  for(const side of [-1,1]){
    const count=p.lit&&side===1?17:p.pleats
    const width=count*(.102+dice()*.016)
    const phase=dice()*4.29,lean=(dice()-.5)*.069*style.disorder
    const colour=tint(p.color,.947+.104*dice())
    const life=.011+.029*style.age,tape=[0,.014,.047,.236,.571,.902,.956,.985,1]
    const rows=tape.length,columns=count*6
    function position(u,t){
      const U=u/(2*pi*count),fall=1-t
      const curl=life*fall*fall
      const flare=(.062+.035*U)*fall
      const fold=u+curl*4*Math.sin(u*.288+phase)+.148*Math.cos(4*t+u*.098)
      const x=side*(1.61-U*(width+flare)-.021*fall+lean*fall)
      const y=-.259+.047*Math.cos(fold)+.013*Math.sin(2*fold+.16)
        -fall*(.056+.019*Math.cos(.41*u+phase))+.013*Math.sin(t*5.2+phase+u*.157)
      const z=2.219*t+(.065+curl*(.46+.33*Math.sin(fold+phase)+.61*Math.cos(phase+u*.317)))*fall
      return [x,y,z]
    }
    for(let i=0;i<=columns;i++){
      const u=i/columns*count*2*pi
      for(let j=0;j<rows;j++){
        const t=tape[j],q=position(u,t),point=at(...q)
        const left=position(u-.08,t),right=position(u+.08,t)
        const slope=(right[1]-left[1])/(right[0]-left[0])
        const k=1/Math.hypot(slope,1),local=[slope*k,-k,0]
        const n=rot(local),occ=.976-.344*Math.cos(u+.233)+.047*Math.sin(2*u)
        const hem=(j===1?.79:j===0?.524:j===7?.771:1)
        const l=light(...point,rot([.12*local[0],-.944,.306]))
        const rgb=colour.map((c,m)=>c*(.031+l[m])*(.42+.478*occ)*hem)
        rgb.banks=l.banks
        const idx=vert(point,n,213,u*.0179,t,rgb)
        if(i&&j)quad(idx-rows-1,idx-rows,idx-1,idx)
      }
    }
    // Keep clips outside the cloth grid. Inserting a cylinder between
    // columns would connect the adjacent hem triangles to its top rim.
    for(let i=0;i<=count;i++){
      const [x,y]=position(i*2*pi,1)
      bar([x,y,2.207],[x,-.238,2.268],.008,brass,211,6)
    }
    // A bronze draw weight on the leading edge. The cord ends above the
    // sill. It never stretches across an open pane.
    const [x]=position(count*2*pi,1)
    bar([x,-.302,2.214],[x,-.327,1.123],.0035,tint(wood,.51),210,6)
    bar([x,-.327,1.086],[x,-.327,1.124],.011,tint(brass,.67),211,8)
    bar([x,-.327,1.083],[x,-.327,1.093],.014,tint(wood,.622),210,8)
  }
}

// Revolve a measured profile around the local vertical. Individual
// sections keep their own normals at the rolled brass ferrules.
function lightingShop(api,f) {
  function turn(x,y,profile,col,mat=31,segments=32,arc=2*pi) {
    if(mat===31)mat=211
    segments=Math.max(7,Math.round(segments*(segments>48?.553:.619)))
    for(let i=1;i<profile.length;i++){
      const [r,z]=profile[i-1],[R,Z]=profile[i]
      const dr=R-r,dz=Z-z,length=Math.hypot(dr,dz)||1
      for(let j=0;j<=segments;j++)for(let row=0;row<2;row++){
        const a=pi*1.5+arc*(j/segments-.5),u=Math.cos(a),v=Math.sin(a)
        const rad=row?R:r,h=row?Z:z,normal=[u*dz/length,v*dz/length,-dr/length]
        const hue=f.shade(col,normal,mat)
        const peak=Math.max(...hue)
        const color=tint(hue,Math.min(1,(mat===211?.276:.57)/Math.max(.0001,peak)))
        const k=api.vert(f.at(x+rad*u,y+rad*v,h),f.rot(normal),mat,j/segments,h,color)
        if(j&&row)api.quad(k-3,k-2,k-1,k)
      }
    }
  }
  function shade(x,y,z,height,r1,r2,lit,half=false){
    const arc=half?pi:2*pi,count=half?36:72, pleat=half?.0028:.0043
    for(let j=0;j<=count;j++)for(let m=0;m<=6;m++){
      const a=pi*1.5+arc*(j/count-.5),u=Math.cos(a),v=Math.sin(a)
      const t=m/6,h=z+height*t
      const rad=r1*(1-t)+r2*t+pleat*(j%2)
      const k=api.vert(f.at(x+u*rad,y+v*rad,h),f.rot([u,v,(r1-r2)/height]),215,j/count,t,lit?[1.932,1.147,.661]:[.147,.112,.084])
      if(m&&j)api.quad(k-8,k-7,k-1,k)
    }
    for(const [h,r] of [[z,r1],[z+height-.012,r2]]){
      const v=r+pleat+.001
      turn(x,y,[[r-.005,h],[v-.001,h],[v,h+.002],[v,h+.009],[v-.002,h+.012],[r-.006,h+.012]],tint(cream,.58),20,half?24:56,arc)
    }
    // Harp, socket and opaque lower diffuser.
    turn(x,y,[[.001,z+.038],[r1*.89,z+.038],[r1*.89,z+.041]],lit?[2.,1.24,.72]:cream,20,half?24:48,arc)
    const bottom=z+.064
    turn(x,y,[[.02,bottom-.049],[.024,bottom],[.019,bottom+.04]],black,20,16,arc)
    for(const sign of [-1,1])f.bar([x+sign*.012,y,bottom],[x+sign*.043,y,z+height],.0024,tint(brass,.35),31)
  }
  return {shade,turn}
}
function tableLamp(api,p){
  const f=fixture(api,p.x,p.y),{shadow,bar}=f
  const {shade,turn}=lightingShop(api,f)
  shadow(.76,.76)
  turn(0,0,[[.18,.002],[.19,.006],[.193,.018],[.19,.026],[.185,.028],[.185,.032],[.156,.042],[.083,.058],[.069,.071],[.045,.074],[.031,.083],[.023,.102]],tint(brass,.53),31,56)
  turn(0,0,[[.022,.088],[.023,.107],[.033,.116],[.033,.129],[.022,.139],[.016,.158],[.016,1.033],[.022,1.042],[.022,1.065]],tint(brass,.31))
  turn(0,0,[[.022,1.062],[.046,1.076],[.052,1.102],[.039,1.152],[.026,1.206],[.028,1.234],[.033,1.25],[.02,1.263]],tint(wood,.55),20)
  turn(0,0,[[.021,1.251],[.041,1.261],[.041,1.271],[.019,1.282],[.015,1.401]],tint(brass,.38))
  shade(0,0,1.307,.38,p.rim,.149,p.lit)
  turn(0,0,[[.012,1.666],[.012,1.704],[.019,1.715],[.017,1.726],[.011,1.732],[.001,1.735]],tint(brass,.28))
  const dim=tint(brass,.24)
  bar([.064,0,1.178],[.064,0,1.42],.0017,dim,31,6)
  for(let i=0;i<17;i++)bar([.064,0,1.183+i*.008],[.064,0,1.188+i*.008],.0032,dim,31,6)
  turn(.064,0,[[.001,1.146],[.011,1.148],[.013,1.169],[.005,1.182]],dim,31,14)
}


// A standing transaction ledge above a lower writing shelf. Shelf brackets,
// drawer handles and key tags project from their own surfaces. Leave 72 cm
// between the clerk's side of the counter and the pigeonholes.
function reception(api,room){
  const c=room.custom,{front,lobbyEnd,minute,hour,desk,sign,doorA,decor}=c
  const {width:w,finish:veneer,ribs,keys,tiers,clocks}=desk
  const {clutter,disorder,cleanliness,weirdness,ornament}=room.profile
  const f=fixture(api,front,lobbyEnd,0,.063),{block,bar,panel,at}=f
  const {vert,quad,light,face}=api
  const normal=[0,-1,0],down=[0,0,-1]
  const dice=sampler(desk.seed),mat=desk.grain?210:40
  const dark=tint(veneer,.464),bright=tint(veneer,1.63)
  const paper=[.752,.717,.581],green=[.021,.096,.073]
  const metal=[.591,.348,.09],ink=[.023,.014,.011]
  const surface=decor.rug===2?[.233,.257,.244]:[.213,.145,.107]
  const top=1.145,t=desk.ledger
  function letter(str,x,y,z,h,paint,width,opts={}){
    api.letter(str,at(x,y,z),normal,h,paint,width,opts)
  }
  function sheet(x,y,z,w,h,col,m=20){
    panel([x-w*.5,y,z-h*.5],[w,0,0],[0,0,h],normal,col,m)
  }
  function field(x,y,z,w,d,T,material,col,scale=.288){
    const nx=Math.ceil(w/scale),ny=Math.ceil(T/scale),n=d?up:normal
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const a=i/nx,b=j/ny,p=at(x+w*(a-.5),y+(d?T*b:0),z+(d?0:T*b))
      const q=light(...p,n)
      const oc=d?1:.511+.48*Math.sin(Math.PI*(.083+.851*b))
      const color=col.map((v,k)=>v*(.053+q[k])*oc)
      color.banks=q.banks
      const id=vert(p,n,material,a,b,color)
      if(i&&j)quad(id-nx-2,id-nx-1,id-1,id)
    }
  }
  const shade=(x,y,w,d,h=top)=>face(at(x-w*.5,y-d*.5,h+.001),[w,0,0],[0,d,0],up,15,2,ink)
  // Surface-mounted pin spots. The lamp sits up inside a black baffle
  // with a shallow turned brass reveal around the lower aperture.
  for(const s of [-1,1]){
    const x=s*w*.291,y=-.784
    const {turn}=lightingShop(api,f)
    turn(x,y,[[.109,2.759],[.108,2.747],[.091,2.743],[.086,2.732],
      [.086,2.658],[.084,2.651],[.072,2.651],[.069,2.657]],ink,20,30)
    turn(x,y,[[.087,2.659],[.087,2.649],[.079,2.647],[.072,2.648]],metal,211,30)
    for(let i=0;i<=20;i++)for(const r of [.061,0]){
      const a=i*pi*.1
      const id=vert(at(x+r*Math.sin(a),y+r*Math.cos(a),2.659),down,21,0,0,[2.314,1.765,.871])
      if(i&&!r)quad(id-3,id-2,id-1,id)
    }
  }

  block(0,-1.245,.013,w-.257,.576,.137,tint(black,.69))
  block(0,-1.245,.106,w-.197,.648,.985,dark,mat)
  field(0,-1.571,.163,w-.223,0,.856,mat,veneer)
  block(0,-1.574,.11,w-.201,.034,.057,dark,mat)
  block(0,-1.595,.149,w-.21,.011,.014,metal,211)
  for(const s of [-1,1]){
    block(s*(w*.5-.147),-1.583,.156,.097,.079,.883,tint(veneer,.814),mat)
    block(s*(w*.5-.101),-1.614,.158,.011,.011,.859,metal,211)
    block(s*(w*.5-.186),-1.617,.181,.009,.012,.81,ink)
    block(s*(w*.5-.253),-1.615,.138,.047,.107,.041,tint(brass,.671),211)
  }
  bar([-w*.5+.197,-1.661,.166],[w*.5-.197,-1.661,.166],.018,tint(brass,.669),211,10)
  const flutes=ribs||3
  for(let i=0;i<flutes;i++){
    const u=(w-.503)*((i+.5)/flutes-.5)
    block(u,-1.582,.174,ribs?.043:.082,.023,.843,bright,mat)
    sheet(u-.023,-1.594,.59,.006,.826,ink)
    sheet(u,-1.595,.59,.009,.838,tint(brass,ribs?.459:.813),211)
  }
  // Cream letters on a bronze fascia. Corner screwheads are separate
  // fasteners, outside the pair of narrow rules.
  const fascia=Math.min(1.997,w*.571)
  block(0,-1.607,.47,fascia,.031,.331,tint(ink,1.52))
  sheet(0,-1.625,.633,fascia-.016,.306,tint(metal,.662),211)
  sheet(0,-1.626,.633,fascia-.027,.291,[.029,.021,.014])
  for(const k of [-1,1]){
    sheet(0,-1.627,.633+k*.124,fascia-.068,.004,tint(paper,.717))
    for(const s of [-1,1])sheet(s*(fascia*.5-.038),-1.628,.633+k*.089,.009,.009,metal,211)
  }
  letter('RECEPTION',0,-1.629,.632,.143,[1.472,1.246,.812],fascia-.211,{font:'serif',tracking:.151})
  block(0,-1.28,1.015,w-.059,.696,.079,dark,mat)
  block(0,-1.609,1.024,w-.04,.044,.024,tint(metal,.821),211)
  block(0,-1.24,1.091,w,.812,.052,surface,214)
  field(0,-1.64,top,w-.012,1,.801,214,surface,.159)
  block(0,-1.643,1.103,w,.017,.024,brass,211)
  shade(0,-1.514,w*1.467,.797,.002)
  if(desk.returnSide){
    const a=desk.returnSide*(w*.5-.414)
    block(a,-2.085,.013,.534,.946,.114,tint(ink,.55))
    block(a,-2.086,.096,.677,.994,.86,veneer,mat)
    field(a,-2.586,.141,.628,0,.768,mat,veneer)
    block(a,-2.085,.943,.736,1.116,.061,surface,214)
    block(a,-2.647,.968,.735,.01,.015,brass,211)
    for(const s of [-1,1])block(a+s*.297,-2.59,.135,.033,.026,.813,dark,mat)
    shade(a,-2.436,1.21,.855,.002)
  }

  // Back office. Ash shelves, a drawer index, internal shadows and a
  // projecting row of numbered brass hooks. The two unclaimed keys from
  // the corridors hang within a few places of each other.
  const rack=Math.min(w-.34,keys*.267),pitch=rack/keys,bottom=.945,step=.941/tiers
  block(0,-.071,.909,rack+.096,.137,1.027,tint(wood,.247),210)
  sheet(0,-.142,1.425,rack,.97,tint(ink,.422))
  for(let i=0;i<=keys;i++){
    const x=(i-keys*.5)*pitch
    block(x,-.17,.944,.018,.101,.941,veneer,210)
    sheet(x,-.223,1.416,.008,.939,bright,210)
  }
  for(const side of [-1,1]){
    block(side*(rack*.5+.026),-.151,.923,.049,.173,.979,veneer,210)
    sheet(side*(rack*.5+.026),-.239,1.418,.007,.918,brass,211)
  }
  for(let j=0;j<=tiers;j++){
    const z=bottom+j*step
    block(0,-.172,z-.016,rack+.033,.103,.018,bright,210)
    sheet(0,-.226,z-.011,rack+.035,.005,tint(brass,.61),211)
  }
  block(0,-.144,1.882,rack+.121,.197,.036,veneer,210)
  block(0,-.146,1.918,rack+.161,.221,.013,tint(brass,.613),211)
  const forceA=Math.min(keys-2,Math.max(1,Math.floor(keys*.367))),forceB=keys-1-forceA
  const prefix=doorA.number-doorA.number%100
  desk.roomFobs=0;desk.mail=0;desk.keyCount=0
  for(let j=0;j<tiers;j++)for(let i=0;i<keys;i++){
    const x=(i+.5-keys*.5)*pitch,z=bottom+j*step+.004
    const repeat=(i===forceA&&j===tiers-1)||(i===forceB&&j===tiers-2)
    const m=desk.filled*.619+.436*clutter
    const post=clutter>0&&dice()<m*.816
    const tag=repeat||dice()<m*.487
    sheet(x,-.143,z+step*.441,pitch-.027,step-.035,tint(veneer,.241),210)
    if(post){
      const qty=1+Math.floor(clutter*dice()*3.04)
      for(let k=0;k<qty;k++){
        const w=(.512+.314*dice())*pitch,h=(.39+.38*dice())*step
        const hue=dice()<.377?[.582,.423,.197]:dice()<.25?[.344,.548,.571]:paper
        const u=x+disorder*(.5-dice())*.51*(pitch-w),y=-.152-.009*k
        const lean=disorder*(dice()-.5)*.021
        panel([u-w*.5,y,z],[w,0,0],[lean,.007,h],normal,tint(hue,.56+.42*dice()))
        sheet(u-w*.119,y-.002,z+h*.527,w*.47,.004,tint(ink,1.46))
        sheet(u-w*.188,y-.002,z+h*.379,w*.323,.003,tint(ink,1.46))
        if(dice()<.466)sheet(u+w*.32,y-.002,z+h*.799,w*.155,h*.216,tint(green,1.27))
        desk.mail++
      }
    }
    if(j&&pitch>.126)sheet(x,-.228,z-.014,.057,.011,tint(metal,.507),211)
    const serial=prefix+((i+keys*j+11)%98)+1
    const identity=repeat?doorA.number:serial===doorA.number?prefix+99:serial
    if(tag){
      const h=step*.414,top=z+step-.039,u=x+.017*(dice()-.5)*disorder
      const color=repeat?[.234,.033,.011]:dice()<.664?green:tint(wood,.84)
      bar([x,-.151,top],[x,-.243,top],.0042,brass,211,5)
      const dx=.038,lo=top-h-.033
      const edge=[[0,.006],[.76,.268],[1,.538],[.849,.801],[0,1.17],
        [-.849,.801],[-1,.538],[-.76,.268],[0,.006]]
      for(let k=0;k<edge.length;k++)for(let a=0;a<2;a++){
        const [p,q]=edge[k]
        const pos=at(u+(a?dx*p:0),a?-.242:-.246,lo+(a?q:.559)*h)
        const id=vert(pos,normal,20,q,a,f.shade(a?color:tint(color,1.49),normal,20))
        if(k&&a)quad(id-3,id-2,id-1,id)
      }
      sheet(u,-.248,lo+.562*h,.069,.035,tint(metal,.889),211)
      letter(String(identity),u,-.249,lo+.562*h,.019,ink,.059,{tracking:.05})
      bar([u,-.247,lo+h*1.04],[x,-.246,top+.001],.0031,metal,211,5)
      sheet(u+.028,-.251,lo+h*.851,.011,.073,brass,211)
      sheet(u+.037,-.252,lo+h*.65,.014,.016,brass,211)
      desk.keyCount++
      if(repeat)desk.roomFobs++
    }
  }
  for(let j=0;j<desk.cabinets;j++){
    const u=sign*(-rack*.5-.308-.481*j)
    if(Math.abs(u)+.223>.5*w)break
    block(u,-.142,1.138,.444,.284,.741,veneer,mat)
    for(let k=0;k<4;k++){
      const z=1.169+k*.17
      block(u,-.292,z,.395,.023,.152,dark,mat)
      block(u,-.31,z+.053,.129,.013,.047,brass)
      block(u,-.317,z+.061,.105,.004,.03,cream)
      letter(['LOCAL','NIGHT','CASH','POST'][k],u,-.32,z+.077,.015,ink,.083)
    }
  }
  const zones=clocks===1?[['LOCAL TIME',0]]:clocks===2?[['LONDON',0],['NEW YORK',-5]]:
    [['NEW YORK',-5],['LONDON',0],['TOKYO',9],['MOSCOW',3],['PARIS',1]]
  const second=Math.floor(dice()*60)
  // Side-by-side LED modules in extruded housings with smoked lenses.
  // Optional seconds, plus a two-dot separator between pairs.
  function digital(u,z,i,pitch){
    const t=[(hour+zones[i][1]+24)%24,minute]
    if(desk.seconds)t.push(second)
    const size=Math.min(.141,pitch*.78/(t.length*2.35))
    const y=-.099,h=2.27*size,width=size*(t.length*2.35+.23)
    block(u,-.049,z-h*.5,width,.098,h,black,40)
    block(u,y,z-h*.437,width-.026,.008,.874*h,[.012,.015,.013],32)
    const line=(x,v,w,d,on=true)=>panel([x-w*.5,-.106,v-d*.5],[w,0,0],[0,0,d],[0,-1,0],
      on?[1.98,.271,.053]:[.121,.019,.017],on?21:20)
    const mask=[119,36,93,109,46,107,123,37,127,111]
    t.forEach((value,k)=>{
      const x=u+size*2.35*(k-(t.length-1)/2)
      if(k)for(const sy of [-1,1])line(x-1.175*size,z+sy*.27*size,.116*size,.14*size)
      for(let d=0;d<2;d++){
        const bits=mask[d?value%10:Math.floor(value/10)]
        const cx=x+(d-.5)*size
        for(let l=0;l<7;l++){
          const side=l%3
          const row=side?(l>3?-.34:.34):.68-l*.68/3
          const px=cx+(side===1?-.345:side===2?.345:0)*size,pz=z+row*size
          const W=(side?.103:.636)*size,H=(side?.57:.105)*size
          if(k<2)line(px,pz,W,H,bits&(1<<l))
          else{
            for(const q of [-1,1])for(const a of [-1,1]){
              const id=vert(at(px+a*W*.5,-.106,pz+q*H*.5),normal,217,l+8*d,second+2,[1.98,.271,.053])
              if(a===1&&q===1)quad(id-3,id-2,id-1,id)
            }
          }
        }
      }
    })
  }
  // Time zones sharing a single minute. Lathe the bevels, the thin brass
  // reveal and the shadowed lip of the dial from a single cross-section.
  // Read the corridor light at each clock, preserving bank contributions.
  const enamel=[.038,.033,.026]
  const spacing=Math.min(1.02,(w-.37)/clocks)
  for(let ix=0;ix<clocks;ix++){
    const i=ix-(clocks-1)*.5
    const x=front+i*spacing,z=2.343
    const width=Math.min(.531,.846*spacing)
    block(x-front,-.018,1.959,width,.035,.086,tint(wood,.51),210)
    sheet(x-front,-.037,2.002,width-.012,.079,tint(brass,.65),211)
    sheet(x-front,-.039,2.002,width-.019,.069,ink)
    letter(zones[ix][0],x-front,-.041,2.003,.042,[1.12,1.08,.87],width-.043,{tracking:.126})
    if(desk.digit){digital(x-front,z,ix,spacing);continue}
    const scale=Math.min(desk.radius*(desk.sync?1:.76+.34*dice()),.431*spacing)/.254
    const light=api.light(x,lobbyEnd-.128,z,normal)
    const shade=(col,k=1)=>{
      const rgb=col.map((v,j)=>v*k*light[j])
      rgb.banks=light.banks
      return rgb
    }
    const dial=[.85,.81,.68-.022*i]
    const profile=[
      [.245,0],[.254,.012,enamel,40],[.254,.067,enamel,40],
      [.25,.078,[.105,.091,.073],40],[.243,.084,enamel,40],
      [.229,.084,enamel,40],[.224,.082,brass,211],
      [.22,.078,ink,40],[.22,.065,ink,40],
      [.20,.065,dial,217,.43,1],[0,.065,dial,217,1,1]
    ]
    for(let k=1;k<profile.length;k++){
      const [r,d]=profile[k-1],[R,D,col,m,a=1,b=1]=profile[k]
      const len=Math.hypot(D-d,R-r)
      for(let j=0;j<=32;j++){
        const u=Math.sin(j*pi/16),v=Math.cos(j*pi/16)
        const n=[u*(D-d)/len,(R-r)/len,v*(D-d)/len]
        const gloss=1+.13*n[2]-.086*v
        api.vert([x+scale*r*u,lobbyEnd-d,z+scale*r*v],n,m,.5+r*u,.5+r*v,shade(col,a*gloss))
        const id=api.vert([x+scale*R*u,lobbyEnd-D,z+scale*R*v],n,m,.5+R*u,.5+R*v,shade(col,b*gloss))
        if(j)api.quad(id-3,id-2,id-1,id)
      }
    }
    const stroke=(angle,r,R,w,d,col)=>{
      const u=scale*Math.sin(angle),v=scale*Math.cos(angle)
      api.face([x+r*u-w*v*.5,lobbyEnd-d,z+r*v+w*u*.5],
        [(R-r)*u,0,(R-r)*v],[w*v,0,-w*u],normal,20,1,shade(col))
    }
    for(let j=0;j<60;j++){
      const major=j%5===0,quarter=j%15===0
      stroke(j*pi/30,quarter?.145:major?.158:.19,.203,quarter?.021:major?.014:.004,.066,ink)
    }
    for(let n=0;n<4;n++){
      const a=n*pi*.5,r=.114*scale
      letter(String(n===0?12:n*3),x-front+r*Math.sin(a),-.067,z+r*Math.cos(a),.037*scale,ink,.096*scale)
    }
    stroke((hour+zones[ix][1]+minute/60)*pi/6,-.024,.119,.024,.069,ink)
    stroke((desk.sync?minute:minute+ix*7)*pi/30,-.038,.179,.016,.072,ink)
    stroke(0,-.013,.013,.026,.074,brass)
  }
  // A turnable lamp, spring-loaded call bell, guest book and push-button
  // telephone. Each has a reserved working surface, even on a narrow desk.
  const call=-t*.518
  shade(call,-1.411,.326,.286)
  const bell=lightingShop(api,f)
  bell.turn(call,-1.411,[[.089,top],[.094,top+.011],[.089,top+.016],
    [.083,top+.019],[.081,top+.025],[.056,top+.03]],ink,20,24)
  bell.turn(call,-1.411,[[.072,top+.029],[.074,top+.033],[.071,top+.036],
    [.066,top+.039],[.062,top+.061],[.053,top+.073],[.031,top+.084],
    [.009,top+.086],[.008,top+.104],[.018,top+.106],[.019,top+.109],[.016,top+.114],[0,top+.117]],metal,211,28)
  const stand=(x,y,z,width,height,first,second)=>{
    block(x,y,z,width,.103,.015,tint(wood,.63),210)
    block(x,y,z+.014,width-.024,.021,height,brass,211)
    sheet(x,y-.012,z+.013+height*.5,width-.033,height-.012,paper)
    letter(first,x,y-.014,z+.017+height*.619,height*.238,ink,width-.057,{font:'serif',tracking:.066})
    letter(second,x,y-.014,z+.015+height*.28,height*.131,green,width-.083,{tracking:.126})
  }
  stand(call,-1.027,top,.334,.152,'PLEASE RING','FOR SERVICE')
  const lampX=t*(w*.5-.323),lampY=-1.195
  const shadeTone=decor.shade===1?[.451,.181,.067]:[.028,.208,.074]
  shade(lampX,lampY,.445,.382)
  bell.turn(lampX,lampY,[[.119,top],[.124,top+.012],[.117,top+.017],[.099,top+.024],
    [.063,top+.035],[.049,top+.052],[.023,top+.062],[.016,top+.084],[.015,top+.252]],tint(metal,.779),211,28)
  bell.turn(lampX,lampY,[[.021,top+.237],[.025,top+.246],[.026,top+.257],[.012,top+.274]],brass,211,22)
  for(const s of [-1,1]){
    const x=lampX+s*.191
    bar([lampX,lampY,top+.259],[x,lampY,top+.259],.01,brass,211,9)
    bar([x,lampY,top+.249],[x,lampY,top+.366],.011,brass,211,9)
    bar([x-.017,lampY,top+.367],[x+.017,lampY,top+.367],.016,brass,211,10)
  }
  const cap=top+.333
  for(let i=0;i<=12;i++)for(let j=0;j<=4;j++){
    const a=pi*(i/12-.5),r=[.071,.082,.084,.082,.071][j]
    const x=lampX+[-.179,-.173,0,.173,.179][j]
    const p=at(x,lampY+r*Math.sin(a),cap+r*Math.cos(a))
    const n=[0,Math.sin(a),Math.cos(a)]
    const id=vert(p,n,218,j*.25,i/12,shadeTone)
    if(i&&j)quad(id-6,id-5,id-1,id)
  }
  for(const s of [-1,1]){
    bar([lampX-.18,lampY+.075*s,cap],[lampX+.18,lampY+.075*s,cap],.005,brass,211,8)
    const x=lampX+.178*s
    for(let i=0;i<=12;i++)for(const r of [0,.072]){
      const a=pi*(i/12-.5)
      const id=vert(at(x,lampY+r*Math.sin(a),cap+r*Math.cos(a)),[s,0,0],218,.12,i/12,tint(shadeTone,.68))
      if(i&&r)quad(id-3,id-2,id-1,id)
    }
  }
  face(at(lampX-.159,lampY-.064,cap-.003),[.318,0,0],[0,.128,0],down,21,2,[1.736,1.121,.557])
  bar([lampX-.103,lampY-.028,cap],[lampX-.103,lampY-.029,cap-.147],.0025,brass,211,6)
  bar([lampX-.103,lampY-.029,cap-.153],[lampX-.103,lampY-.029,cap-.14],.006,brass,211,8)
  const phoneX=-t*(w*.5-.344),phoneY=-1.294
  shade(phoneX,phoneY,.567,.443)
  hotelTelephone(api,front+phoneX,lobbyEnd+phoneY,top,.051*(dice()-.5)*disorder,decor.phone)
  // Carry the current room number from the key rack onto the waiting slip.
  shade(0,-1.308,.819,.631)
  block(0,-1.311,top,.654,.477,.015,tint(wood,.76),210)
  block(0,-1.311,top+.015,.632,.453,.005,green)
  const open=top+.021,spine=-1.305
  for(const side of [-1,1]){
    block(.141*side,spine,open,.282,.374,.013,[.161,.031,.018],212)
    block(.146*side,spine,open+.013,.256,.341,.024,tint(paper,.762))
    for(let i=0;i<=12;i++)for(let j=0;j<=4;j++){
      const u=i/12,v=j/4,x=side*(.003+.276*u),y=spine+.342*(v-.5)
      const z=open+.038+.021*Math.sin(pi*u)*Math.exp(-u)+.002*disorder*u*Math.cos(11*v)
      const rise=.139*side*(Math.sin(pi*u)-pi*Math.cos(pi*u))*Math.exp(-u)
      const n=[rise,0,1],p=at(x,y,z),l=light(...p,n)
      const id=vert(p,n,219,u,v,paper.map((c,m)=>c*l[m]))
      if(i&&j)quad(id-6,id-5,id-1,id)
    }
  }
  // Weighted pen and upright socket at the corner of the blotter.
  const pen=-t*.296,swivel=spine-.131
  bell.turn(pen,swivel,[[.023,open],[.028,open+.006],[.024,open+.015],
    [.011,open+.026],[.008,open+.052]],brass,211,14)
  bar([pen,swivel,open+.045],[pen-.066*t,swivel+.041,open+.206],.006,ink,20,7)
  bar([pen-.061*t,swivel+.039,open+.189],[pen-.067*t,swivel+.043,open+.206],.007,brass,211,7)
  const stack=t*.604
  let height=top
  const copies=Math.round(clutter*desk.copies)
  desk.books=copies
  for(let i=0;i<copies;i++){
    const x=stack+.019*disorder*(dice()-.5),y=-1.379+.028*disorder*(dice()-.5)
    const a=(dice()-.5)*(.057+.219*disorder),h=.022+.017*dice()
    hotelBook(api,front+x,lobbyEnd+y,height,a,.312,.262,h,i+decor.rug)
    height+=h
  }
  if(clutter>.34){
    block(stack,-1.038,top,.336,.192,.023,tint(green,.621),40)
    for(let j=0;j<5;j++){
      const y=-1.081+j*.029,h=.122+.061*j+.034*dice()
      block(stack,y,top+.023,.262,.011,h,tint(paper,.93-.053*j))
      if(j===0){
        sheet(stack,y-.006,top+.083,.248,.041,[.061,.132,.113])
        letter('ARRIVALS',stack,y-.007,top+.085,.022,paper,.206,{tracking:.094})
      }
    }
  }
  if(desk.returnSide){
    const u=desk.returnSide*(w*.5-.414)
    stand(u,-2.083,1.004,.469,.204,'NIGHT PORTER','AFTER 22.00')
    if(clutter>.48){
      hotelBook(api,front+u,lobbyEnd-2.382,1.004,.067*disorder,.366,.248,.017,3)
    }
  }
  if(weirdness>.24){
    const x=front+t*.147,y=lobbyEnd-1.594
    const receipt=fixture(api,x,y,disorder*.113,.071)
    receipt.block(0,0,top,.214,.067,.002,paper)
    api.letter('ROOM '+doorA.number,receipt.at(0,0,top+.003),up,.021,ink,.171,{font:'regular',up:receipt.rot([0,1,0])})
  }
}
// Hardbacks with separate boards and signatures. Keep both boards at the
// exact support heights so a short stack can acquire a different angle on
// each volume without levitating or cutting into the one underneath.
function hotelBook(api,x,y,z,a,w,d,h,kind){
  const f=fixture(api,x,y,a,.067),{block,panel,rot,at}=f
  const titles=['DISTRICT GUIDE','HOTEL DIRECTORY','THE CITY','FLIGHT TIMES','TARIFFS','TELEPHONE']
  const choices=[[.041,.103,.071],[.143,.031,.023],[.043,.071,.104],[.231,.107,.041],[.168,.112,.063],[.136,.129,.117]]
  const k=kind%titles.length,color=choices[k],ink=[.751,.636,.392]
  const cover=Math.min(.0047,h*.237)
  block(0,0,z,w,d,cover,tint(color,.73))
  block(0,0,z+cover,w-.015,d-.018,h-cover*2,[.611,.521,.401])
  block(0,0,z+h-cover,w,d,cover,color)
  block(-.5*w+.005,0,z,.011,d,h,tint(color,.74))
  panel([-.49*w,-.478*d,z+h+.0004],[.012,0,0],[0,.956*d,0],up,tint(color,.66))
  panel([-.403*w,.255*d,z+h+.0005],[.817*w,0,0],[0,.002,0],up,ink)
  panel([-.403*w,.065*d,z+h+.0005],[.817*w,0,0],[0,.003,0],up,ink)
  api.letter(titles[k],at(0,.162*d,z+h+.001),up,.022,ink,w*.783,{font:'serif',up:rot([0,1,0])})
  if(h>.024)api.letter(titles[k],at(0,-d*.5-.001,z+h*.5),rot([0,-1,0]),h*.41,color,w*.812)
}

function hotelTelephone(api,x,y,z,a,stock){
  const f=fixture(api,x,y,a,.081),{at,rot,block,bar,panel}=f
  const ext=stock?[.511,.472,.371]:[.042,.039,.034]
  const key=stock?[.266,.253,.207]:[.081,.075,.062]
  const ink=[.019,.017,.013]
  block(0,0,z,.301,.212,.021,tint(ink,.583))
  block(0,0,z+.018,.316,.231,.044,ext,40)
  block(0,.067,z+.056,.307,.107,.068,tint(ext,.724),40)
  for(const s of [-1,1]){
    block(s*.116,.061,z+.117,.056,.078,.016,ink)
    block(s*.109,.073,z+.127,.068,.071,.032,tint(ext,.816),40)
    block(s*.132,.028,z+.128,.017,.024,.021,key)
  }
  // Bakelite receiver. The pressed shells part along a hairline seam as
  // the grip curves down towards two circular microphone housings.
  const path=[
    [-.156,.136,.003,.006],[-.151,.159,.024,.026],[-.143,.163,.034,.029],
    [-.106,.168,.036,.031],[-.089,.179,.033,.024],[-.074,.183,.027,.02],
    [-.041,.187,.024,.017],[0,.186,.024,.016],[.043,.187,.024,.017],
    [.075,.183,.027,.02],[.089,.179,.033,.024],[.106,.168,.036,.031],
    [.143,.163,.034,.029],[.151,.159,.024,.026],[.156,.136,.003,.006]]
  for(let i=0;i<path.length;i++){
    const [u,h,w,d]=path[i]
    const [x0,h0]=path[Math.max(0,i-1)],[x1,h1]=path[Math.min(path.length-1,i+1)]
    const a=Math.atan2(h1-h0,x1-x0)
    for(let k=0;k<=12;k++){
      const c=Math.cos(k*pi/6),s=Math.sin(k*pi/6)
      const n=[-s*Math.sin(a),c,s*Math.cos(a)]
      const q=at(u+.003*s*Math.sin(a),.054+c*w,z+h+s*d)
      const colour=f.shade(tint(ext,k===6?.731:1),n,40)
      const id=api.vert(q,rot(n),40,i/(path.length-1),k/12,colour)
      if(i&&k)api.quad(id-14,id-13,id-1,id)
    }
  }
  const front=rot([0,-1,0])
  for(const s of [-1,1]){
    bar([s*.121,.054,z+.128],[s*.121,.054,z+.147],.034,tint(ext,.749),40,12)
    bar([s*.121,.054,z+.126],[s*.121,.054,z+.133],.035,tint(key,.608),40,12)
  }
  // The number strip sits below the cradle, between the hook switches.
  panel([-.063,.005,z+.098],[.126,0,0],[0,.031,.023],[0,-.596,.803],tint(ink,1.359))
  panel([-.058,.004,z+.099],[.116,0,0],[0,.026,.021],[0,-.596,.803],cream)
  for(let i=0;i<3;i++)panel([-.043+i*.026,.013,z+.108],[.019,0,0],[0,.004,.003],front,ink)
  panel([-.152,-.112,z+.061],[.304,0,0],[0,.132,.047],[0,-.335,.943],ext,40)
  for(const s of [-1,1]){
    block(s*.153,-.047,z+.057,.01,.131,.037,tint(ext,.766),40)
    block(s*.149,-.021,z+.09,.018,.064,.009,key,40)
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const u=.042*(i-1),v=-.096+.029*j,h=z+.064+.0103*j
    block(u,v,h,.034,.022,.013,key)
    panel([u-.004,v-.003,h+.0135],[.008,0,0],[0,.006,0],up,cream)
  }
  panel([.096,-.095,z+.069],[.041,0,0],[0,.081,.029],[0,-.326,.945],tint(cream,.707))
  for(let i=0;i<3;i++)panel([.101,-.081+.018*i,z+.075+.0064*i],[.032,0,0],[0,.003,0],up,ink)
  const pt=t=>[-.147-.093*Math.sin(pi*t)+.006*Math.sin(16*pi*t),
    .049+.031*t+.006*Math.cos(t*16*pi),z+.168-.119*t-.043*Math.sin(t*pi)+.005*Math.sin(16*pi*t)]
  for(let j=0;j<40;j++)bar(pt(j/40),pt((j+1)/40),.0035,key,20,5)
  bar([-.13,.054,z+.168],pt(0),.005,key,20,6)
  bar([-.154,.081,z+.05],pt(1),.0055,key,20,6)
}

// The same side tables turn up in every wing. Three hard-wearing veneers
// and two marble-print tops share one edge profile. Everything on the
// table belongs to a reserved patch of the work surface.
function occasionalTable(api,p,room,index){
  const f=fixture(api,p.x,p.y,p.a,.072),{at,rot,bar,block,panel,shadow}=f
  const {decor,doorA}=room.custom,{clutter,disorder,cleanliness}=room.profile
  const dice=sampler(decor.seed^Math.imul(index+3,0x6a017))
  const {turn}=lightingShop(api,f)
  const walnut=decor.joinery,top=.451
  const green=decor.rug%2===0
  const stone=green?[.123,.191,.159]:[.228,.161,.119]
  shadow(2.12,1.121)
  block(0,0,.006,1.03,.348,.066,black)
  block(0,0,.068,1.174,.428,.059,tint(walnut,.7),210)
  block(0,.201,.13,.981,.037,.237,tint(walnut,.339),210)
  for(const s of [-1,1]){
    block(s*.529,0,.117,.127,.421,.261,tint(walnut,.854),210)
    block(s*.534,-.217,.129,.054,.021,.229,tint(walnut,1.381),210)
    block(s*.536,-.231,.151,.009,.006,.178,brass,211)
  }
  block(0,0,.347,1.44,.631,.078,walnut,210)
  block(0,0,.415,1.467,.646,.017,tint(brass,.698),211)
  block(0,0,.432,1.442,.62,.019,stone,214)
  let support=top
  const n=Math.round(clutter*(p.stack+2)),side=p.side
  const u=side*.382
  const patch=(x,y,w,d)=>panel([x-w*.5,y-d*.5,top+.001],[w,0,0],[0,d,0],up,black,15)
  if(n)patch(u,0,.584,.473)
  for(let i=0;i<n;i++){
    const [x,y]=at(u+.043*(dice()-.5)*disorder,.051*(dice()-.5)*disorder)
    const a=p.a+(.052+.314*disorder)*(dice()-.5),h=.012+.023*dice()
    hotelBook(api,x,y,support,a,.339-i*.006,.261-i*.004,h,index+i+1)
    support+=h
  }
  if(clutter>.37){
    for(let i=0;i<Math.floor(4*clutter);i++){
      const [x,y]=at(.044*disorder*(dice()-.5),-.02+.045*disorder*(dice()-.5))
      hotelBook(api,x,y,.127+i*.021,p.a+.081*(dice()-.5),.379,.256,.021,3+i)
    }
  }
  if(clutter>.209){
    const x=-side*.356,y=.047,k=dice()>.51?-1:1
    const china=[.741,.706,.593],coffee=[.057,.022,.009]
    patch(x,y,.312,.329)
    // Double-walled cup, tea-stained rim, loop handle and a used saucer.
    turn(x,y,[[.036,top],[.054,top+.006],[.092,top+.017],[.095,top+.021],
      [.091,top+.024],[.052,top+.013],[0,top+.013]],china,20,28)
    turn(x,y,[[.032,top+.013],[.037,top+.021],[.043,top+.064],
      [.045,top+.089],[.043,top+.091],[.041,top+.089],[.04,top+.069]],china,20,30)
    turn(x,y,[[.041,top+.068],[0,top+.068]],coffee,32,28)
    turn(x,y,[[.044,top+.078],[.045,top+.081]],tint(brass,.671),211,26)
    const ring=i=>[x+k*(.04+.026*Math.sin(i*pi/7)),y,top+.054+.022*Math.cos(i*pi/7)]
    for(let i=0;i<7;i++)bar(ring(i),ring(i+1),.005,china,20,6)
    bar([x-.087,y-.075,top+.026],[x+.064,y-.053,top+.026],.0035,[.561,.592,.551],40)
    block(x+.068,y-.05,top+.023,.026,.014,.006,[.517,.512,.47],40)
    block(x-.073,y+.157,top,.127,.079,.003,china)
    if(cleanliness<.66){
      const vx=x+.204*side,vy=y+.094
      turn(vx,vy,[[.031,top+.0007],[.036,top+.0007]],tint(stone,.439),20,22,1.633*pi)
    }
  }
  if(clutter>.46&&index===0){
    // Worn room key on a lacquered wooden fob, matching both corridor doors.
    patch(.016,-.105,.28,.16)
    block(.014,-.102,top,.114,.057,.011,[.219,.036,.018],210)
    block(.026,-.102,top+.011,.074,.042,.002,tint(brass,.677),211)
    api.letter(String(doorA.number),at(.026,-.102,top+.014),up,.021,black,.063,{up:rot([0,1,0])})
    block(-.101,-.112,top,.098,.014,.005,brass,211)
    block(-.059,-.111,top,.037,.029,.006,brass,211)
    for(let i=0;i<3;i++)block(-.144+.011*i,-.102,top,.008,.021-i*.004,.004,brass,211)
  }
}

function lampFlex(api,p,room){
  const {c,win}=room.custom
  const side=Math.sign(p.x-c),wall=c+side*win
  const f=fixture(api,wall,p.y+.181,side*pi*.5,.047)
  const {at,block,panel,bar}=f
  const cable=[.026,.018,.012],bakelite=[.125,.079,.039]
  block(0,-.013,.184,.146,.024,.094,tint(wood,.79),210)
  block(0,-.028,.187,.134,.009,.082,tint(brass,.459),211)
  for(const s of [-1,1]){
    block(s*.032,-.039,.212,.041,.016,.045,bakelite)
    panel([s*.061-.002,-.033,.224],[.004,0,0],[0,0,.004],[0,-1,0],black)
  }
  block(-.032,-.065,.204,.044,.061,.061,cable)
  const path=[
    [-.032,-.077,.211],[-.038,-.092,.078],[-.053,-.129,.017],[-.058,-.184,.006],
    [-.054,-.288,.005],[.069,-.46,.005],[side*.203,-Math.abs(p.x-wall)+.196,.005],[side*.185,-Math.abs(p.x-wall)+.133,.008]]
  for(let j=1;j<path.length;j++)bar(path[j-1],path[j],.0044,cable,20,6)
}

function overnightCase(api,room){
  const {custom:c,profile}=room,{seats,lamps,sign}=c
  if(c.name!=='lounge'||profile.density<.13||profile.clutter<.297)return
  const left=seats[0],lamp=lamps[0],y=left.y+(left.y<lamp.y?-1:1)*1.548
  if(y<11.819||y>16.796||seats.slice(1).some(p=>Math.abs(p.x-left.x)<1.9&&Math.abs(p.y-y)<1.325))return
  const x=c.c-sign*3.43,a=left.a+.137*profile.disorder
  const f=fixture(api,x,y,a,.11),{at,rot,bar,block,shadow}=f
  const leather=[.193,.067,.024],edge=tint(leather,.417),metal=tint(brass,.76)
  shadow(1.134,.566)
  block(0,0,.03,.644,.226,.459,leather,212)
  for(const k of [-1,1]){
    for(const s of [-1,1])block(s*.251,k*.076,.001,.031,.042,.033,black)
    block(k*.208,0,.033,.046,.236,.461,edge,210)
    block(k*.209,-.122,.346,.057,.013,.067,metal,211)
    block(k*.209,-.13,.356,.036,.006,.047,edge,210)
    block(k*.267,0,.482,.065,.044,.019,metal,211)
    bar([k*.079,0,.485],[k*.079,.007,.555],.012,metal,211)
    for(const h of [.043,.432])block(k*.309,-.002,h,.034,.234,.047,edge,210)
  }
  bar([-.091,.007,.555],[.091,.007,.555],.017,edge,212,10)
  block(0,-.079,.485,.627,.005,.005,black)
  block(0,-.115,.367,.114,.008,.082,tint(cream,.83))
  api.letter('TRANSIT',at(0,-.12,.409),rot([0,-1,0]),.016,black,.106,{tracking:.124})
  c.decor.caseAt=[x,y]
}

// Fit a directory to the wall above each opening. The guest number range
// belongs to this floor, including the three- and four-digit wings.
function wayfinding(api,room){
  const c=room.custom,{lobbyStart,lobbyEnd,doorA,doorB,suite,inlet:entry}=c
  const exit=c.departure?c.outlet:room.exit
  const {profile}=room
  const base=doorA.number-doorA.number%100
  const ink=[.012,.024,.021],ivory=[.873,.806,.644]
  for(const [x,y,name,w] of [[entry,lobbyStart-.281,'RECEPTION',.967],
      [exit,lobbyEnd-.001,'ROOMS  '+(base+1)+' - '+(base+48),1.187]]){
    const f=fixture(api,x,y,0,.056),{block,at,bar}=f
    block(0,-.018,2.351,w,.036,.184,tint(wood,.613),210)
    block(0,-.039,2.357,w-.012,.009,.169,tint(brass,.631),211)
    block(0,-.046,2.362,w-.026,.006,.159,ink,40)
    for(const s of [-1,1])bar([s*(w*.5-.036),-.048,2.441],[s*(w*.5-.036),-.052,2.441],.005,brass,211,6)
    api.letter(name,at(0,-.051,2.442),[0,-1,0],.078,ivory,w-.139,{tracking:.123})
  }
  for(const p of suite){
    if(p===doorA||p===doorB||p.fit)continue
    const dice=sampler(c.decor.seed^Math.imul(p.number,2017))
    if(dice()>.069+.489*profile.clutter)continue
    // A folded card hangs over the spindle with both ends of the loop
    // tucked under the handle. The scripted door is never obstructed.
    const f=fixture(api,p.x,p.y,p.a,.072),{at,panel,rot,bar}=f
    const u=.326,d=-.248,normal=[0,-1,0],red=[.209,.027,.014]
    panel([u-.055,d,.762],[.11,0,0],[0,.008,.179],normal,red)
    for(const k of [-1,1])bar([u+k*.034,d+.008,.941],[u+k*.013,-.225,1.016],.005,cream,20,6)
    bar([u-.013,-.225,1.016],[u+.013,-.225,1.016],.005,cream,20,6)
    for(const [name,z] of [['DO NOT',.873],['DISTURB',.843]]){
      api.letter(name,at(u,d+.002,z),rot(normal),.015,ivory,.097,{tracking:.055})
    }
  }

  // Reserve room on either side of every architrave AND the wall lamps.
  // Choose only one print in a passage. The glass sits over a deep mount.
  for(const [axis,a,b] of [[entry,c.start+.19,lobbyStart-.39],[exit,lobbyEnd+.35,c.end-.34]]){
    const spans=[]
    for(const s of [-1,1]){
      const openings=suite.filter(p=>Math.sign(p.a)===s&&p.y>a&&p.y<b)
        .map(p=>[p.y+(s<0?-1.167:-.671),p.y+(s>0?1.167:.671)])
        .sort((q,r)=>q[0]-r[0])
      let left=a
      for(const [x,y] of [...openings,[b,b]]){
        if(x-left>1.174)spans.push({s,y:(x+left)*.5,w:x-left})
        left=Math.max(left,y)
      }
    }
    const p=spans.sort((i,j)=>j.w-i.w)[0]
    if(!p||profile.ornament<.067)continue
    const f=fixture(api,axis+c.half*p.s,p.y,pi*.5*p.s,.021),{at,rot,block,panel}=f
    const n=[0,-1,0]
    const w=Math.min(1.069,p.w-.236),h=w*.663,z=1.558
    block(0,-.026,z-h*.5,w,.052,h,tint(c.decor.joinery,.587),210)
    block(0,-.055,z-h*.5+.023,w-.046,.014,h-.046,tint(brass,.711),211)
    panel([-.5*w+.032,-.066,z-.5*h+.032],[w-.064,0,0],[0,0,h-.064],n,ivory)
    const normal=rot(n),style=(c.decor.paper+(axis===entry?0:1))%4
    for(const j of [0,1])for(const i of [0,1]){
      const q=at((i-.5)*(w-.196),-.067,z+(j-.5)*(h-.177)+.014)
      const id=api.vert(q,normal,219,i,j+2+style*2,f.shade(ivory,n,20))
      if(i&&j)api.quad(id-3,id-2,id-1,id)
    }
    api.letter('ESTUARY  '+(axis===entry?'I':'II'),at(0,-.068,z-.5*h+.071),normal,.016,black,.279,{font:'serif',tracking:.183})
  }
}

export function buildHotel(room,api){
  const c=room.custom
  hotelShell(room,api)
  for(const p of c.suite)door(api,p)
  airside(room,api)
  for(const p of c.windows)runway(api,p,room.profile)
  for(const p of c.seats)couch(api,p.x,p.y,p.a,p.palette,room.profile)
  for(const p of c.lamps){
    tableLamp(api,p)
    lampFlex(api,p,room)
  }
  for(const [i,p] of c.tables.entries())occasionalTable(api,p,room,i)
  wayfinding(api,room)
  overnightCase(api,room)
  reception(api,room)
  if(c.name!=='lounge')installHotel(room,api,fixture)
}

// The ceiling grid and the fixtures use the same world origins. At each
// threshold the Axminster changes direction and is held down by a brass bar.
function hotelShell(room,api){
  const {vert,quad,face,light}=api,{entry,exit,depth,walls,profile}=room
  const {half,lobbyStart:a,lobbyEnd:b,areas,inlet,outlet,decor}=room.custom
  const down=[0,0,-1],H=2.76
  // Material 216 stores distance from the runner's centre and a signed
  // carpet stock number. Woven borders stop at both jambs on every seed.
  for(const [x,y,Y,w,lounge] of areas){
    const step=lounge?.092:.081
    const cols=Math.ceil(2*w/step),rows=Math.ceil((Y-y)/step)
    const stock=(1+decor.rug+4*decor.weave)*(lounge?1:-1)
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const across=2*i/cols-1,p=[x+w*across,y+(Y-y)*j/rows,0]
      const id=vert(p,up,216,across,stock,light(...p,up,true))
      if(i&&j)quad(id-cols-2,id-cols-1,id-1,id)
    }
    face([x-w,y,H],[2*w,0,0],[0,Y-y,0],down,2,.246)
    for(let i=Math.ceil((x-w)/1.2);i*1.2<x+w;i++)
      face([i*1.2-.012,y,H-.008],[.024,0,0],[0,Y-y,0],down,39,.379)
    for(let i=Math.ceil(y/.6);i*.6<Y;i++)
      face([x-w,i*.6-.012,H-.0085],[2*w,0,0],[0,.024,0],down,39,.379)
  }
  for(const [x,y] of [[inlet,a],[room.custom.departure?outlet:exit,b],[exit,depth-.218]]){
    const w=y===depth-.218?1.12:half
    for(const [u,z,d] of [[-.016,.002,.006],[-.01,.003,.021],[.011,.002,.006]]){
      const reflect=light(x,y,.031,up,true)
      face([x-w,y+u,z],[2*w,0,0],[0,d,0],up,211,.62,
        brass.map((v,i)=>v*reflect[i]*(z===.003?.81:.37)))
    }
  }

  // A near wall receives dense samples for the cone from a sconce. Use
  // low detail for the blind sides and cap each reveal against the glass.
  const inside=(x,y)=>{
    if(y<0||y>depth)return false
    return areas.some(([u,v,V,w,lounge])=>v<=y&&y<=V&&Math.abs(x-u)<w+(lounge?.01:.006))
  }
  const plinth=[[.026,0],[.026,.018],[.022,.025],[.022,.098],[.024,.103],[.024,.11],[.019,.117],[.006,.122]]
  const rail=[[0,.744],[.013,.751],[.018,.766],[.018,.778],[.028,.783],[.029,.807],[.025,.818],[.012,.824],[.005,.838]]
  const cap=profile.ornament>.48?[[0,2.658],[.013,2.665],[.022,2.682],[.027,2.705],[.055,2.73],[.071,2.737],[.075,2.76]]:
    [[0,2.713],[.026,2.721],[.033,2.736],[.044,2.76]]
  function band(at,n,width,section,tone,brassStripe=-1){
    const count=Math.ceil(width/.931)
    const N=section.length
    for(let i=0;i<=count;i++){
      const u=i/count
      const l=light(...at(u,.04,section[0][1]+.036),n)
      for(let j=0;j<N;j++){
        const [q,z]=section[j],[p,h]=section[Math.max(j-1,0)],[r,g]=section[Math.min(j+1,N-1)]
        const dz=g-h,dy=r-p,len=Math.hypot(dz,dy)
        const m=[n[0]*dz/len,n[1]*dz/len,-dy/len]
        const rgb=tone.map((v,k)=>v*(.948+.283*m[2])*(.046+l[k]))
        rgb.banks=l.banks
        const id=vert(at(u,q,z),m,210,u,j/(N-1),rgb)
        if(i&&j)quad(id-N-1,id-N,id-1,id)
      }
    }
    if(brassStripe>=0){
      const [q,z]=section[brassStripe],u=at(0,q+.0008,z),p=at(1,q+.0008,z)
      const l=light(...at(.5,q+.02,z),n)
      face(u,[p[0]-u[0],p[1]-u[1],0],[0,0,.005],n,211,8,brass.map((v,i)=>v*l[i]*.72))
    }
  }

  const timber=decor.joinery
  function wallRun(x,y,w,axis,side,z,Z){
    const n=axis?[side,0,0]:[0,side,0]
    const at=(u,q,h)=>[x+(axis?q*side:w*u),y+(axis?w*u:q*side),h]
    const eye=at(.5,.041,1.53)
    const occupied=inside(eye[0],eye[1])
    const step=occupied?(axis&&Z-z>2?.146:.196):.86
    const cols=Math.ceil(w/step),rows=Math.ceil((Z-z)/step)
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const p=at(i/cols,0,z+(Z-z)*j/rows)
      const id=vert(p,n,25,decor.paper,decor.panels,light(...p,n))
      if(i&&j)quad(id-cols-2,id-cols-1,id-1,id)
    }
    if(!occupied)return
    if(z===0&&Z>=.122)band(at,n,w,plinth,tint(timber,.497),4)
    if(z===0&&Z>=.844)band(at,n,w,rail,timber,4)
    if(z>.01&&z<.74&&Z>1.3)band(at,n,w,rail,timber,4)
    if(Z===H&&z<2.66)band(at,n,w,cap,tint(timber,.583))
  }
  for(const {x,y,z,X,Y,Z} of walls){
    if(X-x<.001||Y-y<.001)continue
    for(const s of [-1,1]){
      wallRun(s>0?X:x,y,Y-y,1,s,z,Z)
      wallRun(x,s>0?Y:y,X-x,0,s,z,Z)
    }
    if(z>.001)face([x,y,z],[X-x,0,0],[0,Y-y,0],down,25,.281)
    if(Z<H-.001)face([x,y,Z],[X-x,0,0],[0,Y-y,0],up,25,.256)
  }
  // The stained return hides the end of the ceiling moulding and the
  // finish change to the terminal. Match a lower inherited lintel.
  const inherited=walls.find(w=>w.y>=depth-.221&&w.z>2.11)
  const clear=Math.min(2.283,inherited?.z??2.283)
  const portal=fixture(api,exit,depth-.224,0,.042)
  for(const s of [-1,1]){
    portal.block(s*1.14,.087,.001,.114,.231,clear+.091,timber,210)
    portal.block(s*1.139,-.043,.001,.132,.029,clear+.091,tint(timber,1.34),210)
    portal.block(s*1.089,-.061,.014,.017,.019,clear-.017,tint(brass,.576),211)
    portal.block(s*1.139,-.057,clear+.092,.132,.017,H-clear-.094,timber,210)
  }
  portal.block(0,.086,clear,2.389,.232,.093,timber,210)
  portal.block(0,-.045,clear+.009,2.404,.031,.067,tint(timber,1.31),210)
  portal.block(0,-.064,clear+.013,2.396,.009,.009,tint(brass,.52),211)
  wallRun(exit-1.11,depth-.243,2.22,0,-1,clear+.092,H)

  // Close the backs of the corridor wall linings when the previous hall
  // left a wider opening. The actual shared passage stays fully clear.
  if(!room.custom.arrival)for(const side of [-1,1]){
    const x=side<0?-room.width:entry+half,w=room.width-half-side*entry
    if(w>.001)wallRun(x,.023,w,0,-1,0,H)
  }
}

export const hotelFS=`
  ${nightStaffFS}
  if(kind==25){
    // Vinyl wallcovering in 53 cm drops over a veneered panelled dado.
    // Paper type and joinery are sampled once for each hotel, including
    // the lobby piers, returns and faces passing behind the guest doors.
    vec2 p=plane;
    vec3 sheet=tex(wallpaper,p*vec2(.427,-.394));
    vec3 stock=tex(plaster,p*.529);
    float wet=1.-.361*soil;
    if(P.z<.799){
      vec2 panelUV=vec2(p.x,.476-p.y)*vec2(1.832,1.874);
      vec2 edgeDist=.5-abs(fract(panelUV+vec2(.0,.5))-.5);
      edgeDist.y=.5-abs((P.z-.429)*1.594);
      float joint=1.-smoothstep(.0,.011,edgeDist.x);
      float bevel=edge(edgeDist);
      float shape=line(bevel-.061,.011)*.179-line(bevel-.044,.009)*.507;
      vec3 grain=tex(patina,vec2(p.x*2.7,p.y*.217));
      vec3 wood=uv.y<.5?vec3(.147,.064,.034):uv.y<1.5?vec3(.202,.112,.059):vec3(.059,.076,.067);
      c=wood*(.651+.421*dirt.r+.421*grain.g-.51*joint+shape*upkeep.w);
      c*=.761+.239*smoothstep(.112,.182,P.z);
      c*=.699+.301*(1.-smoothstep(.66,.743,P.z));
      c*=1.-.264*soil*muck-.104*upkeep.y;
      highlight(reflect(-v,n),.107+.147*grain.r,.123*wet);
    }else if(abs(n.z)>.72){
      c=vec3(.533,.491,.428)*(.689+.278*stock.g+.217*sheet.r);
    }else{
      // Dense ochre or sage flock, a pinstriped pearl paper, or the
      // older hotel stock. The woven stripe has a dotted double selvedge.
      float sage=step(2.5,uv.x),warm=step(1.5,uv.x)-sage;
      vec3 channel=vec3(1.-sage,sage,0.);
      vec2 rollSize=vec2(.53,.66+.02*sage);
      vec3 ground=sage>.5?vec3(.633,.682,.571):warm>.5?vec3(.907,.736,.567):vec3(.936,.86,.784);
      vec3 dye=sage>.5?vec3(.294,.39,.237):warm>.5?vec3(.427,.221,.112):vec3(.614,.539,.413);
      vec3 tip=dye*vec3(.92,.836,.78);
      float depth=uv.x<.5?0.:uv.x<1.5?.26:.86;
      ${rollFS}
      float weave=abs(fract(block.x*4.)-.5);
      float ribbon=1.-smoothstep(.292,.417,weave);
      float gold=line(weave-.368,.021)+.77*line(weave-.327,.008);
      float notch=line(weave-.367,.014)*line(fract(block.y*55.)-.5,.223);
      float close=1.-smoothstep(.12,.49,4.*fwidth(block.x));
      float fine=1.-smoothstep(.12,.49,55.*fwidth(block.y));
      float thread=(.067*ribbon-.275*gold+.137*notch*fine)*close;
      float stripe=uv.x<.5?0.:uv.x<1.5?1.12:warm>.5?.54:.19;
      float printPass=.887+.17*stock.r+.081*stock.g-.111*finish.r;
      c=uv.x<.5?sheet*vec3(.963,.919,.863)*(1.-.19*slit+.07*lip):covering*(.763+.228*sheet.r+stripe*thread);
      c*=printPass*vec3(1.,1.-.047*upkeep.y,1.-.133*upkeep.y);
      float damage=smoothstep(.563,.916,.53*stock.b+.471*finish.b+.293*dirt.r);
      c*=1.-soil*(.45*muck+.291*damage+.125*dirt.r)-.051*upkeep.z*stock.b;
      c*=.713+.29*smoothstep(.782,.946,P.z);
      c*=1.-.231*smoothstep(2.576,2.733,P.z);
      highlight(reflect(-v,raised),rough,shine+.045*gold*stripe*close);
    }
  }else if(kind==210){
    // Clear nitrocellulose lacquer over close-grained walnut. Door stiles,
    // fields and rails retain one continuous local coordinate system.
    vec2 st=plane;
    vec2 grain=st*vec2(1.54,.161);
    grain.x+=.025*sin(st.y*2.67+st.x*4.32)+.054*finish.b;
    vec3 figure=tex(patina,grain);
    vec3 fibre=tex(wear,grain*vec2(2.63,.69));
    float stripe=sin(grain.x*128.+3.11*figure.g+1.79*fibre.b);
    float ripple=sin(grain.x*377.+stripe*1.17+2.42*figure.r);
    float close=1.-smoothstep(.009,.051,fwidth(grain.x));
    float chafe=upkeep.z*(.181+.52*lower)*smoothstep(.316,.813,finish.r+.319*fibre.b);
    float dry=clamp(.17+.37*upkeep.y+.43*chafe+.132*dirt.r,0.,1.);
    c=vec3(.763+.269*figure.g+.231*fibre.b+.134*finish.g-.083*figure.r);
    c*=1.+close*(.069*stripe+.047*ripple)-.124*upkeep.y-.163*soil*dirt.r;
    c+=vec3(.693,.696,.543)*chafe;
    vec3 r=reflect(-v,normalize(n+.018*(fibre.gbr-.5)+.011*(figure.rbg-.5)));
    float broad=.6+.291*smoothstep(.041,.398,r.z);
    highlight(r,.091+.174*dry,.179-.123*dry);
    spec+=vec3(.0112,.0081,.0061)*(.5+pow(1.-facing,2.)*1.67)*broad*smoothstep(.034,.083,L.g);
    if(uv.y>=1.99){
      vec2 door=uv-vec2(.5,2.);
      vec2 plate=abs(door-vec2(0.,1.756))-vec2(.147,.0645);
      vec2 lock=abs(door-vec2(.393,1.011))-vec2(.057,.142);
      float escutcheon=exp(-max(0.,max(lock.x,lock.y))*46.);
      float numerals=exp(-max(0.,max(plate.x,plate.y))*86.);
      float lens=exp(-max(.0,length(door-vec2(0.,1.469))-.021)*108.);
      float shine=exp(-23.*length(door-vec2(.298,.983)));
      c*=1.-.299*numerals-.348*escutcheon-.332*lens+.442*shine*upkeep.z;
      spec*=1.-.57*escutcheon;
      lobeGain*=1.-.57*escutcheon;
    }
  }else if(kind==211){
    // Brass is a conductor. At eye level the opposite wall is darker than
    // the ceiling, with a much redder and softer reflection of the carpet.
    vec3 buff=tex(wear,plane*vec2(.627,7.13));
    vec3 r=reflect(-v,normalize(n+.026*(buff.gbr-.5)+.017*(finish.brg-.5)));
    float low=1.-smoothstep(-.478,-.047,r.z);
    float high=smoothstep(.141,.372,r.z);
    float band=1.-smoothstep(.026,.096,abs(r.z-.137));
    float post=smoothstep(.921,1.,abs(r.x*.284+r.y*.959));
    float polish=1.-.238*upkeep.y-.194*upkeep.z-.298*soil;
    float oxide=upkeep.y*smoothstep(.467,.921,.439*finish.b+.719*buff.g);
    float ridge=exp(-26.*abs(r.z-.448));
    float warm=1.-smoothstep(.017,.251,abs(r.z+.31));
    float gate=.311+.689*smoothstep(.008,.139,L.r);
    c=mix(vec3(.663,.603,.433),vec3(.51,.217,.132),low);
    c+=vec3(.78,.801,.692)*high;
    c*=.814+.193*finish.g+.267*buff.b-.29*band-.142*post;
    c*=1.-.392*oxide-.185*soil*muck;
    c+=vec3(.051,.29,.26)*oxide*soil;
    vec3 gleam=vec3(1.,.742,.34);
    lobeTint=gleam;
    highlight(r,.041+.072*buff.r+.105*(1.-polish),.591+.559*polish);
    spec+=gate*gleam*(.207*ridge+.029*warm+.168*pow(1.-facing,2.4)+.061*high)*(.329+.667*polish);
    float strip=exp(-46.*abs(abs(r.x*.834+r.y*.553)-.694));
    float lobe=exp(-18.*abs(r.z-.857));
    spec+=vec3(.021,.012,.007)*gate;
    spec+=vec3(.179,.149,.106)*gate*(strip+.82*lobe)*polish;
  }
  if(kind==216){
    // Inlaid broadloom. The bunch of short wool fibres is brushed in
    // overlapping passes. Heel wear clears the nap on the traffic line,
    // independently of the dirt that collects close to the skirting.
    bool lounge=uv.y>0.;
    float style=floor(abs(uv.y)+.5)-1.;
    int scheme=int(mod(style,4.));
    float weave=floor(style*.25);
    float w=lounge?4.97:1.215;
    vec2 h=vec2(uv.x*w,local.y);
    vec3 pile=tex(carpet,h*.53);
    vec3 brushed=tex(carpet,h*vec2(1.23,.113));
    vec3 lint=tex(patina,h*.726);
    float path=exp(-sqr(1.533*h.x+.31*(finish.g-.5)));
    float edgeDist=(1.-abs(uv.x))*w;
    vec3 base=scheme==0?vec3(.144,.027,.039):scheme==1?vec3(.023,.081,.079):
      scheme==2?vec3(.026,.039,.096):vec3(.127,.055,.033);
    vec3 thread=scheme==0?vec3(.494,.284,.119):scheme==1?vec3(.342,.317,.179):
      scheme==2?vec3(.447,.359,.21):vec3(.398,.274,.151);
    vec2 run=weave<.5?vec2(h.x+h.y,h.x-h.y)*1.732:h*vec2(3.55,2.49);
    if(weave>.5)run.y+=.5*mod(floor(run.x),2.);
    vec2 tile=fract(run)-.5;
    float boxDist=max(abs(tile.x),abs(tile.y));
    float ring=length(tile);
    float inner=abs(abs(tile.x)-abs(tile.y));
    float outer=max(.0,abs(tile.x)+abs(tile.y)-.35);
    float braid=.647*line(boxDist-.325,.015)+.327*line(boxDist-.409,.012);
    float ornament=.59*line(ring-.105,.019)+.37*line(inner,.019)*(1.-smoothstep(.164,.262,ring));
    float loop=.47*line(ring-.291,.019)+.47*line(outer-.043,.022);
    float pattern=weave<.5?braid+ornament:weave<1.5?loop+ornament:.39*braid+loop;
    float aa=1.-smoothstep(.046,.43,max(fwidth(h.x),fwidth(h.y))*2.41);
    pattern=mix(.119,pattern,aa)*(.614+.319*upkeep.w);
    float rug=1.-smoothstep(.112,.117,abs(edgeDist-.218));
    float stripe=line(edgeDist-.097,.008)+line(edgeDist-.346,.009);
    float ticks=abs(fract(h.y/.135)-.5);
    float chain=line(abs(edgeDist-.216)*8.57+ticks-.535,.068);
    float leaf=.34*chain+.388*line(abs(edgeDist-.216)-.079,.006);
    pattern=mix(pattern,leaf+.053,rug)+.571*stripe;
    float pass=abs(fract(h.x*1.619+.147*sin(.719*h.y)+.154*brushed.b)-.5);
    float lineWear=(1.-smoothstep(.097,.216,pass))*(.428+.714*brushed.b);
    float pale=upkeep.z*(.169+.519*path+.309*finish.b+.159*lineWear);
    float coverage=.521+.987*pile.g+.421*(brushed.b-.5)+.201*(lint.b-.5)+.122*lineWear;
    float dirtStrip=soil*(.34*muck+.331*dirt.r+.41*exp(-max(.0,edgeDist)*9.));
    c=mix(base,thread,pattern*(.893-.492*pale))*coverage;
    c=mix(c,vec3(.171,.104,.079),.369*pale);
    c*=1.-.17*rug-.138*upkeep.y-.412*exp(-max(.0,edgeDist)*16.)-dirtStrip;
    c=max(c,vec3(.003));
    float nap=pow(1.-facing,3.)*(.367+.839*brushed.b);
    if(lounge)c*=1.-.516*exp(-abs(edgeDist-.281)*6.3);
    spec=.097*base*nap*(1.-.61*soil);
    irradiance+=gap*vec3(8.7,5.96,2.13);
    spec+=gap*vec3(.38,.194,.058)*pile.g;
  }
  if(kind==212){
    // Woven velvet. Broad nap variation on each cushion, with an angled
    // jacquard on better grades and a thin satin glint over the rolled arms.
    vec2 h=plane.xy+.327*vec2(P.z,P.x);
    vec3 warp=tex(carpet,h*vec2(1.047,2.13));
    vec3 nap=tex(patina,h*vec2(.884,.521));
    vec2 cloth=vec2(h.x+.5*h.y,h.x-.5*h.y)*13.41;
    vec2 diamond=abs(fract(cloth)-.5);
    float repeat=1.-smoothstep(.163,.472,fwidth(cloth.x)+fwidth(cloth.y));
    float pattern=line(max(diamond.x,diamond.y)-.359,.063)*repeat;
    float soilPatch=smoothstep(.561,.806,nap.g+.37*warp.r)*soil;
    float rubbed=upkeep.z*smoothstep(.453,.812,nap.b+.29*finish.r);
    float sheenAngle=pow(1.-facing,2.05);
    float weave=.666+.393*warp.g+.282*nap.b+.097*finish.g+.141*pattern*upkeep.w;
    c=vec3(weave)*(1.-.324*soilPatch-.153*muck+.233*rubbed);
    c*=vec3(1.,1.-.038*upkeep.y,1.-.118*upkeep.y);
    c*=.77+.34*smoothstep(.11,.64,P.z)+.317*sheenAngle;
    spec=vec3(.023,.018,.011)*sheenAngle*clamp(7.11*L.g,0.,1.);
    highlight(reflect(-v,normalize(n+.063*(warp.gbr-.5))),.219,.061);
  }else if(kind==213){
    // Heavy drapes are lined. The heading and hem both carry a narrow
    // stitched tape. Blue fill seeps in from the service court at the edge.
    vec3 weft=tex(carpet,uv*vec2(1.993,.86));
    vec3 fade=tex(patina,uv*vec2(2.73,.713));
    float pleat=uv.x*8.892;
    float gather=.5+.5*cos(pleat*6.283+.114*sin(uv.y*5.2));
    float fold=1.-gather;
    float stripe=sin(uv.x*197.+.11*sin(pleat*2.171));
    float fibres=.756+.346*weft.g+.187*fade.g+.049*stripe;
    float tape=1.-smoothstep(.033,.037,min(uv.y,1.-uv.y));
    float seam=line(abs(uv.y-.5)-.467,.00145);
    float airborne=soil*(.306*muck+.291*lower+.218*dirt.r);
    float bleach=upkeep.y*(.459+.32*fade.b);
    c=vec3(.794,.761,.683)*fibres*(1.-airborne-.174*tape-.316*seam);
    c*=.624+.616*fold;
    c+=vec3(.296,.321,.409)*bleach;
    c*=1.-.532*smoothstep(.939,.999,uv.y);
    spec=vec3(.016,.024,.044)*(.074+.462*fold)*(.32+.68*pow(1.-facing,2.));
    highlight(reflect(-v,n),.239,.046);
  }else if(kind==215){
    // Parchment on a wire frame. The support at each seam casts the
    // fine darker rib. Limit spatial frequency as the shade recedes.
    float foldCount=uv.x*31.;
    float rib=abs(fract(foldCount)-.5);
    float scale=1.-smoothstep(.065,.544,fwidth(foldCount));
    float crease=scale*(.164*cos(6.283*foldCount)-.221*line(rib-.406,.047));
    float seam=line(abs(fract(uv.x*4.)-.5)-.485,.009);
    vec3 mottling=tex(plaster,uv*vec2(1.238,.637));
    float dots=tex(carpet,uv*vec2(1.63,.468)).g;
    float falloff=1.-.422*pow(abs(uv.y-.449)*1.79,1.42);
    float linen=.697+.181*dots+.263*mottling.g-.112*seam+crease;
    c=vec3(.999,.846,.653)*falloff*linen;
    c*=1.-.208*smoothstep(.418,.5,abs(uv.y-.5))-.268*soil*finish.r;
    c*=vec3(1.,1.-.068*upkeep.y,1.-.154*upkeep.y);
  }
  if(kind==214){
    // Black and brown veined laminate under a clear polyester topcoat.
    vec2 h=plane.xy;
    vec3 veining=tex(patina,h*.542);
    h.y+=.091*sin(h.x*3.1)+.231*veining.g;
    vec3 marble=tex(plaster,h*.817);
    float lengthwise=h.y*1.873+marble.b*.768;
    float vein=1.-smoothstep(.006,.061,abs(fract(lengthwise)-.5));
    float aggregate=tex(ceiling,h*1.346).r;
    float smear=soil*(.466*muck+.387*dirt.r);
    c=vec3(.591+.298*marble.r+.227*veining.g+.181*aggregate+.288*vein-smear);
    c*=1.-.145*upkeep.y;
    vec3 r=reflect(-v,normalize(n+.027*(marble.gbr-.5)));
    highlight(r,.047+.064*smear+.013*upkeep.z,.397+.373*pow(1.-facing,3.));
    spec+=vec3(.027,.022,.012)*(.347+.45*r.z+.493*pow(1.-facing,2.))*(1.-smear);
  }else if(kind==217){
    // The quartz clocks share the tape clock. The mechanism ticks at one
    // second intervals. The LED model also advances the two seconds digits.
    if(uv.y>1.5){
      float tick=mod(floor(seconds+uv.y-1.999),60.);
      int which=int(floor(uv.x+.5));
      int digit=which<8?int(tick*.1):int(mod(tick,10.));
      int masks[10]=int[10](119,36,93,109,46,107,123,37,127,111);
      int bit=(masks[digit]>>(which&7))&1;
      c=vec3(.066+.975*float(bit));
    }else{
      vec2 h=uv-.5;
      float tick=floor(seconds)+.88*smoothstep(.957,1.,fract(seconds));
      float a=tick*.104719755;
      vec2 axis=vec2(sin(a),cos(a));
      float t=dot(axis,h);
      float hand=line(dot(h,axis.yx*vec2(1.,-1.)),.00246)*step(-.051,t)*step(t,.184);
      c=mix(vec3(.977),vec3(.418,.03,.013),hand);
      highlight(reflect(-v,normalize(n+vec3(h.x*.34,0.,h.y*.34))),.072,.117);
    }
  }else if(kind==218){
    // Green opaline glass retains the glow at the rolled lower edge.
    float rim=pow(abs(uv.y-.5)*2.,3.);
    float end=1.-smoothstep(.0,.121,.5-box.x);
    vec3 r=reflect(-v,n);
    c=vec3(.59+.326*finish.g+.491*rim-.202*end);
    float inner=exp(-37.*abs(uv.y-.249));
    c+=vec3(.172,.692,.457)*inner;
    highlight(r,.041,.612);
    spec=vec3(.091,.149,.106)*pow(1.-facing,2.);
    spec+=vec3(.422,.381,.269)*exp(-39.*abs(r.z-.435))*(1.-end);
  }else if(kind==219&&uv.y>1.5){
    // Numbered screen prints of the same tidal flats hung on either
    // side of the lobby. A few dark pilings rise above their reflections.
    float id=floor(uv.y*.5);
    vec2 h=vec2(uv.x,uv.y-2.*id);
    vec3 paper=tex(plaster,h*.587);
    float x=h.x+.007*(paper.r-.5),y=h.y+.024*(paper.b-.5);
    float horizon=.367+.067*sin(1.53*id);
    vec3 sun=vec3(.761,.517,.268);
    float disc=1.-smoothstep(.069,.077,length((h-vec2(.73-.109*id,.718))*vec2(1.68,1.)));
    float ridge=horizon+.239+.089*sin(6.32*x+id)+.053*sin(17.91*x+1.67*id)+.038*sin(x*23.51);
    float shore=horizon+.097+.091*cos(x*8.21+id)+.076*sin(7.46*x+2.01*id);
    float tide=.063*sin(h.y*128.9+3.36*cos(7.52*x+id))+.149*(paper.b-.5);
    c=mix(vec3(.734,.689,.583),sun,disc);
    c=mix(c,vec3(.411,.446,.411),step(y,ridge));
    c=mix(c,vec3(.132,.223,.201),step(y,shore));
    c=mix(c,vec3(.417,.509,.489)+tide,step(y,horizon));
    float poles=abs(fract(x*14.+id)-.5);
    float marks=line(poles,.061)*step(x,.536)*step(.071+.42*x,y)*step(y,.391+.123*x);
    float beach=step(y,.129+.081*sin(7.41*x+id)+.052*cos(x*16.36));
    c=mix(c,vec3(.056,.076,.067),max(marks,beach));
    c*=.661+.43*paper.g+.164*finish.r;
    highlight(reflect(-v,n),.047,.169);
    spec+=vec3(.036,.039,.037)*pow(1.-facing,3.);

  }else if(kind==219){
    // Faint carbon copies between the pages of the guest register.
    vec2 book=uv*vec2(3.,16.);
    float gap=1.-smoothstep(.901,.921,uv.y);
    float rule=line(fract(book.y)-.5,.018);
    float column=line(fract(book.x+.34)-.5,.014);
    float header=line(uv.y-.909,.004);
    float ink=hash(vec2(floor(book.y),floor(book.x)))+.251*sin(uv.x*117.32);
    float strokes=line(fract(book.y)-.721+.098*sin(uv.x*79.54),.055);
    c=vec3(.96+.069*finish.g)-vec3(.491,.253,.251)*(max(rule,column)*gap+header);
    c*=1.-.68*strokes*step(.407,ink)*gap;
    c*=.663+.341*smoothstep(.0,.081,uv.x);
    highlight(reflect(-v,n),.184,.061);
  }
`
