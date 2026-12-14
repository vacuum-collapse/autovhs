// The last metre of the lamp cord. A short loose loop reaches a moulded
// plug or a cream multiway strip by the rear leg of the writing desk.
const Z=[0,0,1]
const black=[.023,.022,.021],rubber=[.058,.048,.036]
const cord=[.112,.094,.067],ivory=[.612,.566,.461],brass=[.56,.379,.161]
const paper=[.721,.694,.606],fibre=[.359,.226,.103],blue=[.091,.139,.184]
const tau=Math.PI*2,sin=Math.sin
const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)}
function lampLead(o,d,powered){
  const k=d.detail?8:6
  const dx=.039*(d.roll(29)-.5)
  const x=.021+dx,v=.413+.032*(d.roll(146)-.5)
  const blackFlex=d.roll(28)>.23?black:cord
  const path=[[-.428,.226,.751],[-.434,.26,.747],[-.441,.302,.746],
    [-.446,.321,.746],[-.45,.332,.742],[-.451,.337,.733],
    [-.449,.341,.687],[-.413,.369,.426],[-.378,.396,.211],
    [-.348,v,.082],[-.331,v+.011,.042],[-.302,v+.023,.016],
    [-.265,v+.031,.006],[-.226,v+.032,.005]]
  if(powered){
    const first=x-.089
    path.push([-.181,v+.024,.008],[-.151,v+.016,.031],
      [first-.053,v+.009,.071],[first-.029,v+.004,.089],
      [first-.012,v,.091],[first,v,.084],[first,v,.061])
    o.foot(x,v,.26,.054,.038)
    o.board(x,v,.001,.268,.056,.031,523,ivory,.004,.006)
    o.strip(x,v-.0283,.009,.256,.0009,.0017,523,rubber,11)
    o.strip(x+.103,v,.032,.018,.024,.004,523,rubber,24)
    o.plate([x+.103,v,.0363],[.012,0,0],[0,.018,0],523,[.473,.033,.014],Z)
    for(let i=1;i<7;i++){
      const a=first+i*.028
      for(const s of [-1,1])o.plate([a+.0064*s,v+.003,.03238],
        [.00184,0,0],[0,.0073,0],523,black,Z,.66)
      o.plate([a,v-.008,.03238],[.0054,0,0],[0,.0054,0],526,black,Z,.47,1)
    }
    o.board(first,v,.031,.026,.031,.028,523,blackFlex,.004,.006)
    o.turned([first,v,.056],Z,[[0,.009,-.15,.643],[.004,.008,.213,.928],
      [.012,.006,.527,.869]],523,rubber,k)
    // The heavier lead returns to a flush plate under the kneehole.
    const end=.153
    const flex=[[x+.126,v,.017],[x+.154,v,.014],[x+.194,v-.019,.007],
      [x+.207,v-.049,.006],[x+.201,v-.091,.006],[x+.164,v-.142,.006],
      [end+.014,.239,.01],[end,.212,.018],[end,.192,.019]]
    const lead=[flex[0]]
    // Round the kinks without lifting the relaxed stretch off the floor.
    for(let i=1;i<flex.length;i++){
      const a=flex[i-1],b=flex[i]
      for(const f of [.251,.749])lead.push(a.map((q,j)=>q+(b[j]-q)*f))
    }
    lead.push(flex.at(-1))
    o.pipe(lead,.0048,523,ivory,k)
    o.turned([end,.186,.0021],Z,[[0,.032,-.128,.617],[.004,.032,.481,.86],
      [.006,.029,1.52,1]],525,brass,12)
    o.board(end,.19,.0081,.029,.03,.021,523,rubber,.003,.004)
  }else{
    path.push([-.14,v+.036,.005],[-.063,v+.015,.005],[.016,v,.009],[x+.044,v,.012])
    const a=x+.057
    o.foot(a,v,.041,.028,.025)
    o.board(a,v,.001,.042,.029,.022,523,blackFlex,.004,.005)
    for(const s of [-1,1]){
      o.strip(a+.029,v+s*.0064,.007,.018,.0018,.0068,525,brass)
      o.strip(a,v+s*.0145,.004,.027,.001,.013,523,rubber,19)
    }
  }
  o.pipe(path,.0038,523,blackFlex,k)
}

export function wastePlan(d){
  if(d.files||d.fill<.19||d.roll(805)>.89*d.fill)return null
  const x=d.twin?.051:.324+.017*d.roll(194)
  const y=.061-.079*d.disorder*d.roll(381)
  const type=d.family==='oak'||d.queen?'rush':
    d.family==='walnut'||d.family==='tanker'?'mesh':'moulded'
  const radius=.106+.011*d.roll(378)
  const height=.271+.046*d.roll(472)
  return {x,y,radius,height,type,count:Math.floor(4.91*d.fill*d.disorder)}
}

// A hollow rim and a solid lower pan support the crossed strips of
// an expanded-metal basket. Its holes remain open from either side.
function wire(o,d,p){
  const {x,y,radius:r,height:h}=p
  const n=d.detail?27:17,k=d.detail?6:4,turn=d.detail?.383:.312
  o.turned([x,y,.001],Z,[[0,.079,-1.27,.477],[.005,.086,-.14,.716],
    [.017,.087,.83,.91],[.015,.082,1.557,.71]],523,rubber,16)
  o.turned([x,y,h],Z,[[-.009,r-.003,-.73,.618],[-.006,r+.002,-.1,.843],
    [0,r+.001,.613,.979],[.001,r-.003,1.52,.94],[-.006,r-.005,2.857,.76]],
    523,rubber,18,false)
  for(const s of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<=k;j++){
    const t=j/k,z=.014+(h-.019)*t,R=.084+(r-.087)*t
    const angle=tau*(i/n+s*t*turn)
    const a=Math.cos(angle),b=Math.sin(angle)
    let id
    for(const side of [-1,1]){
      const w=.00156*side
      const normal=unit([a-.193*b*side,b+.193*a*side,-.144])
      id=o.put([x+R*a-b*w,y+R*b+a*w,z],normal,523,black,t,side,.627+.34*t)
    }
    if(j)o.quad(id-3,id-2,id-1,id)
  }
}

function round(o,d,p){
  const {x,y,radius:r,height:h,type}=p
  const rush=type==='rush',n=d.detail?20:14
  const base=rush?.091:.084
  const coat=rush?fibre:d.roll(621)<.42?blue:rubber
  const rows=[[.011,base+.001,-.07,.711],[h-.016,r-.005,.01,.931],
    [h-.013,r-.001,-.46,.936],[h-.007,r,.36,.991],[h,r-.001,1.067,1],
    [h,r-.006,2.111,.936],[h-.008,r-.009,3.01,.813],[.014,base-.004,3.174,.438]]
  o.turned([x,y,.001],Z,[[0,base-.009,-.923,.43],[.004,base,-.19,.581],
    [.013,base+.001,1.51,.691]],523,coat,n)
  for(let i=0;i<rows.length;i++){
    const [z,radius,a,gain]=rows[i]
    for(let j=0;j<=n;j++){
      const t=tau*j/n,u=Math.cos(t),v=Math.sin(t)
      const normal=[u*Math.cos(a),v*Math.cos(a),Math.sin(a)]
      const id=o.put([x+u*radius,y+v*radius,z],normal,rush?528:529,coat,j/n,z,gain)
      if(i&&j)o.quad(id-n-2,id-n-1,id-1,id)
    }
  }
}

function scrap(o,d,g,x,y,z,r,h){
  const n=6
  const card=g%3===0?[.623,.536,.403]:paper
  for(let i=0;i<4;i++){
    const angle=d.roll(g+488)*tau+i*(.29+.338*d.roll(97+g))
    const dz=[-1,-.28,.51,1][i]
    let first
    for(let j=0;j<n;j++){
      const t=angle+tau*j/n,a=Math.cos(t),b=Math.sin(t)
      const k=d.roll(391+g*43+i*n+j)
      const span=(i===0||i===3?.317:.62)+k*.316
      const lev=dz+(k-.617)*(i===0||i===3?.0:.287)
      const twist=.44*(d.roll(g+552)-.5)
      const p=[x+r*(span*a+lev*twist),y+r*(span*b-.14*lev),z+h*lev]
      const normal=unit([a+sin(k*19)*.642,b+sin(k*11)*.713,lev])
      const id=o.put(p,normal,527,card,j/n,i/3,.444+.42*k)
      if(!j)first=id
    }
    if(i)o.ring(first,n)
    if(i===0||i===3)o.close(first,n)
  }
}

function waste(o,d,p){
  const {x,y,radius:r,height:h,count}=p
  o.foot(x,y,.147,.147,.05)
  if(p.type==='mesh')wire(o,d,p)
  else round(o,d,p)
  // Two crushed slips on the floor, then the others supported in pairs.
  // Leave the rear of the basket free for a folded form leaning on its rim.
  const settled=[.015,.015],v=[-.014,-.021]
  for(let i=0;i<count;i++){
    const slot=i%2
    const radius=.024+.005*d.roll(251+i)
    const s=slot?1:-1
    const half=.019+.019*d.roll(991+i)
    v[slot]+=(d.roll(993+i)-.5)*.009
    scrap(o,d,i,x+s*(.031-.003*d.roll(393+i)),y+v[slot],settled[slot]+half,radius,half)
    settled[slot]+=2*half
  }
  if(!count)return
  const base=.04,reach=r-.031
  for(let j=0;j<=5;j++){
    const t=j/5,z=.015+(h-.019)*t
    const u=.016*Math.sin(t*7.31+.3),v=base+(reach-base)*t
    for(let i=0;i<=3;i++){
      const a=i/3-.5
      const point=[x+u+.093*a,y+v+.007*Math.cos(t*9.3+a*8),z-.009*a*t]
      const normal=unit([.114*Math.sin(i*1.7),-1,.287*Math.cos(t*6.1)])
      const id=o.put(point,normal,142,paper,i/3,t,.437+.372*t)
      if(i&&j)o.quad(id-5,id-4,id-1,id)
    }
  }
}

export function underDesk(o,d,powered){
  lampLead(o,d,powered)
  const bin=wastePlan(d)
  if(bin)waste(o,d,bin)
}

export const deskFloorShader=`
  }else if(kind==528){
    vec2 weave=uv*vec2(37.,142.);
    vec2 visible=1.-smoothstep(vec2(.121),vec2(.676),fwidth(weave));
    vec2 crossReed=cos(weave*6.283)*visible;
    float over=step(.5,fract((floor(weave.x)+floor(weave.y))*.5));
    float straw=mix(crossReed.y,crossReed.x,over);
    vec3 husk=tex(patina,plane*vec2(.483,2.971));
    c=vec3(.764+.387*husk.g+.161*husk.b+.22*straw);
    c*=1.-.19*soil*finish.r;
    highlight(reflect(-v,n),.288,.057);
  }else if(kind==529){
    vec3 dye=tex(patina,plane*1.76);
    float drag=1.-smoothstep(.0,.121,uv.y);
    float scuff=smoothstep(.33,.742,dye.r+.381*finish.b)*upkeep.z;
    c=vec3(.784+.341*dye.g+.216*scuff+.556*drag*scuff);
    c*=1.-.19*muck;
    highlight(reflect(-v,n),.186+.132*scuff,.119*smoothstep(.008,.123,L.r));
`
