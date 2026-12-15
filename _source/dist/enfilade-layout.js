// Place furniture and reserve empty floor before the debris solver runs.
// The walking line includes the offset of the operator's shoulder. Door
// sweeps are tested even when the editor later chooses another event.
import {domesticSeed} from './domestic.js'
import {floorFixture} from './lamps.js'
import {geometry,tubeStyle} from './picture-tube.js'
import {onFace} from './enfilade.js'
import {sideStair} from './enfilade-flight.js'
import {divideLease,fitLease} from './enfilade-lease.js'

const {min,max,abs,hypot}=Math
const clip=(x,l=0,h=1)=>max(l,min(h,x))
const overlap=([a,b,c,d],[x,y,X,Y],p=0)=>x<c+p&&X>a-p&&y<d+p&&Y>b-p
const distance=([x,y],[a,b,c,d])=>max(0,a-x,x-c)**2+max(0,b-y,y-d)**2
const inside=(q,p)=>p[0]>=q.x0-.004&&p[1]>=q.y0-.004&&p[2]<=q.x1+.004&&p[3]<=q.y1+.004
const local=(f,u,d,w,b)=>{
  const [x,y]=onFace(f,u,d)
  const rx=.5*(abs(f.ux)*w+abs(f.nx)*b),ry=.5*(abs(f.uy)*w+abs(f.ny)*b)
  return [x-rx,y-ry,x+rx,y+ry]
}
const tilt=(f,u,d)=>{
  const [x,y]=onFace(f,u,d)
  return {x,y,nx:f.nx,ny:f.ny,a:Math.atan2(f.nx,f.ny),wall:f.index,u,d}
}

function probes(route){
  const out=[]
  for(let i=1;i<route.path.length;i++){
    const p=route.path[i-1],q=route.path[i]
    const n=Math.max(1,Math.ceil((q.s-p.s)/.133))
    for(let j=0;j<n;j++)out.push([p.x+(q.x-p.x)*j/n,p.y+(q.y-p.y)*j/n])
  }
  return out
}

function positions(f,w,desired=0){
  const inset=w*.5+.139
  const l=(f.min??-f.w*.5)+inset,h=(f.max??f.w*.5)-inset
  if(h<l)return []
  const a=clip(desired,l,h)
  const places=[a]
  for(let i=.29;i<=max(h-a,a-l);i+=.296){
    if(a-i>=l)places.push(a-i)
    if(a+i<=h)places.push(a+i)
  }
  return [...places,l,h]
}

// A quarter-circle return and a single broad chamfer start on the same
// lines. Reserve the entire bay as solid so a full-sized wardrobe can
// never grow out of the curved plaster. The opening widths determine
// which corners can be taken out of square.
function returns(q,A,p,fits,occluders){
  const {faces,used}=q
  const r=domesticSeed(q.seed^0x6a58750b)
  q.corners=[]
  if(p.complexity<.083||r()>min(.993,.137+p.complexity*.97+(A.paris?.186:0)))return
  const offset=Math.floor(r()*4)
  const limit=r()>.167+p.complexity*.263?1:r()>.236?2:4
  const curve=r()<.281+.467*p.complexity
  const desired=.614+p.complexity*(.316+r()*.562)+(A.paris?.24:0)
  for(const delta of [0,2,1,3]){
    if(q.corners.length>=limit)break
    const i=(offset+delta)%4,f=faces[i],g=faces[(i+1)%4]
    for(const scale of [1,.64]){
      const R=desired*scale
      const rect=local(f,-f.w*.5+R*.5,R*.5,R,R)
      if(!fits(rect,.126,.923))continue
      const [x,y]=onFace(f,-f.w*.5+R,R)
      const n=(f.nx+g.nx)*Math.SQRT1_2,m=(f.ny+g.ny)*Math.SQRT1_2
      const distance=curve?.923*R:.707*R
      occluders.push([{x:x-n*distance,y:y-m*distance,a:Math.atan2(n,m)},R*1.237,.078,0,q.h])
      q.corners.push({i,x,y,R,curve})
      used.push({type:'chamfer',rect})
      f.min=-f.w*.5+R;g.max=g.w*.5-R
      break
    }
  }
}

function prepare(chamber,custom,p,path){
  const {apartment,occluders,practicals}=custom
  const {home,links}=apartment
  const r=domesticSeed(chamber.seed^0x0697765b)
  const q=chamber,{faces,damage,h,density}=q
  const points=path.filter(([x,y])=>x>=q.x0-1&&x<=q.x1+1&&y>=q.y0-1&&y<=q.y1+1)
  const used=q.used=[]
  q.region=[q.x0-.469,q.y0-.469,q.x1+.469,q.y1+.469]
  const fits=(rect,gap=.062,walk=.923)=>inside(q,rect)&&
    !used.some(c=>overlap(c.rect,rect,gap))&&!points.some(p=>distance(p,rect)<walk*walk)
  const place=(type,f,u,d,w,b,gap=.062)=>{
    const rect=local(f,u,d,w,b)
    if(!fits(rect,gap))return
    used.push({type,rect})
    return {...tilt(f,u,d),w,b,rect}
  }
  function fit(type,choices,w,b,d,aim=0){
    for(const f of choices)for(const u of positions(f,w,aim)){
      const a=place(type,f,u,d,w,b)
      if(a)return a
    }
  }
  for(const f of faces){
    const g=links[f.gate]
    if(g){
      const depth=g.sill?.218:f.gate===q.incoming?1.245:.496
      used.push({type:'clear',rect:local(f,f.u,depth/2,g.width+.249,depth)})
    }
  }
  const lamp=(xy,z,energy,rgb,w,b,style)=>{
    practicals.push([xy.x,xy.y,z,energy,...rgb,w,b,style])
  }
  const style=q.lighting||(q.paris&&!q.vestibule?'basket':q.vestibule||h<2.509?'plafond':home.china<.481?'paper':home.china<.764?'enamel':'plafond')
  const z=style==='basket'?h-min(h-2.35,.711+home.sill*.32):
    style==='plafond'?h-.12:h-min(h-2.214,.427+home.sill*.19)
  const cold=q.use==='winter'||(apartment.theme<.13)!==(damage>.681&&q.id%2===1)
  const tint=cold?[.825,1.016,1.123]:[1.31,.887,.523]
  q.fixture={x:q.mx+(r()-.5)*.443,y:q.my+(r()-.5)*.437,z,style,cold}
  const level=q.vestibule?.591+.037*(q.x1-q.x0):
    (.889+.19*(h-2.316)+r()*.129)*(1-damage*.436)
  if(q.twin){
    const W=q.x1-q.x0,D=q.y1-q.y0
    const x=W>D?.217*W:0,y=W>D?0:.217*D
    q.fixture.x-=x;q.fixture.y-=y
    q.second={...q.fixture,x:q.fixture.x+2*x,y:q.fixture.y+2*y}
    lamp(q.second,z,level*.749,tint,.196,.196,style)
  }
  lamp(q.fixture,z,level*(q.twin?.812:q.paris?1.238:1),tint,.196,.196,style==='basket'?'paper':style)
  if(q.vestibule){
    if(q.x1-q.x0>5.33){
      const shift=(q.x1-q.x0)*.249
      q.fixture.x-=shift
      practicals.at(-1)[0]-=shift
      q.second={...q.fixture,x:q.fixture.x+shift*2}
      lamp(q.second,z,.517,tint,.19,.19,style)
    }
    return
  }
  returns(q,apartment,p,fits,occluders)
  const scores=faces.map(f=>{
    const fwd=links[q.incoming]
    const aim=fwd?f.nx*fwd.nx+f.ny*fwd.ny:0
    return {f,k:(f.gate==null?3:0)+aim*.627+r()}
  }).sort((a,b)=>b.k-a.k)
  const clear=scores.map(a=>a.f)
  const detailed=q.id===0||q.id===apartment.n-1
  sideStair(custom,q,p,{fit,tilt})
  const reserve=!q.flight&&damage>.39&&q.id!==0&&density>.035&&
    custom.debris.filter(a=>a.pile).length<2&&(damage>.694||!apartment.loss)
  let pile
  if(reserve){
    for(const [w,b] of [[3.46,2.14],[2.938,1.82],[2.513,1.383]]){
      pile=fit('pile',clear,w,b,.176+.5*b,.622*(r()-.5))
      if(pile)break
    }
  }

  if(!q.flight)fitLease(custom,q,p,{clear,fit,tilt,local,fits,place})
  const living=!q.use||q.use==='family'||q.use==='parlour'
  // This family's tube set appears again even after the cabinet it
  // used to stand on has been carried away.
  if(q.office){
    const a=fit('desk',clear,1.752,1.637,.994,.658*(home.note-.5))
    if(a){
      const f=faces[a.wall],u=a.u
      const desk=tilt(f,u,.61),seat=tilt(f,u+.106,.61+.683)
      const point=tilt(f,u-.367,.539),z=.742
      const glow={...point,z:z+.292}
      lamp(point,glow.z,.26,[1.411,.911,.427],.117,.115,'banker')
      occluders.push([desk,1.193,.582,.612,z],[seat,.524,.456,.374,.447])
      q.desk={...desk,seat,glow,z}
    }else q.office=false
  }
  if(q.paris&&!q.narrow&&!q.flight&&p.ornament>.162&&(home.day%3!==q.id%3||q.office)){
    const a=fit('mantel',clear,1.786,.731,.38,.421*(r()-.5))
    if(a){
      const f=faces[a.wall],point=onFace(f,a.u,.052,1.957)
      q.mantel={...a,z:1.146}
      custom.mirrors.push({region:q.region,point,normal:[f.nx,f.ny,0],width:1.202,height:1.377,coating:'silver'})
      occluders.push([tilt(f,a.u,.237),1.624,.371,.786,1.146])
      for(const s of [-1,1])occluders.push([tilt(f,a.u+s*.641,.231),.26,.391,.008,.786])
    }
  }
  const haveTV=(living||q.use==='sleep'&&home.machine>.683)&&!q.office&&density>.045&&(damage<.726||r()>.311||q.id===0)
  if(haveTV){
    const low=damage>.56&&(apartment.loss||r()<.577)
    const w=low?1.034:1.858
    const tv=fit('television',clear,w,low?.731:.926,low?.474:.499,.734*(home.machine-.5))
    if(tv){
      const style=tubeStyle(home),tube=geometry(style)
      const foot=low?.003:.688
      const f=faces[tv.wall],pos=onFace(f,tv.u+tube.x,.514+tube.crown,foot+tube.z)
      tv.set=onFace(f,tv.u,.514,foot);tv.style=style
      tv.screen={x:pos[0],y:pos[1],z:pos[2]}
      tv.state=damage>.819?'off':q.id%2?'snow':'blue'
      if(!low)occluders.push([tv,1.728,.678,.007,.688])
      occluders.push([tv,tube.w-.018,tube.b*.85,foot+.007,foot+tube.h])
      tv.low=low;q.tv=tv
      if(tv.state!=='off'){
        const source=tilt(f,tv.u+tube.x,.826)
        tv.supply=practicals.length
        lamp(source,pos[2],.109,tv.state==='snow'?[1.24,1.35,1.63]:[.26,.58,2.34],.288,.199)
      }
      if(q.id===0||q.id===apartment.n-1)custom.mirrors.push({
        region:q.region,point:pos,normal:[f.nx,f.ny,0],width:tube.width,height:tube.height,coating:'crt'})
    }
  }
  const opposite=q.tv?(q.tv.wall+2)%4:-1
  const order=[...clear].sort((a,b)=>(b.index===opposite)-(a.index===opposite))
  if((living||q.use==='winter')&&(!q.office||p.weirdness>.587)&&density>.067&&(!pile||density>.247||!apartment.loss)){
    const count=home.cloth<.287?2:home.sill>.863?4:3
    for(let k=count;k>=1;k--){
      const w=[0,1.043,1.712,2.184,2.628][k]
      const a=fit('sofa',order,w+.154,1.057,.608,.543*(home.china-.5))
      if(!a)continue
      a.count=k;a.width=w;q.sofa=a
      occluders.push([a,w-.171,.739,.099,.411],
        [tilt(faces[a.wall],a.u,a.d-.293),w-.304,.193,.415,.818])
      if(density>.139&&damage<.776){
        const f=faces[a.wall]
        let t
        for(const v of [0,.429,-.429,.811,-.811]){
          t=place('table',f,a.u+v,1.749,1.396,.736)
          if(t)break
        }
        if(t){
          t.z=.452
          t.rug=inside(q,local(f,t.u,t.d+.31,3.015,2.531))
          q.table=t
          occluders.push([t,1.252,.589,.117,.137],[t,1.318,.686,.365,.451])
        }
      }
      break
    }
  }
  if(!q.narrow&&!q.office&&density>.171&&(!pile||damage<.466)&&r()<.587+density*.41){
    const style=floorFixture(home)
    const f=q.tv?faces[q.tv.wall]:q.sofa?faces[q.sofa.wall]:clear[0]
    const a=fit('lamp',[f,...clear],.69,.728,.58,home.glass>.5?1.537:-1.537)
    if(a){
      q.lamp={...a,...style}
      lamp(a,style.z,.401,[1.414,.77,.377],.19,.19,style.style)
    }
  }

  // A true bay projects outside the occupied plan. A glazed partition
  // between two adjacent rooms becomes an interior window instead.
  const loan=faces.find(f=>links[f.gate]?.kind==='window')
  if(loan){
    const a=links[loan.gate]
    q.window={...tilt(loan,loan.u,0),width:a.width,sill:a.sill,head:a.h,internal:true}
  }else if(damage<.811){
    const candidates=clear.filter(f=>f.external&&f.gate==null)
    const w=1.84+.73*home.glass
    const a=fit('drape',candidates,w+.724,.478,.247)
    if(a){
      q.window={...a,...tilt(faces[a.wall],a.u,0),width:w,depth:.566,
        sill:q.paris?.564:.694+.164*home.sill,head:q.paris?min(2.847,h-.346):min(2.193,h-.174),bay:detailed&&!q.annex}
      const source=tilt(faces[a.wall],a.u,.138)
      lamp(source,1.487,.177+.261*home.glass,[.341,.673,1.26],.211,.841)
    }
  }

  if(!q.narrow&&density>.461&&damage<.569&&r()>.237){
    const a=fit('reading',clear,1.092,.969,.557,.831*(r()-.5))
    if(a){
      q.reading=a
      occluders.push([a,.876,.735,.075,.424])
    }
  }
  if(!q.narrow&&density>.287&&damage<.644&&r()>.367){
    const a=fit('cabinet',clear,1.353,.484,.293,.928*(r()-.5))
    if(a){
      q.cabinet=a
      occluders.push([a,1.243,.388,.092,.892])
    }
  }
  const spans=(f,w)=>positions(f,w).filter(u=>{
    const d=links[f.gate]
    if(d&&abs(u-f.u)<.5*(d.width+w)+.127)return false
    if(q.flight?.wall===f.index)return false
    if(q.stock?.wall===f.index&&q.stock.h>1.41&&abs(q.stock.u-u)<(q.stock.w+w)*.5+.142)return false
    if(q.mantel?.wall===f.index&&abs(u-q.mantel.u)<.5*w+.934)return false
    const k=q.window
    return !(k&&k.wall===f.index&&abs(u-k.u)<.5*(k.width+w)+.364)
  })
  const a=q.sofa||q.desk||q.cabinet
  const selected=a?faces[a.wall]:clear[0]
  const orderArt=[selected,...clear.filter(f=>f!==selected)]
  for(const f of density>.018?orderArt:[]){
    const w=1.134+.197*home.note,edge=spans(f,w)
    if(!edge.length)continue
    const near=a?.wall===f.index?a.u:0
    const u=edge.sort((u,v)=>abs(u-near)-abs(v-near))[0]
    const z=min(h-.581,(q.tv?.wall===f.index?1.914:q.paris?1.892:1.573)+r()*.087)
    q.print={...tilt(f,u,.052),width:w,z,lean:damage*damage*.342*(r()-.5),
      gone:damage>.91&&apartment.loss}
    break
  }
  // Choose empty plaster first. A larger hole can continue down behind
  // a heavy piece, provided it leaves the casing return intact.
  q.rifts=[]
  if(damage>.228&&p.rubble!==0){
    const candidates=[]
    const freePaper=(f,u)=>used.every(item=>!overlap(item.rect,
      local(f,u,.145,.69,.29),.014))
    for(const f of clear)for(const u of spans(f,1.48)){
      if(q.print?.wall===f.index&&abs(q.print.u-u)<1.50)continue
      const free=used.every(item=>!overlap(item.rect,local(f,u,.145,1.486,.29),.014))
      const weight=(free?2:0)+r()
      candidates.push({f,u,weight})
    }
    candidates.sort((a,b)=>b.weight-a.weight)
    const count=damage>.743?3:damage>.46?2:1
    for(const {f,u} of candidates){
      if(q.rifts.length>=count)break
      if(q.rifts.some(a=>a.wall===f.index))continue
      const v=r(),t=r(),seed=Math.floor(r()*4294967296)
      const roll=domesticSeed(seed^0xb5297423)
      const peel=freePaper(f,u)&&q.finish!=='paint'&&
        (damage<.416||q.rifts.length>0&&roll()>.418)
      const w=peel?.53:.443+.769*damage+.224*roll()
      const H=peel?h-.446:min(h-.428,.364+damage*(.64+.88*v))
      const z=H*.5+.194+(h-H-.407)*(peel?.173:t)
      q.rifts.push({...tilt(f,u,0),z,w,h:H,seed,peel})
    }
  }

  function debris(a,large){
    if(!a)return
    const [x,y,X,Y]=a.rect
    const stocks=large?['wood','plaster','cloth','household','upholstery','paper']:
      ['plaster','wood','glass','paper','household','cloth']
    const amount=clip((large?.357:.056)+.46*p.clutter+.448*damage)
    const height=large?min(2.12,h-.256,.883+1.866*damage):.16+.31*damage
    const shape={seed:Math.floor(r()*4294967296),kind:'living',polygon:[[x,y],[X,y],[X,Y],[x,Y]],
      z:0,run:0,roll:0,amount,damage,floor:q.floor==='oak'?'wood':q.floor==='tile'?'plaster':'carpet',
      stocks,blocked:[],pile:large,height}
    custom.debris.push(shape)
    if(large){
      shape.facing=[a.nx,a.ny]
      q.pile={...a,z:height*.6}
    }
  }
  debris(pile,true)
  // Scattered possessions and plaster around the feet make the space
  // between the mound and the route legible. Reserve that apron on
  // its own, so it can never push an armchair into the walking line.
  if(pile){
    const f=faces[pile.wall]
    let apron
    for(const depth of [.732,.546,.391]){
      for(const width of [pile.w+.448,pile.w*.831,pile.w*.563]){
        const middle=pile.d+pile.b*.5+depth*.5+.023
        for(const slide of [0,.541,-.541]){
          apron=place('rubble',f,pile.u+slide,middle,width,depth,.016)
          if(apron)break
        }
        if(apron)break
      }
      if(apron)break
    }
    if(apron){
      const [x,y,X,Y]=apron.rect
      const base=custom.debris.at(-1)
      custom.debris.push({...base,seed:base.seed^0x299e3c7c,pile:false,
        polygon:[[x,y],[X,y],[X,Y],[x,Y]],height:.268,
        amount:clip(.24+.54*p.clutter+.32*damage),
        stocks:['paper','books','plaster','wood','cloth','household']})
    }
  }
  if(damage>.263){
    const preferred=q.rifts.map(t=>faces[t.wall])
    for(let i=0;i<(damage>.735?2:1);i++){
      const target=q.rifts[i]
      for(const [w,b] of [[2.248,1.11],[1.658,.865],[1.1,.637]]){
        const a=fit('rubble',[...preferred,...clear],w,b,.151+.5*b,target?.u??0)
        if(a){debris(a,false);break}
      }
    }
  }
}

export function furnishApartment(custom,profile,route){
  divideLease(custom.apartment,profile)
  const {rooms,vestibules}=custom.apartment
  const all=[...rooms,...vestibules]
  const points=probes(route)
  for(const q of all){
    for(const f of q.faces){
      const outside=local(f,0,-.394,f.w-.173,.662)
      f.external=!all.some(n=>q!==n&&overlap(outside,[n.x0,n.y0,n.x1,n.y1],.109))
    }
    prepare(q,custom,profile,points)
  }
}
