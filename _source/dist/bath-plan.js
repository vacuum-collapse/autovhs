import {domesticSeed} from './domestic.js'

// The door between two rooms belongs to both. Draw its centre first and
// use it as the datum for the next room. There is no common centre line.
const {abs,min,max,hypot,floor}=Math
const take=(r,items)=>items[floor(items.length*r())]
const thickness=.156

// Each room gets its minimum depth before the available extra space
// is divided. A return around two screens needs more than a powder room.
const minimum={bath:4.385,basin:3.119,shower:3.89,turn:5.638,airing:3.113,
  plant:3.904,passage:2.89}
function order(p,r){
  const quiet=r()<.262-.149*p.complexity
  if(quiet)return {quiet,roles:['bath','basin']}
  const roles=['bath','basin']
  const n=1+floor((1.271+1.49*p.complexity)*r())
  const stock=['passage','shower','airing','plant','turn',...[
    ['shower','shower'],['turn','airing'],['bath','bath'],['plant','passage']
  ][p.edition%4]]
  for(let i=0;i<n;i++){
    const role=take(r,stock)
    roles.splice(floor(roles.length*r()),0,role)
    if(role==='turn'||r()>.4*p.weirdness){
      for(let j=stock.length-1;j>=0;j--)if(stock[j]===role)stock.splice(j,1)
    }
  }
  return {quiet,roles}
}

function gateLayout(plan,a,b,r){
  const {roles}=plan
  while(roles.reduce((sum,role)=>sum+minimum[role]+thickness,0)>b-a){
    // Keep a bath and the last basin. Give the long return its full
    // depth even when it means losing a secondary stall or storeroom.
    const index=roles.findIndex((role,i)=>role!=='turn'&&role!=='basin'&&
      (role!=='bath'||roles.lastIndexOf(role)!==i))
    roles.splice(index,1)
  }
  const weights=roles.map(()=>.541+1.99*r())
  const sum=weights.reduce((a,b)=>a+b)
  const free=roles.reduce((total,role)=>total-thickness-minimum[role],b-a)
  const gates=[]
  let y=a
  for(let i=0;i<=roles.length;i++){
    const width=1.523+.184*r()
    gates.push({y:i===roles.length?b:y,width})
    if(i<roles.length)y+=minimum[roles[i]]+weights[i]*free/sum+thickness
  }
  return gates
}

// Assemble a cabinet on the wall facing the towel rail. Splitting the
// wall lamp into twin opals also moves its two real lighting sources.
function cabinet(c,bay,y,r,p){
  const {hand:s,half,start,end}=bay
  const x=bay.c-s*half
  const lightOn=r()>.341
  const unit={vanity:y,key:floor(r()*4294967296),opal:r(),air:r(),tint:r(),
    bottles:1+floor(4*p.density+r()),towels:r()<.511?1:2,lightOn}
  bay.basins.push(unit)
  c.mirrors.push({point:[x+s*.151,y,1.5345],normal:[s,0,0],width:.97,height:.717,
    region:[bay.c-half,start,bay.c+half,end]})
  if(lightOn){
    if(unit.opal<.414)for(const t of [-1,1])
      c.practicals.push([x+s*.211,y+t*.618,1.675,.137,1.274,.992,.678,.061,.092])
    else c.practicals.push([x+s*.302,y,2.022,.31,1.44,.992,.63,.084,.56])
  }
  c.block(x+s*.327,y,.327,1.054)
  c.block(bay.c+s*(half-.106),y,.106,.731)
}

// A run of cabins occupies one end. A tray is in front of the rose,
// never under the threshold. The pipe chase can serve the same row.
function row(bay,r,p){
  const {hand:s,half,c,end,role}=bay
  const n=max(1,floor((half-.27)/(role==='plant'?1.41:1.133)))
  const w=(half-.27)/n
  const items=[]
  const open=floor(n*r())
  for(let i=0;i<n;i++)items.push({w,x:c+s*(.157+w*(i+.5)),y:end,
    glass:role==='shower'&&i!==open&&r()<.217+.72*p.density,
    key:floor(r()*4294967296)})
  return {items,open}
}

export function planBaths({profile:p,entry,depth,wall,node,H}){
  const route=domesticSeed(p.seed^0x116aecf),space=domesticSeed(p.seed^0xb81d094)
  const use=domesticSeed(p.seed^0x94bb412),fittings=domesticSeed(p.seed^0x838671)
  const lining=domesticSeed(p.seed^0x262ec20)
  const landing=domesticSeed(p.seed^0x6724fbed)
  const windows=domesticSeed(p.seed^0x2192a4b)
  const family=domesticSeed(p.family^0x18a3cd8)
  const strange=min(1,.814*p.weirdness**2+.749*p.decoherence)
  const plan=order(p,use),{roles,quiet}=plan
  let a=3.27+1.063*space(),b=depth-2.913-.731*space()
  // In a smaller suite, give the floor back to the approach and the
  // return corridor. They can turn in different directions.
  const slack=roles.reduce((v,k)=>v-thickness-minimum[k],b-a)
  if(slack>3.24&&(quiet||landing()<.524)){
    const extra=min(8.33,slack*(.5+landing()*.338))
    const share=landing()*.726+.112
    a+=share*extra
    b-=(1-share)*extra
  }
  const gates=gateLayout(plan,a,b,space)
  const mirrors=[],practicals=[],lights=[],stops=[],floorRuns=[],walkBlocks=[],bays=[]
  const tiles=['square','metro','fluted','frieze']
  const block=(x,y,w,d)=>walkBlocks.push({x:x-w,X:x+w,y:y-d,Y:y+d,z:0,Z:2.071})
  const hardware={mirrors,practicals,block}
  const c={type:'bathroom',suites:true,quiet,noAuto:true,plaster:true,mirrors,bays,
    gates,stops,floorRuns,practicals,lights,walkBlocks,walkMargin:.368,landings:[],
    band:family(),course:family(),paint:family()}
  const side=abs(entry)>2?Math.sign(entry):route()>.5?1:-1
  const first=gates[0].x=min(4.47,max(-4.47,entry+side*(route()-.36)*6.59))
  const lo=min(entry,first)-1.439,hi=max(entry,first)+1.439
  let left=lo,right=hi,distance=0,lastX=entry,lastY=0
  function move(x,y,r=.933){
    distance+=hypot(x-lastX,y-lastY)
    lastX=x;lastY=y
    node(x,y,r)
  }
  function divide(g,l,h){
    const {x,y,width:w}=g
    wall(l,y,x-w/2,y+thickness)
    wall(x+w/2,y,h,y+thickness)
    wall(x-w/2,y,x+w/2,y+thickness,2.139,H)
    for(const hand of [-1,1])block(x+hand*w/2,y+.078,.109,.173)
  }
  wall(lo-.133,.015,lo,a)
  wall(hi,.015,hi+.133,a)
  const turn=a*(.419+.15*route())
  if(abs(first-entry)>.42)move(entry,turn,.817)
  move(first,turn,.884)
  function hallBank(x,y,ny){
    const w=1.776+landing()*.462
    c.landings.push({x,y,ny,w,style:landing()<.437?'linen':'bench',key:floor(4294967296*landing())})
    block(x,y+ny*.326,w/2+.034,.326)
  }
  if(abs(first-entry)>2.616){
    if(landing()<.791)hallBank(entry,a,-1)
    if(a>4.365){
      const x=(entry+first)/2
      wall(x-.077,.011,x+.077,turn-1.331)
    }
  }
  lights.push([entry,turn,.52])
  if(abs(first-entry)>2.17)lights.push([first,turn,.44])
  floorRuns.push([lo-.031,hi+.031,0,a+thickness,.157])
  const active=take(use,roles.map((role,i)=>role==='bath'?i:-1).filter(i=>i>=0))
  const tone=p.family%4
  // A local event can go off behind a doorway. The camera never owes
  // the shower a stop, even when the complete inspection reel is on.
  const live=quiet||use()<.219?-1:take(use,roles.map((role,i)=>role==='shower'||role==='plant'?i:-1).filter(i=>i>=0))
  for(const [i,role] of roles.entries()){
    const g=gates[i],out=gates[i+1],x=g.x,start=g.y+thickness,end=out.y
    const length=end-start,mid=(start+end)*.5
    const delta=role==='turn'?4.566+route()*.263:role==='passage'?0:
      role==='basin'&&route()<.338?0:role==='airing'?1.42+route()*.647:
      1.942+.189*route()
    const s=abs(x)>4.88-delta?Math.sign(x):route()<.5?1:-1
    const X=out.x=x-delta*s
    const lane=delta/2,origin=x-s*lane
    const wet=role==='bath',dressing=role==='basin',aisle=role==='turn'
    const shower=role==='shower',plant=role==='plant'
    const pair=wet&&!quiet&&space()<.172+.572*strange
    const extension=pair?2.49+.468*space():0
    const narrow=role==='passage'
    const base=aisle?4.294+.89*space():narrow?1.189+.671*space():
      shower||plant?2.73+2.364*space():role==='airing'?2.482+.635*space():
      2.239+.31*space()
    const half=base+extension*.5,center=origin-s*extension*.5
    const L=center-half,R=center+half
    const color=fittings()<p.mixedness*.683?floor(fittings()*4):tone
    const surface=lining()<p.mixedness*.81?take(lining,tiles):tiles[p.edition%4]
    const bay={role,c:center,half,origin,base,start,end,hand:s,pair,color,variant:i===active,
      surface,
      key:floor(fittings()*4294967296),opal:fittings(),grille:fittings(),air:fittings(),
      fold:i===active?.367+.184*fittings():.163+.798*fittings(),print:floor(3*fittings()),
      shelf:fittings()<p.density,tint:fittings(),basins:[],screens:[],ends:[],lamps:[]}
    bays.push(bay)
    // Occasionally the old party wall has been opened right back to
    // its two returns. Never move a jamb through a tub or a shower tray.
    const jamb=min(x-left,right-x,x-L,R-x)-.189
    if(i&&jamb>1.116&&!aisle&&!['turn','bath','shower','plant'].includes(roles[i-1])&&lining()<.646)
      g.width=2*min(jamb,1.237+.642*lining())
    if(i)floorRuns.push([g.x-g.width/2,g.x+g.width/2,g.y,g.y+thickness,.21])
    divide(g,min(left,L)-.12,max(right,R)+.12)
    left=L;right=R
    const warm=color===1||color===2
    function lamp(x,y,e,r=.245){
      practicals.push([x,y,2.572,e,warm?1.287:.883,1.056,warm?.78:1.112,r,r])
      bay.lamps.push([x-center,mid-y,r*.923])
    }
    lamp(center,mid,.412+.222*fittings())
    if(aisle){
      // Cross behind screen one and come all the way back on its far
      // side. The near ends of the two screens face opposite gates.
      const clear=2.134+.151*route()
      for(const hand of [-1,1]){
        const u=origin+hand*s*lane/2
        const y=hand>0?start:start+clear,Y=hand>0?end-clear:end
        const head=fittings()<.411?2.685:1.921+.226*fittings()
        const screen={x:u,y,Y,head,glass:fittings()<.52,side:hand}
        bay.screens.push(screen)
        wall(u-.072,y,u+.072,Y,0,screen.glass?.94:head)
        block(u,(y+Y)*.5,.161,(Y-y)/2+.072)
        lamp(origin+hand*s*lane,hand>0?end-.994:start+.994,.456,.125)
      }
      move(x,end-clear*.502,.856)
      move(origin,end-clear*.502,.913)
      move(origin,start+clear*.502,.917)
      move(X,start+clear*.502,.867)
      // The transom is behind the inside lining. Leave the lower
      // courses for the valve body and the two radiator brackets.
      if(windows()<.387+.472*p.density){
        bay.transom={x,w:1.219+.229*windows(),y:end}
        block(x,end-.128,.757,.128)
        practicals.push([x,end-.231,1.65,.277,.557,.813,1.113,.638,.191])
      }
    }else if(narrow){
      move(x,mid,1.177)
    }else if(wet||dressing){
      const amount=dressing&&length>5.016&&(!quiet||length>8.41)&&fittings()<.421+.526*strange?
        min(4,floor((length-.411)/2.197)):1
      const y=dressing?(amount===1?start+1.247+(length-2.409)*fittings()*.68:mid-(amount-1)*1.146):
        start+1.198+.266*fittings()
      for(let j=0;j<amount;j++)cabinet(hardware,bay,y+j*2.292,fittings,p)
      bay.vanity=y
      if(dressing){
        const near=bay.basins.at(-1).vanity
        stops.push({type:'drain',device:'mirror',x,y:near-.236,
          atX:center-s*(half-.13),atY:near,z:1.524,sign:-s})
        if(delta){
          const cross=min(end-1.198,max(near+.564,end-1.71))
          move(x,cross,.697)
          move(X,cross,.727)
        }else move(x,mid,1.047)
      }else{
        const cross=end-1.983-.304*route()
        move(x,cross,.812)
        if(i===active)stops.push({type:'drain',x:origin+s*.659,y:cross-.506,
          atX:origin+s*.659,atY:end-.217,z:.739,sign:-s})
        move(X,cross,.749)
        for(const hand of pair?[s,-s]:[s]){
          const anchor=hand===s?origin:origin-s*extension
          const u=anchor+hand*(base+.241)*.5
          bay.ends.push({x:anchor,hand})
          lamp(u,end-.561,i===active&&hand===s?.369:.204,.141)
          block(u,end-.475,(base-.202)*.5,.49)
        }
        bay.crown=!!(!quiet&&use()<strange*.674)
      }
    }else{
      const cross=end-(role==='airing'?1.337:2.152)-.244*route()
      if(shower||plant){
        const {items,open}=row(bay,fittings,p)
        bay.row=items
        const h=items[open]
        bay.inverted=!!(shower&&use()<.731*strange)
        if(i===live){
          h.live=true
          const around=distance+hypot(x-lastX,start-lastY)
          const y=end-(plant?.542+min(.359,h.w*.243):.366),z=plant?1.156:bay.inverted?.844:1.846
          c.background={kind:plant?'pipeKnock':'wetSlap',x:h.x,y,z,
            trigger:max(.51,around+length-5.493),span:2.48,level:1.01,sign:s}
        }
        for(const h of items)block(h.x,h.y-.594,h.w/2+.029,.594)
        lamp(h.x,end-.927,.51,.148)
      }
      move(x,cross,.922)
      move(X,cross,.787)
    }
    if(!bay.vanity)bay.vanity=mid
    const type=role==='airing'?'linen':narrow?'well':take(fittings,['linen','well','wc'])
    const hand=wet?(fittings()<.5?s:-s):fittings()<.5?1:-1
    const begin=bay.basins.length?bay.basins.at(-1).vanity+1.176:start+.457
    const limit=end-(wet?(hand===s||pair?1.357:.582):shower||plant?1.452:.47)
    const span=min(limit-begin,1.32+1.01*p.complexity+.47*fittings())
    if(span>=1.25&&(role==='airing'||fittings()<.41+.544*p.complexity)){
      const y=begin+span*.5+(limit-begin-span)*(.123+.745*fittings())
      const depth=type==='wc'?1.179+.414*fittings():type==='well'?.441+.292*fittings():.647+.061*fittings()
      bay.recess={side:hand,mid:y,start:y-span*.5,end:y+span*.5,width:span,role:type,depth,
        head:2.153+.227*fittings(),sill:type==='well'?.853:0}
      const u=center+hand*half
      if(type==='well')practicals.push([u-hand*.087,y,1.68,.39,.316,.614,1.081,.19,.551])
      if(type==='wc')practicals.push([u+hand*depth*.571,y,2.348,.186,.942,1.088,1.239,.117,.118])
    }
    // Keep a clear wall for the bench. Doorways, glass returns and
    // recessed cupboards on the other side retain their full width.
    if(aisle||role==='airing'||(shower||plant)&&use()<p.density*.861){
      const side=bay.recess?-bay.recess.side:shower||plant?-s:s
      const w=min(4.914,length-.941-(plant||shower?1.18:0))
      const x=center+side*half,y=start+.471+w/2
      bay.bank={x,y,side,w,style:role==='airing'?'linen':plant?'rail':use()<.5?'bench':'hooks'}
      block(x-side*.323,y,.323,w/2+.039)
    }
    for(const hand of [-1,1]){
      const edge=center+hand*half,cut=bay.recess
      if(!cut||cut.side!==hand)wall(edge,start,edge+hand*.12,end)
      else{
        const {depth,head,sill,start:y,end:Y}=cut,back=edge+hand*depth
        wall(edge,start,edge+hand*.12,y)
        wall(edge,Y,edge+hand*.12,end)
        wall(edge,y-.12,back,y)
        wall(back,y-.12,back+hand*.12,Y+.12)
        wall(edge,Y,back,Y+.12)
        wall(edge,y,edge+hand*.12,Y,head,H)
        if(sill)wall(edge,y,edge+hand*.12,Y,0,sill)
      }
    }
  }
  const out=gates.at(-1)
  const back=depth-b>4.437&&landing()<.846
  const shift=back?(abs(out.x)>1.1?Math.sign(out.x):side)*(2.694+.917*landing()):0
  const exit=out.x-shift,middle=(depth+b)*.5
  const l=min(exit,out.x)-1.14,h=max(exit,out.x)+1.14
  divide(out,min(left,l)-.16,max(right,h)+.16)
  wall(l-.17,b+thickness,l,depth-.22)
  wall(h,b+thickness,h+.17,depth-.22)
  if(back){
    move(out.x,middle,.991)
    move(exit,middle,.944)
    lights.push([out.x,middle,.389])
    if(landing()<.744)hallBank(exit,b+thickness,1)
  }
  move(exit,depth-1.047)
  floorRuns.push([l-.014,h+.014,b,depth,.164])
  lights.push([exit,middle,.56])
  c.sign=side
  return {exit,door:1.83,custom:c}
}
