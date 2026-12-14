import {officeKinds} from './printing.js'
import {paperPrint,printStock,paperwork,trays,expandingFile,desktopTool,catchall,padFrame,taggedKey,keyContact} from './office-paper.js'
import {bankerShader,readingLamp} from './banker.js'
// Printed stock and loose contents in the furniture's own co-ordinates.
// The procedural ink, folds and uncoated stock share the room lighting.
export const contentsFS=`
  }else if(kind==15&&L.x<0.){
    // A book lying on a desk needs a flat rectangular contact. L holds
    // normalised penumbra widths and a signed opacity for round bases.
    vec2 gap=(box-.5)/vec2(-L.x,L.y)+1.;
    float d=L.z<0.?length(box)-.368:max(gap.x,gap.y);
    float alpha=abs(L.z)*(1.-smoothstep(-.4,1.,L.z<0.?d*8.:d));
    outColor=vec4(.008,.004,.002,alpha);return;
  ${bankerShader}
  }else if(kind==300){
    // Turned brass. Dark edge below the horizon, soft reflected walls,
    // a second bright line opposite the window and bright area highlights.
    vec3 ray=reflect(-v,n);
    float az=dot(ray.xy,vec2(.816,-.578));
    float high=smoothstep(.03,.241,ray.z);
    float streak=1.3*pow(abs(az),44.)+.91*pow(abs(ray.y),37.);
    float edgeLight=exp(-abs(ray.z-.314)*19.)+.57*exp(-abs(ray.z+.522)*16.);
    float slit=exp(-abs(dot(ray.xy,vec2(.381,.925))-.17)*24.);
    float dust=soil*max(0.,n.z)*.36;
    float tarnish=min(.82,upkeep.y*.22+.94*finish.r+.067*soil+dust);
    float horizon=.13+.63*smoothstep(-.35,-.097,ray.z)+.41*high;
    horizon-=.51*exp(-abs(ray.z+.089)*11.);
    horizon+=.72*pow(max(0.,ray.z),11.);
    float sheenBand=(streak+.81*slit)*(.42+.58*smoothstep(-.35,.17,ray.z));
    sheenBand+=.91*edgeLight;
    float hair=tex(patina,vec2(uv.x*1.04,P.z*10.4)).g;
    c=vec3(.028+.217*max(0.,horizon)+.274*sheenBand);
    c*=.81+.22*hair+.112*finish.b;
    c=mix(c,vec3(.206,.276,.246),tarnish*.55);
    irradiance=L/(1.+L.g*.58);
    float shine=smoothstep(.0001,.059,L.g+.003)*(1.-.72*tarnish);
    spec=vec3(.861,.624,.286)*shine*(1.06*sheenBand+.023*horizon+.205*pow(1.-facing,3.));
    spec+=vec3(.291,.162,.062)*smoothstep(2.46,2.52,P.z)*max(0.,-n.z)*(.272+sheenBand);
    lobeTint=mix(vec3(1.,.729,.437),vec3(.82,.76,.62),tarnish*.7);
    highlight(ray,.037+.121*tarnish,2.4*shine);
  }else if(kind>=140&&kind<=149){
    // Paper, chipboard, cloth and glaze. Fade printed lines into the paper
    // colour at distance to prevent their travelling against the tape.
    float border=edge(.5-box);
    float fibres=.95+.079*finish.g+.068*(finish.b-.5);
    float rough=.188,gloss=.009;
    c=vec3(fibres);
    if(kind==140){
      vec3 stock=tex(patina,plane*vec2(1.37,1.77));
      float rib=sin(uv.x*281.)*(1.-smoothstep(.004,.023,fwidth(uv.x)));
      float fold=abs(uv.x-.026+.007*(stock.b-.5));
      float damp=(1.-smoothstep(.02,.38,uv.y))*stock.r*(1.-upkeep.x);
      c*=.93+.126*stock.b+.15*(stock.g-.5)+.028*rib;
      c*=.847+.164*smoothstep(.0,.032,border);
      c*=1.-.24*line(fold,.0025)+.167*line(border-.008,.005);
      c*=1.-vec3(.17,.28,.41)*damp;
    }else if(kind==141){
      float lip=abs(uv.x-.492+.051*(finish.b-.48));
      c*=.81+.38*finish.g-.32*line(lip,.023)+.13*line(lip-.031,.017);
      c*=1.-.16*line(border-.044,.021);
      rough=.057+.054*finish.b;gloss=.133;
    }else if(kind==142){
      vec2 p=uv*vec2(58.,36.);
      vec2 fw=fwidth(p);
      float stripe=mix(step(.51,fract(p.y*.25)),.49,smoothstep(.71,1.98,fw.y));
      float rule=mix(.046,line(fract(p.y)-.5,.025),1.-smoothstep(.45,1.1,fw.y));
      float glyph=hash(floor(p));
      float run=hash(floor(vec2(p.x*.22,p.y)));
      float ink=.56*step(.22,run)*step(.38,glyph);
      ink=mix(ink,.224,smoothstep(.5,1.15,fw.x));
      float textBand=(1.-smoothstep(.32,.43,abs(fract(p.y)-.5)));
      ink*=mix(textBand,.72,smoothstep(.24,.76,fw.y));
      float body=step(.072,border)*step(uv.y,.779);
      float total=step(.54,uv.x)*step(uv.y,.12)*step(.076,uv.y)*step(uv.x,.9);
      float columns=line(uv.x-.249,.001)+line(uv.x-.79,.001);
      float title=step(.069,uv.x)*step(uv.x,.928)*line(uv.y-.841,.016);
      c*=1.-vec3(.083,.041,.018)*body*stripe;
      c*=1.-vec3(.68,.61,.49)*clamp((.55*rule+ink+.49*columns)*body+.74*title+total,0.,1.);
      c*=1.-.31*line(border-.066,.0017);
    }else if(kind==143){
      float stack=uv.y*17.+.18*(finish.b-.5);
      float fw=fwidth(stack);
      float leaves=sin(6.283*stack)*(1.-smoothstep(.18,.48,fw));
      float bands=sin(1.48*stack+.41*sin(4.7*uv.x))*(1.-smoothstep(.82,1.83,fw));
      c*=.784+.067*leaves+.062*bands+.139*finish.b;
      c*=.58+.42*smoothstep(.0,.117,border);
    }else if(kind==144){
      vec3 cloth=tex(carpet,plane*1.72);
      c*=.597+.824*cloth.g+.116*cloth.r;
      c*=.86+.16*smoothstep(.0,.09,border);
      c*=1.-.4*line(uv.x-.095,.018)+.19*line(uv.x-.116,.013);
      gloss=.061;
    }else if(kind==145){
      float x=uv.x*61.;
      float code=step(.42,hash(vec2(floor(x),8.)));
      code=mix(code,.55,smoothstep(.73,1.64,fwidth(x)));
      float bars=step(.69,uv.x)*step(uv.x,.958)*step(.12,uv.y)*step(uv.y,.862);
      c*=1.-.87*code*bars-.32*line(border-.04,.012);
      c*=1.-.5*line(uv.x-.643,.007);
    }else if(kind==146||kind==147){
      float lightEdge=pow(1.-facing,2.);
      float rim=1.-smoothstep(.0,.19,abs(n.z+.23));
      c*=.64+.43*finish.g+.33*lightEdge+.42*rim;
      if(kind==146)irradiance+=vec3(.004,.077,.022)*(.68+.32*rim);
      gloss=.37;rough=.046;
    }else if(kind==148){
      c*=.956+.114*finish.b;
      gloss=.225;rough=.061;
    }else{
      vec3 leather=tex(patina,plane*2.85);
      c*=.716+.358*leather.b+.15*leather.g;
      c*=1.-.32*line(border-.03,.004)+.12*line(border-.037,.004);
      gloss=.096;rough=.122;
    }
    highlight(reflect(-v,n),rough,gloss*smoothstep(.018,.28,L.g+.046));
`


const tau=2*Math.PI
function hash(n){
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return (n^(n>>>16))>>>0
}
function stream(key){return ()=>hash(key=key+0x9e3779b9|0)/4294967296}
const pick=(r,items)=>items[Math.floor(r()*items.length)]
const scaled=(color,gain)=>color.map(v=>v*gain)
const lampOn=prop=>hash((prop.variant?.seed||0)^0x93d94b0d)/4294967296>.24
export function deskLight(prop){
  if(!lampOn(prop))return null
  const {x,y,a=0,variant:v={}}=prop
  // The desk's width and two subsequent dimensions use the independent
  // prop stream. Match the practical to the opal underside of the shade.
  const next=n=>(Math.imul(n,1664525)+1013904223)>>>0
  const state=next(v.seed),depth=.9+.1*state/4294967296,height=.925+.075*next(state)/4294967296
  const u=-.428*(v.width??1),t=.137*depth,z=1.05*height
  return [x+u*Math.cos(a)+t*Math.sin(a),y+t*Math.cos(a)-u*Math.sin(a),
    prop.upside?2.76-z:z,.161,1.63,.98,.475,.116,.037]
}

// A box is dropped vertically onto the highest solid its oriented footprint
// intersects. Keep a wide supporting patch even when two folios sit askew.
function sizeOn(p,c,s){
  return Math.abs(c*p.c+s*p.s)*p.w*.5+Math.abs(c*p.s-s*p.c)*p.d*.5
}
function overlap(a,b,padding=0){
  const u=a.x-b.x,v=a.y-b.y
  function axes(p,q){
    return Math.abs(u*p.c+v*p.s)<p.w*.5+sizeOn(q,p.c,p.s)+padding
      &&Math.abs(v*p.c-u*p.s)<p.d*.5+sizeOn(q,-p.s,p.c)+padding
  }
  return axes(a,b)&&axes(b,a)
}
function contains(q,x,y,margin){
  const u=x-q.x,v=y-q.y
  return Math.abs(u*q.c+v*q.s)<=q.w*.5-margin&&Math.abs(v*q.c-u*q.s)<=q.d*.5-margin
}
function patch(q,p,coverage){
  const u=p.x-q.x,v=p.y-q.y
  return Math.abs(u*q.c+v*q.s)+coverage*sizeOn(p,q.c,q.s)<=q.w*.5
    &&Math.abs(v*q.c-u*q.s)+coverage*sizeOn(p,-q.s,q.c)<=q.d*.5
}
// Each piece has a load, a centre of mass and one support. A contact is
// stable if the *whole subtree's* centre stays inside both touching faces.
// This permits shifted stacks but rejects overhanging towers. The room
// worker finishes all placements before emitting any triangles.
function surface(w,d,z,headroom,y=0){
  const deck={kind:'base',x:0,y,z,w,d,c:1,s:0,h:0,index:-1}
  const items=[]
  function drop(kind,seed,w,d,h,X,Y,spin,scatter,parent=deck,mass=w*d*h,coverage=.64){
    const r=stream(seed^402943)
    for(let i=0;i<10;i++){
      const fade=1-i/9,angle=(r()-.5)*spin*fade
      const x=X+scatter*fade*(r()-.5),y=Y+scatter*fade*(r()-.5)
      const p={kind,seed,x,y,w,d,h,angle,c:Math.cos(angle),s:Math.sin(angle),mass}
      if(!patch(deck,p,1)||!patch(parent,p,coverage))continue
      let support=deck
      for(const q of items)if(overlap(q,p,.0015)&&q.z+q.h>=support.z+support.h)support=q
      if(support!==parent)continue
      const bottom=support.z+support.h
      if(bottom+h>headroom+z)continue
      p.z=bottom;p.on=support.index;p.index=items.length
      p.load=mass;p.mx=mass*x;p.my=mass*y
      let ok=true
      for(let q=p;q!==deck;q=q.on===-1?deck:items[q.on]){
        const seat=q.on===-1?deck:items[q.on],extra=q!==p?1:0
        const load=q.load+p.load*extra,cx=(q.mx+p.mx*extra)/load,cy=(q.my+p.my*extra)/load
        const margin=.08*Math.min(q.w,q.d,seat.w,seat.d)
        if(!contains(q,cx,cy,margin)||!contains(seat,cx,cy,margin)){ok=false;break}
      }
      if(!ok)continue
      for(let q=parent;q!==deck;q=q.on===-1?deck:items[q.on]){
        q.load+=mass;q.mx+=p.mx;q.my+=p.my
      }
      items.push(p)
      return p
    }
    return null
  }
  return {deck,items,drop}
}

export const officeSizes={
  form:[.216,.2794,.0022],folder:[.225,.294,.015],book:[.17,.224,.029],
  ledger:[.213,.282,.034],survey:[.169,.231,.021],catalogue:[.205,.27,.014],
  spread:[.411,.27,.024],ream:[.216,.28,.052],folders:[.247,.312,.082],
  ivory:[.216,.28,.014],tray:[.252,.319,.161],box:[.42,.335,.302],
  carton:[.42,.335,.302],open:[.42,.335,.302],row:[.285,.2,.26],
  mug:[.137,.099,.106],pot:[.107,.11,.203],pad:[.098,.097,.027],
  calendar:[.17,.105,.18],stapler:[.143,.053,.064],stamp:[.071,.048,.095],tape:[.122,.068,.07],
  disk:[.094,.094,.004],pencil:[.168,.017,.013],pencils:[.191,.061,.023],
  clips:[.088,.053,.031],staples:[.104,.043,.027],accordion:[.287,.142,.233],key:[.128,.034,.009]
}

// A work order connects one surface to the folders around it. Nearby
// related rooms often share a file subject. Each object keeps its own
// placement seed, even when a scene specifies the same job on two desks.
const duties=['orders','registry','payroll','survey','dispatch','returns']
const formFor={orders:'transfer',registry:'memo',payroll:'timecard',survey:'register',dispatch:'transfer',returns:'memo'}
export function officeBrief(room,prop){
  const {family,theme}=room.profile||{}
  const key=prop.variant?.seed??room.seed
  return prop.variant?.brief||room.officeBrief||
    (theme==='dispatch'&&hash(key)%3?'dispatch':duties[hash((hash(key)%3?key:family??room.seed)^0x3dc64a4f)%duties.length])
}

// Resolve the exact page under the reader. Every prop consumes its own
// random stream in objects.js. Optional overrides skip draws, so mirror
// those skips here and use the same local axes as the generated placement.
export function deskFolio(room,prop){
  const profile=room.profile||{}
  if(prop.type!=='desk'||prop.upside||prop.onHook||room.id===0||profile.clutter===0||!officeKinds.includes(room.kind))return null
  const {x,y,a=0,variant:v={}}=prop
  let state=(v.seed??((profile.seed??room.seed)^Math.imul(Math.round(1000*x),58691)^Math.imul(Math.round(1000*y),34117)))>>>0
  function next(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  if(v.age==null)next()
  if(v.style==null)next()
  const fill=v.fullness??profile.clutter??(.46*next()+.54*(profile.density??.53))
  if(fill<=0)return null
  const W=v.width??(.86+.14*next()),D=.9+.1*next(),H=.925+.075*next()
  const brief=officeBrief(room,prop)
  const items=settleContents('desk',v.seed??room.seed,fill,profile.disorder??.48,{brief})
  const mat=items.find(q=>q.kind==='blotter')
  let p=mat
  while(p){
    const q=items.find(row=>row.on===p.index&&row.kind!=='pencil'&&row.kind!=='key')
    if(!q)break
    p=q
  }
  if(!p||p===mat)return null
  const {kind,c,s}=p,C=Math.cos(a),S=Math.sin(a)
  const folder=kind==='folder'
  const art=p.art||(folder?'case'+p.seed%6:kind)
  const u=folder?.005:0,v0=folder?p.d*.207:0
  const dx=(p.x+u*c-v0*s)*W,dy=(p.y+u*s+v0*c)*D
  const X=x+dx*C+dy*S,Y=y-dx*S+dy*C
  const Z=(p.z+p.h*(kind==='spread'?.221:1)+(folder?.00029:0))*H
  const width=p.w*Math.hypot(c*W,s*D),depth=p.d*Math.hypot(s*W,c*D)
  const length=Math.hypot(s*D,c*W),U=s*D/length,V=-c*W/length
  const normal=[U*C+V*S,V*C-U*S,0]
  // Nominal feet, not reservations. The route generator checks doors,
  // other props, and the camera sweep before accepting any one of these.
  const standing=[0,-.22,.22].map((offset,i)=>{
    const step=(-.812-.071*(i!==0)-dy)/V
    const u=dx+step*U+offset,v=dy+step*V
    return [x+u*C+v*S,y-u*S+v*C]
  })
  return {kind,art,brief,x:X,y:Y,z:Z,normal,standing,width,depth}
}

export function settleContents(kind,key,fill,disorder,{top=.742,inverted=false,printed=true,brief}={}){
  const r=stream(key^0x3064fa31),seed=()=>Math.floor(4294967296*r())
  const layout=kind==='desk'?surface(1.195,.642,top,.51):
    kind==='files'?surface(.476,.598,top,1.69-top,.05):
    kind==='cart'?surface(.463,.253,top,.348,.209):
    surface(1.046,.735,0,1.67)
  const {deck,drop}=layout
  function paper(x,y,n,parent=deck,scale=1){
    let piece=parent
    for(let j=0;j<n;j++){
      const t=r(),folder=j===0&&t<.62||t<.19
      const w=scale*(folder?.221:.206),d=scale*(folder?.292:.273)
      const item=drop(folder?'folder':'form',seed(),w,d,folder?.008+.019*r():.0012+.006*r()**3,
        x,y,.77*disorder,.084*disorder,piece)
      if(!item)break
      piece=item
    }
    return piece
  }
  function stack(x,y,n,maxWidth=1){
    let piece=deck
    const baseWidth=(.158+.03*r())*maxWidth
    for(let j=0;j<n;j++){
      const w=baseWidth*(.91+.1*r()),d=w*(1.21+.155*r()),h=.02+.022*r()
      const item=drop('book',seed(),w,d,h,x,y,.83*disorder,.051*disorder,piece)
      if(!item)break
      piece=item
    }
    return piece
  }
  const issued=new Set()
  function accessory(x,y,type){
    if(issued.has(type))type=['stapler','pad','disk','tape','stamp','pot'].find(t=>!issued.has(t))
    if(!type)return
    issued.add(type)
    const [w,d,h]=officeSizes[type]
    return drop(type,seed(),w,d,h,x,y,.82*disorder,.039*disorder)
  }
  const aux=stream(key^0x74204fe8)
  const job=brief||duties[hash(key^0x3dc64a4f)%duties.length]
  function supply(type,x,y,base=deck,tilt=.423,shift=.038){
    const [w,d,h]=officeSizes[type]
    return drop(type,seed(),w,d,h,x,y,tilt*disorder,shift*disorder,base)
  }
  function stock(x,y){
    let support=deck
    const n=Math.ceil((1+aux()*3)*fill)
    for(let i=0;i<n;i++){
      const label=job==='dispatch'&&i===0?'folders':
        pick(aux,i?['ream','ivory','ream','catalogue']:['ream','folders','ivory'])
      const q=supply(label,x,y,support,.359)
      if(!q)break
      support=q
    }
    return support
  }
  if(kind==='desk'){
    drop('lamp',seed(),.27,.20,.43,-.428,.157,0,0)
    const mat=drop('blotter',seed(),.466,.343,.0045,.012,-.087,.085*disorder,.014*disorder)
    if(fill>0){
      const orders=printed&&job==='orders'
      const item=!printed||fill<.135?'':orders&&aux()<.91?(aux()<.64?'spread':'catalogue'):
        job==='survey'&&aux()<.54?'survey':job==='payroll'&&aux()<.39?'ledger':''
      let work=item&&supply(item,.011,-.087,mat,item==='spread'?.262:.472,.032)
        ||paper(.006,-.086,Math.ceil(fill*(3+r()*7)),mat)
      if(printed&&work!==mat){
        // The last document was left out for the next shift. Its subject
        // is coupled to the equipment and archival stock around it.
        if(work.kind==='folder'&&aux()<.682){
          const q=drop('form',seed(),.205,.267,.0013,work.x,work.y,.326*disorder,.022*disorder,work)
          if(q){q.art=formFor[job];work=q}
        }else if(work.kind==='form')work.art=formFor[job]
      }
      if(work!==mat&&work.kind!=='spread'&&r()<(item?.22:.86)){
        if(work.art==='memo'&&hash(key^0x6944)%5<3){
          drop('key',seed(),...officeSizes.key,work.x+.012,work.y-.068,.797*disorder,.026*disorder,work)
        }else drop('pencil',seed(),.168,.017,.013,work.x,work.y-.02,1.07*disorder,.08*disorder,work)
      }
      if(fill>.14){
        const mode=r()
        if(printed&&job==='dispatch'&&mode<.678)stock(.42,.075)
        else if(printed&&(job==='registry'||job==='returns')&&mode<.39)supply('accordion',.414,.12)
        else if(printed&&(mode>.788||job==='payroll'&&mode<.31))supply('tray',.423,.07,deck,.316)
        else if(printed&&orders&&mode<.51)stock(.42,.069)
        else if(mode<.36)drop('row',seed(),.285,.2,.26,.417,.14,.178*disorder,.034*disorder)
        else if(mode<.65)paper(.425,.062,Math.ceil(fill*9))
        else stack(.426,.073,Math.ceil(fill*8))
      }
      if(fill>.28)accessory(-.204,.205,pick(r,['pot','mug','pad']))
      if(fill>.34)accessory(.152,.199,pick(r,['stamp','disk','tape','stapler']))
      if(fill>.42)accessory(.396,-.203,pick(r,orders?['stapler','staples','clips','tape']:['disk','stapler','pad','stamp']))
      if(fill>.53){
        if(printed&&aux()<.281)supply(pick(aux,['ledger','catalogue','survey','ivory']),-.425,-.128,deck,.31)
        else if(r()<.6)stack(-.421,-.135,Math.ceil(fill*5),.95)
        else paper(-.42,-.133,Math.ceil(fill*8),deck,.89)
      }
      if(fill>.68){
        const dial=printed&&(job==='payroll'||(job==='survey'||job==='dispatch')&&hash(key^0x39e8)%4===0)
        if(dial)accessory(-.036,.205,'calendar')
        else accessory(-.043,.195,pick(r,printed?['pencils','pad','stamp','clips','disk']:['pad','stamp','disk']))
      }
      if(fill>.83)accessory(.526,-.201,printed&&aux()<.45?'staples':'stamp')
      if(fill>.88&&r()<.32)accessory(-.203,.107,'stamp')
    }
  }else if(kind==='files'){
    if(fill>0){
      if(printed&&aux()<.31)supply('accordion',0,.221)
      else if(r()<.65)drop('row',seed(),.397,.208,.27,0,.187,.219*disorder,.034*disorder)
      else stack(.035,.193,Math.ceil(fill*7))
      if(fill>.22){
        if(printed&&aux()<.31)supply(pick(aux,['ledger','survey','catalogue','ivory']),-.064,-.074)
        else paper(-.068,-.076,Math.ceil(fill*9),deck,.85)
      }
      if(fill>.5)accessory(.132,-.117,pick(r,['pad','pot','disk']))
      if(fill>.72)accessory(.133,-.008,'stamp')
    }
  }else if(kind==='cart'){
    const n=fill?Math.ceil(fill*8):0
    for(let j=0;j<n;j++){
      const x=(j%4-1.5)*.11,y=j<4?.26:.15
      drop('bottle',seed(),.098,.092,(j<4?.242:.146)+r()*.064,x,y,.241*disorder,.027*disorder)
    }
  }else{
    const columns=fill>.21||inverted?2:1
    for(let col=0;col<columns;col++){
      const x=columns===1?0:col?.253:-.253
      // Two sealed cases anchor the ceiling shot. The zoom targets a
      // point 53 cm below the tiles, even at the shortest height scale.
      // Keep that point in a solid case rather than between hanging files.
      const y=(r()-.5)*(inverted?.151:.23)*disorder
      const rows=Math.max(inverted?2:1,1+Math.floor(fill*(2+3*r())))
      const width=.397+(inverted?.027:.057)*r(),depth=.307+.049*r()
      let item=deck
      for(let k=0;k<rows;k++){
        const fixed=inverted&&k<2
        const w=width*(.928+.07*r()),d=depth*(.915+.077*r()),h=fixed?.3+.024*r():.277+.047*r()
        const open=!fixed&&k===rows-1&&fill>.27&&r()<.55
        const box=drop(open?'open':'carton',seed(),w,d,h,x,y,
          (inverted?.19:.39)*disorder,(inverted?.027:.058)*disorder,item)
        if(!box)break
        item=box
      }
      if(item!==deck&&item.kind!=='open'&&fill>.53&&r()<.56)paper(x,y,Math.ceil(fill*4),item,.82)
    }
  }
  return layout.items
}

const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0],left=[-1,0,0],right=[1,0,0]
const ink=[.026,.028,.032],graphite=[.052,.051,.041],nickel=[.53,.52,.49],brass=[.411,.241,.077]
const oxblood=[.315,.026,.013],alert=[.509,.048,.016],spruce=[.025,.143,.099],denim=[.036,.084,.173]
const buff=[.652,.467,.236],enamel=[.736,.728,.647]
const covers=[oxblood,spruce,denim,[.183,.223,.118],[.417,.256,.077],[.149,.045,.025],graphite]
const titles=['INDEX','RATES','VOLUME','PERMITS','AUDIT','ROLL','LEDGER','RECORD']
const docket=['RECEIVED','FILE COPY','PENDING','RETURN','VOID','INTERNAL']
const archiveNames=['EXPENSES','REQUESTS','CONTRACTS','ACCOUNTS','PENSIONS','TRANSFER','ARCHIVE','INVOICES']
const narrow={font:'regular',tracking:.05}

// Transform the entire object, including its type, onto a tilted spine or
// a turned carton. XY is centred and Z starts on the supporting surface.
function objectFrame(api,p){
  const {panel,at,dir,rod,vert,quad,tint,letter}=api
  const {x,y,z,c,s}=p
  function rotate([a,b,h]){return [a*c-b*s,a*s+b*c,h]}
  function point([a,b,h]){return [x+a*c-b*s,y+a*s+b*c,z+h]}
  function frame(P,N){
    function face(q,u,v,n,color,m=20){panel(P(q),N(u),N(v),N(n),color,m)}
    function tile(x,y,z,w,d,col,m=20){
      face([x-w*.5,y-d*.5,z],[w,0,0],[0,d,0],up,col,m)
    }
    function label(value,q,n,height,color,width,options={}){
      if(!letter)return
      const axis=options.up||up
      letter(value,at(P(q)),dir(N(n)),height,color,width,{...options,up:dir(N(axis))})
    }
    function card(x,y,z,w,h,col,m=20){
      face([x-w*.5,y,z-h*.5],[w,0,0],[0,0,h],front,col,m)
    }
    function block(x,y,z,w,d,h,col,m=20,ends=3){
      const a=x-w*.5,b=y-d*.5,t=[0,0,h],u=[w,0,0],v=[0,d,0]
      if(ends&1)face([a,b,z+h],u,v,up,col,m)
      if(ends&2)face([a,b,z],u,v,down,scaled(col,.58),m)
      face([a,b,z],u,t,front,col,m)
      face([a,b+d,z],u,t,back,col,m)
      face([a,b,z],v,t,left,col,m)
      face([a+w,b,z],v,t,right,col,m)
    }
    function line(a,b,r,c,m=20,count=7){rod(P(a),P(b),r,c,m,count)}
    function vertex(q,n,u,v,col,m){
      const a=P(q),b=N(n)
      return vert(at(a),dir(b),m,u,v,m===306?col:tint(col,a[2],b,m,a))
    }
    function turning(x,y,profile,col,m=20,segments=12){
      // Alternating radii make a foot ring, a chamfer or the folded-in
      // lip of a tumbler. Keep vertices shared around the circumference.
      let k=0
      for(const [z,r] of profile){
        const prev=profile[Math.max(k-1,0)],next=profile[Math.min(k+1,profile.length-1)]
        const dr=next[1]-prev[1],dz=next[0]-prev[0],inv=1/(Math.hypot(dr,dz)||1)
        for(let i=0;i<=segments;i++){
          const a=tau*i/segments,cs=Math.cos(a),sn=Math.sin(a)
          const id=vertex([x+cs*r,y+sn*r,z],[dz*cs*inv,dz*sn*inv,-dr*inv],i/segments,k/(profile.length-1),col,m)
          if(k&&i)quad(id-segments-2,id-segments-1,id-1,id)
        }
        k++
      }
    }
    function shade(x,y,z,w,d,pad=.026,alpha=.64,round=false){
      // A negative width identifies the rectangular variant of the
      // existing translucent, depth-tested contact pass.
      if(pad<=.0025)return
      const W=w+2*pad,D=d+2*pad
      tile(x,y,z+.00061,W,D,[-pad/W,pad/D,round?-alpha:alpha],15)
    }
    function tilt(X,Y,Z,t){
      const co=Math.cos(t),si=Math.sin(t)
      const rot=([a,b,h])=>[a*co+h*si,b,h*co-a*si]
      return frame(q=>{
        const [u,v,h]=rot(q)
        return P([X+u,Y+v,Z+h])
      },n=>N(rot(n)))
    }
    function swivel(X,Y,t){
      const c=Math.cos(t),s=Math.sin(t)
      const rot=([u,v,h])=>[c*u-s*v,s*u+c*v,h]
      return frame(([u,v,h])=>{
        const [x,y]=rot([u-X,v-Y,0])
        return P([X+x,Y+y,h])
      },n=>N(rot(n)))
    }
    return {face,tile,label,card,block,line,vertex,turning,shade,tilt,swivel,quad}
  }
  return frame(point,rotate)
}

function inventoryLabel(f,x,y,z,w,h,r,paper){
  const {card,label}=f
  const number=String(1000+Math.floor(r()*8900))
  card(x,y,z,w,h,paper,145)
  label(pick(r,archiveNames),[x-.17*w,y-.0006,z+.159*h],front,h*.197,ink,w*.51)
  label('A / '+number,[x-.17*w,y-.0006,z-.16*h],front,h*.18,graphite,w*.465,narrow)
}

function volume(f,w,d,h,paper,r,exposed){
  const {face,tile,label,card}=f,skin=scaled(pick(r,covers),.563+.224*r())
  const lip=.0025,x=w*.5,y=d*.5
  tile(0,0,h,w,d,skin,144)
  face([-x,-y,0],[w,0,0],[0,d,0],down,skin,144)
  for(const k of [-1,1]){
    for(const z of [0,h-lip])face([k*x,-y,z],[0,d,0],[0,0,lip],k<0?left:right,skin,144)
    face([k*(x-.003),-y+.003,lip],[0,d-.007,0],[0,0,h-2*lip],k<0?left:right,paper,143)
  }
  face([-x+.002,y-.003,lip],[w-.004,0,0],[0,0,h-2*lip],back,paper,143)
  card(0,-y,h*.5,w,h,skin,144)
  const stamp=pick(r,[buff,enamel,scaled(paper,.65)])
  for(const s of [-1,1])card(w*.428*s,-y-.0005,h*.5,.002,h-.006,stamp)
  const title=pick(r,titles)
  if(exposed||r()<.32)label(title,[0,-y-.00057,h*.5],front,.0055,stamp,.104,{font:'serif',tracking:.105})
  if(exposed){
    for(const s of [-1,1])tile(0,s*d*.316,h+.00027,w*.706,.00171,stamp)
    label(title,[0,d*.089,h+.00055],up,.013,stamp,w*.68,{up:back,font:'serif',tracking:.086})
    label(String(1979+Math.floor(r()*17)),[0,-d*.136,h+.00057],up,.0078,stamp,w*.32,{up:back,font:'serif'})
  }
}

// Closely spaced volumes lean against a real metal bookend. In a vertical
// cross-section the projected distance between the bottom contact points
// is thickness/cos(angle). Both cloth covers touch without interpenetration.
function library(f,p,paper,disorder,r,printed){
  const {w,d,h}=p,stop=w*.5-.007
  const tilt=r()>.24?.347*disorder:0,s=Math.sin(tilt),c=Math.cos(tilt)
  const maxH=h-.019
  f.block(stop+.002,0,0,.004,.139,h*.963,graphite,40)
  f.block(stop-.041,0,0,.087,.139,.002,graphite,40)
  let x=stop
  const uniform=r()>.71,match=pick(r,covers)
  for(let i=0;i<16;i++){
    const t=.019+r()*.025,height=maxH*(uniform?.96:.81+.19*r())
    if(!i)x-=s*height
    const length=d*(.76+.177*r()),Y=disorder*.009*(r()-.5)
    if(x-t/c<-w*.5+.001)break
    const color=uniform?match:pick(r,covers),top=height-.002
    // The thin steel foot lives below the whole row. Extend a nearly black
    // leather mat to the left so all corners have the same support level.
    const book=f.tilt(x-.5*t*c,Y,.002+s*.5*t,tilt)
    const y=-length*.5
    book.face([-t*.5,length*.5-.003,.003],[t,0,0],[0,0,height-.006],back,paper,143)
    book.tile(0,.001,top,t-.004,length-.006,paper,143)
    book.card(0,y,height*.5,t,height,color,144)
    for(const k of [-1,1]){
      book.face([k*t*.5,y,0],[0,length,0],[0,0,height],k>0?right:left,color,144)
      book.tile(k*(t*.5-.001),0,height,.002,length,color)
    }
    if(printed&&(uniform||r()<.48)){
      const a=.5*t-.002,dz=Math.min(.119,height*.52)
      paperPrint(book,'tab'+(i+p.seed)%6,[-a,y-.00051,height*.633-.5*dz],[2*a,0,0],[0,0,dz],front)
      book.card(0,y-.00054,height*.19,t-.004,.0035,scaled(buff,.92))
    }else if(uniform||r()<.32){
      book.card(0,y-.00044,height*.64,t-.004,height*.26,scaled(paper,.89))
      book.label(String(1+i),[0,y-.00085,height*.673],front,.0094,ink,t-.007)
      book.card(0,y-.00084,height*.559,t-.005,.009,oxblood)
    }else{
      const gold=scaled(buff,.92+.49*r())
      for(const k of [.13,.76,.799])book.card(0,y-.00046,height*k,t-.002,.0027,gold)
      const title=pick(r,titles)
      book.label(title,[0,y-.0005,height*.461],front,.006,gold,height*.43,{up:right,font:'serif'})
    }
    x-=t/c
  }
  if(x<stop-.087)f.block((x+stop-.087)*.5,0,0,stop-.087-x,.139,.002,graphite,149)
}

function documentPile(f,p,paper,r,firstSheet){
  const {w,d,h}=p,folder=p.kind==='folder'
  const {block,tile,label}=f
  const jacket=pick(r,[buff,scaled(buff,.82),[.362,.422,.284],[.534,.456,.146],[.228,.333,.369]])
  const sheet=scaled(paper,.892+.108*r()),form=firstSheet||r()>.32
  if(folder){
    block(0,0,0,w,d,.0013,jacket,140,2)
    block(0,0,.0013,w-.012,d-.019,h-.0026,sheet,143,0)
    block(0,-.004,h-.0013,w,d-.008,.0013,jacket,140,1)
    block(-w*.5+.001,0,.0013,.002,d-.016,h-.0026,jacket,140,0)
    if(firstSheet){
      tile(-.018,d*.217,h+.00043,w*.512,.033,sheet,145)
      label(pick(r,docket),[-.018-w*.079,d*.217,h+.00086],up,.009,graphite,w*.25,{up:back})
    }
  }else{
    block(0,0,0,w,d,h,sheet,143,2)
    tile(0,0,h,w,d,sheet,form?142:20)
    if(firstSheet&&form){
      label(pick(r,['Requisition','File Copy','Overtime','Office use only']),[0,d*.411,h+.00045],up,.012,ink,w*.8,{font:'serif',up:back})
      if(r()<.74)label(pick(r,docket),[w*.218,d*.239,h+.00052],up,.009,oxblood,w*.301,{up:back})
    }
  }
}

function carton(f,p,paper,fill,disorder,r,age,printed){
  const {w,d,h}=p,open=p.kind==='open'
  const {tile,card,block,face,line,vertex,quad,label}=f
  const kraft=r()<.281?scaled(paper,.646+.157*r()):scaled([.496,.329-.062*age,.153-.028*age],.685+.355*r())
  const seam=scaled(kraft,.621),rim=scaled(kraft,1.187)
  const half=w*.5,deep=d*.5,X=half-.007,Y=deep-.006
  const lid=open?.692*h:h-.041
  // The cut-out goes through the front face. The dark recess has thickness
  // and a folded lip under the fingers. Four arcs round the punched corners.
  const height=lid*.739,l=.058,k=.016
  face([-X,-Y,0],[0,2*Y,0],[0,0,lid],left,kraft,140)
  face([X,-Y,0],[0,2*Y,0],[0,0,lid],right,kraft,140)
  face([-X,Y,0],[2*X,0,0],[0,0,lid],back,kraft,140)
  face([-X,-Y,0],[2*X,0,0],[0,2*Y,0],down,seam,140)
  card(0,-Y,(height-k)*.5,2*X,height-k,kraft,140)
  card(0,-Y,(height+k+lid)*.5,2*X,lid-height-k,kraft,140)
  card(0,-Y+.009,height,l*2+.036,.055,ink)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const a=i/5*Math.PI-Math.PI*.5,v=(l+k*Math.cos(a))*s,z=height+k*Math.sin(a)
      const id=vertex([X*s,-Y,z],front,s<0?0:1,z/lid,kraft,140)
      vertex([v,-Y,z],front,.5+v/(2*X),z/lid,kraft,140)
      vertex([v,-Y+.009,z],[-s*Math.cos(a),0,-Math.sin(a)],1,z/lid,seam,140)
      if(i){
        quad(id-3,id-2,id,id+1)
        quad(id-2,id-1,id+1,id+2)
      }
    }
  }
  for(const s of [-1,1])face([-l,-Y,height+k*s],[l*2,0,0],[0,.009,0],s<0?up:down,s<0?rim:seam)
  card(0,-Y-.00065,height-k-.003,.12,.005,rim)
  const side=pick(r,[-1,1])
  if(printed)paperPrint(f,'case'+p.seed%6,[-side*w*.149-.092,-Y-.00058,lid*.306-.035],[.184,0,0],[0,0,.07],front)
  else inventoryLabel(f,-side*w*.149,-Y-.00058,lid*.306,.167,.071,r,paper)
  if(r()<.59){
    const stamp=pick(r,[oxblood,denim,ink])
    card(side*w*.282,-Y-.00061,.313*lid,.078,.042,stamp)
    label(pick(r,['COPY','HOLD','B17','94','LOT']),[side*w*.282,-Y-.00124,.313*lid],front,.014,paper,.058)
  }
  if(open){
    // Paper folders hang by their long edges between two rolled top rails.
    // The highest cards project above the box but stay inside its envelope.
    tile(0,0,lid*.724,2*X,2*Y,scaled(kraft,.428))
    for(const s of [-1,1]){
      block(0,s*(Y-.003),lid-.007,2*X,.007,.01,rim,140)
      block(s*(X-.003),0,lid-.007,.007,2*Y-.014,.01,rim,140)
      face([-X+.005,s*(Y-.007),lid*.724],[2*X-.01,0,0],[0,0,lid*.276],s>0?front:back,seam)
      face([s*(X-.005),-Y+.007,lid*.724],[0,2*Y-.014,0],[0,0,lid*.276],s>0?left:right,seam)
      line([s*(X-.015),-Y+.006,lid-.005],[s*(X-.015),Y-.006,lid-.005],.0025,nickel,43,5)
    }
    const count=Math.floor(5+11*fill),step=(d-.059)/count
    for(let j=0;j<count;j++){
      const H=h*(.84+.083*r()),D=-Y+.031+j*step+disorder*.003*r()
      const tabX=([-.26,0,.26][j%3]+.042*(r()-.5)*disorder)*w
      const color=pick(r,[buff,scaled(buff,.728),[.356,.395,.224],scaled(paper,.71)])
      const W=2*X-.042-r()*.012
      card(0,D,(H+.75*lid)*.5,W,H-.75*lid,color)
      card(tabX,D,H+.008,.079,.016,color)
      card(tabX,D-.00063,H+.009,.071,.011,paper)
      card(tabX-.007,D-.00115,H+.009,.022+r()*.02,.002,ink)
      tile(0,D+step*.351,H-.007,W-.006,.67*step,scaled(paper,.91),143)
      for(const s of [-1,1])face([s*(W-.006)*.5,D,H-.04],[0,.67*step,0],[0,0,.033],s<0?left:right,paper,143)
    }
  }else{
    block(0,0,lid-.005,w-.005,d-.005,.006,seam,140)
    block(0,0,lid+.001,w,d,h-lid-.005,scaled(kraft,.938),140,0)
    block(0,0,h-.004,w,d,.003,rim,140,0)
    tile(0,0,h-.001,w,d,rim,140)
    const tape=r()<.45?scaled(kraft,1.289):[.586,.378,.179]
    const tx=(r()-.5)*.064*disorder
    tile(tx,0,h,.055,d,tape,141)
    for(const s of [-1,1]){
      const normal=s<0?front:back
      face([tx-.0275,s*deep,h-.04],[.055,0,0],[0,0,.04],normal,tape,141)
      face([tx-.0275,s*(Y+.0003),lid-.021],[.055,0,0],[0,s*.006, .021],normal,tape,141)
    }
    if(r()<.62){
      if(printed)paperPrint(f,'parcel',[-w*.171,.021-d*.231,h-.00015],[0,d*.462,0],[-w*.238,0,0],up)
      else tile(-w*.283,.021,h-.00015,w*.197,d*.432,scaled(paper,.936),145)
    }
  }
  // Ordinal and two orientation arrows on the third visible face.
  const short=String(10+Math.floor(87*r()))
  for(const side of [-1,1]){
    const x=side*(X+.00071)
    const n=side<0?left:right
    label(short,[x,0,.424*lid],n,.046,scaled(ink,1.6),.097)
    for(const q of [-1,1])face([x,q*.057,.21*lid],[0,.004,0],[0,0,lid*.46],n,scaled(ink,1.6))
  }
}

function stationery(f,p,paper,r,cleanliness,printed){
  const {h,kind}=p
  const {block,turning,label,line}=f
  if(kind==='mug'||kind==='pot')catchall(f,p,paper,r,cleanliness)
  else if(kind!=='bottle')desktopTool(f,p,paper,r,printed)
  else{
    const body=pick(r,[enamel,buff,[.273,.512,.552],[.355,.461,.216],scaled(paper,.942)])
    const cap=pick(r,[oxblood,denim,graphite,spruce])
    const r0=.031+r()*.008,z=h-.046
    turning(0,0,[[0,r0*.92],[.008,r0],[z*.78,r0],[z-.024,r0],[z-.008,r0*.8],[z,.014],[z+.011,.014]],body,148,11)
    const trigger=h>.215&&r()<.52
    if(trigger){
      turning(0,0,[[z+.009,.016],[z+.018,.016],[z+.022,0]],enamel,40,9)
      block(-.009,0,z+.017,.066,.029,.019,cap,148)
      block(.028,0,z+.015,.014,.026,.021,graphite,148)
      line([.014,0,z+.022],[.033,0,z-.013],.005,graphite,148,5)
    }else{
      turning(0,0,[[z+.01,.017],[z+.012,.018],[z+.029,.018],[z+.032,.016],[z+.033,0]],cap,40,9)
    }
    turning(0,0,[[z*.155,r0+.0007],[z*.658,r0+.0007]],scaled(paper,.92),20,11)
    turning(0,0,[[z*.29,r0+.0014],[z*.461,r0+.0014]],cap,20,11)
    label(pick(r,['RINSE','WAX','SOFT','SOAP']),[0,-r0-.0018,z*.37],front,.0082,paper,.037)
    label(pick(r,['1 L','F-3','05','10%']),[0,-r0-.0018,z*.566],front,.0061,ink,.028,narrow)
  }
}

function stockPiece(f,p,paper,profile,r,fill,printed,first=true,free=true){
  const {kind,w,d,h}=p
  const {disorder=.48,cleanliness=.59,age=.41}=profile
  if(kind==='book'){
    if(printed&&first&&r()<.48)printStock(f,{...p,kind:r()<.5?'survey':'ledger'},paper,r)
    else volume(f,w,d,h,paper,r,first)
  }
  else if(kind==='row')library(f,p,paper,disorder,r,printed)
  else if(kind==='folder'||kind==='form'){
    if(printed)paperwork(f,p,paper,r,first,free)
    else documentPile(f,p,paper,r,first)
  }else if(kind==='key')taggedKey(f,p,r)
  else if(kind==='carton'||kind==='box'||kind==='open')carton(f,p,paper,fill,disorder,r,age,printed)
  else if(kind==='tray')trays(f,p,paper,r,disorder)
  else if(kind==='accordion')expandingFile(f,p,paper,r)
  else if(['catalogue','spread','ledger','survey','ream','ivory','folders','clips','staples','pencils'].includes(kind))printStock(f,p,paper,r)
  else stationery(f,p,paper,r,cleanliness,printed)
}

// Solver envelopes include protruding parts. The hard shadow belongs to
// the foot, including the two welded runners beneath a loaded letter tray.
const foot={
  calendar:[.156,.096,.014],stapler:[.136,.041,.013],stamp:[.061,.032,.011],
  disk:[.087,.089,.006],tape:[.113,.046,.014],pencil:[.152,.008,.004]
}
function stockContact(f,p,pad,alpha=.61){
  const {kind,w,d,h}=p
  if(kind==='key')return keyContact(f,pad)
  if(kind==='pot'||kind==='mug'||kind==='bottle'){
    f.shade(kind==='mug'?-.016:0,0,0,.073,.073,pad*.688,.49,true)
  }else if(kind==='tray'){
    const X=.5*w-.005
    f.shade(0,0,0,w-.035,d-.04,pad,.346)
    for(const k of [-1,1])f.shade(k*X,0,0,.005,d-.058,Math.min(pad,.007),.534)
  }else if(kind==='pad'){
    f.shade(0,0,0,p.sole-.002,.082,Math.min(pad,.011),.448)
  }else if(foot[kind]){
    const [W,D,margin]=foot[kind]
    f.shade(0,0,0,W,D,Math.min(margin,pad),.468)
  }else f.shade(0,0,0,w,d,pad,h<.01?.41:alpha)
}

// Place an independent list of already supported pieces. This deliberately
// takes the normal build API, so a custom office can supply its own table,
// shelf or uneven pile. Origins are centres of bottom faces. Optional axes
// are world-space [right, back, up]. Otherwise a uses the prop convention.
export function officeStock(room,api,items){
  const profile=room.profile||{}
  const age=profile.age??.36,clutter=profile.clutter??.6
  const paper=[.86,.825-.14*age,.73-.25*age]
  const {vert,quad,tube,light,face,letter}=api
  for(const [j,item] of items.entries()){
    const {x,y,z=0,a=0,kind,shade=0,art}=item
    const [w,d,h]=officeSizes[kind]
    const c=Math.cos(a),s=Math.sin(a)
    const [U,V,N]=item.axes||[[c,-s,0],[s,c,0],up]
    const W=(item.w??w)/w,D=(item.d??d)/d,H=(item.h??h)/h
    const seed=(item.seed??hash(room.seed^j))>>>0
    const rot=(u,v,t)=>[U[0]*u+V[0]*v+N[0]*t,U[1]*u+V[1]*v+N[1]*t,U[2]*u+V[2]*v+N[2]*t]
    const dir=([u,v,t])=>rot(u,v,t)
    const scale=([u,v,t])=>rot(W*u,D*v,H*t)
    const at=q=>{const [u,v,t]=scale(q);return [x+u,y+v,z+t]}
    const centre=at([0,0,.573*h])
    const cache=new Map()
    const sample=light(...at([0,0,Math.max(h,.062)]),up)
    function tint(color,height,n,m){
      if(m===15&&color[0]<0)return color
      const k=Math.round(n[0]*2)*25+Math.round(n[1]*2)*5+Math.round(n[2]*2)
      let env=cache.get(k)
      if(!env){
        const local=light(...centre,dir(n))
        env=local.map((v,i)=>.784*v+.216*sample[i])
        if(local.banks)env.banks=local.banks.map((v,i)=>
          (.784*local[1]*v+.216*sample[1]*sample.banks[i])/(env[1]+.00001))
        cache.set(k,env)
      }
      const result=color.map((v,i)=>v*env[i]*(item.gain??1))
      if(env.banks)result.banks=env.banks
      return result
    }
    const panel=(p,u,v,n,color,m)=>face(at(p),scale(u),scale(v),dir(n),m,3,tint(color,p[2],n,m))
    const rod=(a,b,r,col,m,count)=>tube(at(a),at(b),r*Math.min(W,D,H),m,tint(col,a[2],up,m),count)
    const p={kind,seed,art,mark:item.mark,w,d,h,x:0,y:0,z:0,c:1,s:0}
    const f=objectFrame({at,dir,tint,panel,rod,vert,quad,letter},p)
    stockPiece(f,p,paper,profile,stream(seed),clutter,true,item.exposed!==false,item.free===true)
    if(shade)stockContact(f,p,shade,.48)
  }
}

export function drawContents(room,prop,api,top){
  const {variant:v={},type}=prop
  const {disorder=.48,clutter}=room.profile||{}
  const {paper,style}=api,fill=clutter===0?0:v.fullness??api.fill
  const printed=officeKinds.includes(room.kind),brief=officeBrief(room,prop)
  const items=settleContents(type,v.seed??room.seed,fill,disorder,{top,inverted:prop.upside,printed,brief})
  for(const p of items){
    const f=objectFrame(api,p),r=stream(p.seed),{kind,w,d,h}=p
    const exposed=!items.some(q=>q.on===p.index)
    if(kind==='blotter')padFrame(f,p,scaled(pick(r,[spruce,oxblood,denim,graphite]),.478))
    else if(kind==='lamp')readingLamp(f,lampOn(prop),style,.042+.16*style)
    else stockPiece(f,p,paper,room.profile||{},r,fill,printed,
      exposed||items.some(q=>q.on===p.index&&(q.kind==='pencil'||q.kind==='key')),exposed)
    if(kind==='carton'||kind==='open'){
      f.shade(0,0,0,w-.014,d-.012,p.on<0?.069:.021,p.on<0?.68:.53)
    }else if(kind!=='lamp'&&kind!=='blotter'){
      // Stop the soft fringe before a tabletop edge or it would hang
      // in empty air beyond the support.
      const support=p.on>=0?items[p.on]:type==='desk'?{x:0,y:0,w:1.217,d:.656,c:1,s:0}:
        type==='files'?{x:0,y:.05,w:.491,d:.617,c:1,s:0}:{x:0,y:.198,w:.532,d:.311,c:1,s:0}
      const u=p.x-support.x,v=p.y-support.y
      const edgeX=support.w*.5-sizeOn(p,support.c,support.s)-Math.abs(u*support.c+v*support.s)
      const edgeY=support.d*.5-sizeOn(p,-support.s,support.c)-Math.abs(v*support.c-u*support.s)
      const pad=Math.min(.036,.607*edgeX,.607*edgeY,.007+.48*h)
      stockContact(f,p,pad)
    }
  }
}

// A tapered injection-moulded pail. The rolled edge turns back into a
// second skin and the surface of the water lies below the return. The
// mop strings bend over that same lip before separating into damp loops.
export function washCart(prop,api,bucket,cleanliness){
  const r=stream((prop.variant?.seed||0)^0x6821a6)
  const f=objectFrame(api,{x:0,y:-.176,z:.168,c:1,s:0})
  const {vertex,quad,tile,block,line,card,label,face}=f
  const shade=scaled(bucket,.418),light=scaled(bucket,1.14),metal=[.342,.359,.358]
  const dark=[.036,.041,.039],wet=[.046,.065,.059],amber=[.512,.343,.193]
  const rings=[
    [0,.16,.154,.038,bucket],[.012,.173,.166,.037,bucket],[.272,.21,.194,.04,bucket],
    [.277,.219,.203,.045,light],[.285,.223,.207,.048,light],[.303,.223,.207,.048,bucket],
    [.313,.217,.202,.043,light],[.316,.206,.191,.042,light],
    [.308,.2,.186,.038,shade],[.131,.181,.166,.035,shade]
  ]
  const Y=(k,j)=>{
    const [z,w,d,a]=rings[k],s=Math.floor(j%20/5)
    const v=(s+j%5/4)*Math.PI*.5,c=Math.cos(v),b=Math.sin(v)
    return {p:[(s===3||s===0?1:-1)*(w-a)+a*c,(s<2?1:-1)*(d-a)+a*b,z],c,b}
  }
  for(let i=0;i<rings.length;i++)for(let j=0;j<=20;j++){
    const {p,c,b}=Y(i,j),pre=Y(Math.max(i-1,0),j).p,post=Y(Math.min(i+1,rings.length-1),j).p
    const dz=post[2]-pre[2],dr=(post[0]-pre[0])*c+(post[1]-pre[1])*b
    const g=1/(Math.hypot(dr,dz)||1)
    const id=vertex(p,[dz*c*g,dz*b*g,-dr*g],j/20,i/9,rings[i][4],148)
    if(i&&j)quad(id-22,id-21,id-1,id)
  }
  const water=scaled(wet,.42+.98*cleanliness)
  const level=.212+.039*r()
  for(let j=0;j<20;j++){
    const disk=(k,m)=>{
      const {p}=Y(8,k)
      return vertex([p[0]*m,p[1]*m,level],up,.5+p[0]*2,.5+p[1]*2,water,148)
    }
    const a=vertex([0,0,level],up,.5,.5,water,148)
    quad(a,disk(j,.974),a,disk(j+1,.974))
  }
  // Loop handle hangs in front. Mark the side lugs and hinge centres.
  for(const s of [-1,1]){
    line([.20*s,.004,.253],[.228*s,.004,.253],.018,light,148,9)
    line([.214*s,.004,.253],[.23*s,.004,.253],.007,nickel,43,9)
    let prev=[.225*s,.004,.253]
    for(const q of [[.224*s,-.138,.19],[.217*s,-.178,.174],[.197*s,-.202,.166],[.158*s,-.212,.163],[.067*s,-.212,.163]]){
      line(prev,q,.0034,metal,43);prev=q
    }
  }
  line([-.07,-.212,.163],[.07,-.212,.163],.009,graphite,40,9)
  // Sticker follows the taper rather than floating in front of it.
  face([-.093,-.175,.071],[.186,0,0],[0,-.011,.068],[0,-.989,-.143],enamel,20)
  face([-.091,-.183,.114],[.182,0,0],[0,-.004,.022],[0,-.989,-.143],alert,20)
  label('CAUTION',[0,-.1863,.124],[0,-.989,-.143],.0145,enamel,.115)
  label('WET FLOOR',[0,-.1803,.092],[0,-.989,-.143],.016,graphite,.132)
  // Galvanised wringer with hollow strainer, rolled cheeks and a hinged
  // lever. Leave small gaps in the basket to cast narrow stripes.
  block(0,.098,.308,.342,.174,.017,shade,40)
  for(const s of [-1,1]){
    block(.16*s,.089,.322,.016,.18,.184,bucket,40)
    block(.16*s,.089,.504,.023,.185,.014,light,40)
    line([.165*s,.094,.405],[.18*s,.094,.405],.018,nickel,43)
  }
  block(0,.169,.328,.315,.012,.175,shade,40)
  block(0,.081,.331,.312,.013,.147,dark,40)
  line([-.15,.106,.467],[.15,.106,.467],.019,metal,43)
  block(0,-.002,.325,.322,.012,.023,light,40)
  block(0,-.002,.474,.334,.016,.031,bucket,40)
  for(let i=-6;i<=6;i++){
    block(i*.024,-.002,.347,.012,.012,.13,bucket,40)
  }
  line([.168,.101,.409],[.244,.087,.634],.012,metal,43)
  line([.244,.087,.634],[.255,.067,.732],.012,metal,43)
  line([.255,.067,.732],[.255,.043,.866],.019,dark,40,10)
  // Enamel ferrule, hardwood staff and ferrule stitching.
  const base=[-.101,-.112,.347],tip=[-.317,.056,1.476]
  const mid=t=>base.map((v,i)=>v+(tip[i]-v)*t)
  line(base,tip,.0147,amber,29,12)
  line(mid(.892),tip,.0175,oxblood,148,10)
  line([-.095,-.123,.32],mid(.041),.026,metal,43,10)
  line([-.153,-.139,.325],[-.038,-.139,.325],.014,shade,40,9)
  for(let k=0;k<16;k++){
    const x=-.096+.0075*(k-7.5),bend=.016*(r()-.5),coil=.022*(r()-.5)
    const yarn=scaled(api.paper,.446+.303*r()+.146*cleanliness)
    const points=[[x,-.137,.326],[x+bend,-.172,.331+r()*.009],
      [x+coil,-.206,.315+r()*.014],[x+coil*1.6,-.221,.282-.012*r()],
      [x+coil*1.63,-.223,.191+.047*r()],[x+coil*1.6+.008,-.222,.207+.049*r()]]
    for(let i=1;i<points.length;i++)line(points[i-1],points[i],.005+.0017*r(),i<4?yarn:scaled(yarn,.7),30,5)
  }
}
