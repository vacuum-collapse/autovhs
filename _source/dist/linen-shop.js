import {washPrint} from './wash-print.js'
import {display} from './wash-room.js'
import {fixtures} from './linen-stock.js'
import {dyeBook} from './dyes.js'

const up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
const metal=[.831,.843,.833],enamel=[.513,.556,.492],blue=[.075,.169,.29]
const dark=[.023,.024,.022],gold=[.603,.377,.051]
export function tableTools(api){
  const light=(x,y,z,n,c,g=1)=>{
    const l=api.light(x,y,z,n),rgb=c.map((v,i)=>g*v*(.041+1.079*l[i]))
    rgb.banks=l.banks
    return rgb
  }
  const pad=(x,y,z,w,d,h,c,m=20,n=front,g=1)=>{
    // Sampling inside a deep jamb blackens every part of it. Follow the
    // folded surface all the way around the member instead.
    if(Math.max(w,d,h)>.28){
      const size=[w,d,h]
      for(let i=0;i<3;i++)for(const s of [-1,1]){
        const norm=[0,0,0],p=[x-w*.5,y-d*.5,z-h*.5],u=[0,0,0],v=[0,0,0],q=[x,y,z]
        norm[i]=s;q[i]+=size[i]*.5*s
        if(s>0)p[i]+=size[i]
        u[(i+1)%3]=size[(i+1)%3];v[(i+2)%3]=size[(i+2)%3]
        api.face(p,u,v,norm,m,3,light(...q,norm,c,g))
      }
    }else{
      const v=light(x+n[0]*w*.51,y+n[1]*d*.51,z+n[2]*h*.51,n,c,g)
      api.box(x-w*.5,y-d*.5,z-h*.5,x+w*.5,y+d*.5,z+h*.5,m,3,v)
      if(z+h*.5>=2.759)api.face([x-w*.5,y-d*.5,z+h*.5],[w,0,0],[0,d,0],up,m,3,v)
    }
  }
  const rod=(a,b,r,c=metal,m=865,N=10,n=front)=>{
    const q=a.map((v,i)=>(v+b[i])*.5)
    api.tube(a,b,r,m,light(...q,n,c),N)
  }
  const shade=(x,y,w,d,z=.003)=>{
    api.face([x-w*.5,y-d*.5,z],[w,0,0],[0,d,0],up,15,4,dark)
  }
  const print=(key,x,y,z,w,h,m=600)=>{
    washPrint(api,key,[x-.5*w,y,z-.5*h],w,h,front,api.light(x,y,z,front),m)
  }
  return {pad,rod,light,shade,print}
}
export function finishingShop(room,api){
  const c=room.custom,annex=c.annex,p=room.profile
  const tools=tableTools(api),{pad,rod,light,shade,print}=tools
  const tone=dyeBook[p.hue]
  const steel=tone&&p.colour>.37?tone[2]:blue
  for(const bay of annex.bays){
    const {lo,hi,A,B,Y,D,H,w,a,beam,tall}=bay
    const width=hi-lo,span=(lo+hi)*.5
    api.face([lo-.02,A,0],[width+.04,0,0],[0,D,0],up,109,.195)
    api.face([lo-.02,A,H],[width+.04,0,0],[0,D,0],down,2,.341)
    // The soffit has its own pitch. The ribs end against a stanchion
    // and angle foot, with a folded steel knee at both bearings.
    for(let i=0;i<4;i++){
      const y=A+(i+.5)*D/4
      pad(span,y,H-.044,width,.133,.087,enamel,40,down)
      if(!tall)continue
      pad(span,y,H-.04-.5*(beam-.06),width,.034,beam-.06,steel,40,down)
      pad(span,y,H-beam+.02,width,.164,.022,steel,40,down)
      for(const s of [-1,1]){
        const x=s<0?lo+.085:hi-.085
        pad(x,y,(H-beam+.015)*.5,.143,.178,H-beam+.015,steel,40,[-s,0,0])
        pad(x,y,.19,.169,.207,.38,dark,42)
        rod([x,y,H-.642],[x-s*.548,y,H-.18],.049,steel,40,6)
      }
    }
    for(let i=0;i<=Math.floor(width/1.26);i++){
      const x=lo+(i+.16)*1.26
      if(x<hi)pad(x,Y,H-.012,.032,D-.19,.021,metal,43,down)
    }
    for(const s of [-1,1]){
      const x=a+s*(w+.037)
      pad(x,A,1.128,.104,.294,2.25,steel,40)
      pad(x,A,1.101,.129,.312,.676,metal,43)
      for(const u of [-1,1])pad(x+u*.039,A-.16,1.103,.009,.009,.591,metal,43)
    }
    pad(a,A,2.269,w*2+.217,.302,.093,steel,40)
    pad(a,A,.003,w*2,.24,.006,metal,43)
    // Twin buffer rails at the height of the cart rims. The gap at each
    // opening allows a loaded cage to turn through the doorway.
    for(const s of [-1,1]){
      const x=s>0?hi-.238:lo+.238
      const start=A+.159,end=B-.165
      for(const h of [.236,.751]){
        rod([x,start,h],[x,end,h],.034,h>.5?metal:steel,h>.5?865:867,9,[-s,0,0])
        for(let i=0;i<4;i++){
          const y=A+(i+.5)*D/4
          pad(x+s*.067,y,h,.122,.061,.084,steel,40)
          pad(x,y,h,.089,.056,.091,metal,43)
        }
      }
    }
    if(bay.i>0){
      const label=bay.i%2?'washClean':'washUsed'
      display(api,label,a,A-.109,2.446,front,.93,.232)
    }
    if(tall){
      // A raw metal exhaust runs high along the processing floor.
      const x=bay.air,z=H-.396
      const count=Math.ceil(D/1.43)
      for(let j=0;j<count;j++){
        const y=A+D*j/count
        rod([x,y,z],[x,y+D/count,z],.178,metal,874,18,down)
        rod([x,y+.018,z],[x,y+.069,z],.188,metal,43,16,down)
      }
      for(const m of [.29,.73]){
        const y=A+D*m
        pad(x,y,z-.193,.434,.075,.038,metal,43)
        for(const s of [-1,1])rod([x+s*.201,y,z-.191],[x+s*.201,y,H],.012,metal,43,7)
      }
    }
    for(const q of bay.fixtures){
      const {x,y,z,e,tint}=q
      if(tall)for(const d of [-.582,.582]){
        rod([x+d,y,H-.015],[x+d,y,z+.046],.007,metal,43,6)
      }
      pad(x,y,z+.036,1.448,.263,.071,enamel,867,down)
      pad(x,y,z-.013,1.389,.217,.037,dark,20,down)
      for(const s of [-1,1]){
        const c=y+s*.058
        api.tube([x-.673,c,z-.048],[x+.673,c,z-.048],.027,e?875:867,tint.map(v=>v*(e?.944:.091)),10)
        pad(x+.68*s,y,z-.016,.028,.218,.088,enamel,867,down)
      }
    }
    if(bay.bags.length){
      const y=Y+bay.line,z=H-.593
      pad(span,y,z,width,.045,.107,metal,43,down)
      for(const t of [-1,1])pad(span,y,z+t*.047,width,.128,.018,metal,865,down)
      for(let x=lo+.203;x<hi;x+=2.478){
        rod([x,y,z],[x,y,H-.012],.017,metal,43,8)
        pad(x,y,z+.069,.101,.174,.017,metal,43,down)
      }
      for(const bag of bay.bags)sling(api,bag,tools)
    }
    // A band of safety paint only where a trolley enters a working aisle.
    const empty=bay.plants.filter(p=>Math.abs(p.x-bay.c)>1.95)
    for(const q of empty){
      const s=Math.sign(q.x-bay.c)
      const x=q.x-1.153*s,b=q.y-q.ry-.121
      const line=(u,y,w,d)=>api.face([u,y,.002],[w,0,0],[0,d,0],up,876,.61,light(u,y,.02,up,gold))
      line(x-.033,b,.066,2*q.ry+.242)
      line(x+.033*s,b,s*.388,.066)
      line(x+.033*s,b+q.ry*2+.176,s*.387,.066)
    }
    fixtures(room,api,bay,tools,steel)
    // The operator rounds the backs of machines as often as the fronts.
    // Levers and wall instructions face the working alley.
    const S=bay.b-span<-.26?1:-1
    const px=bay.b+S*2.013
    if(px>lo+.42&&px<hi-.42&&bay.i%2===1){
      display(api,bay.i%4===1?'washTrade':'washSort',px,B-.109,1.576,front,.543,.813,true)
    }
    if(Math.abs(bay.b-lo)>2.38&&bay.i%2===0)
      display(api,bay.i===0?'washSafe':'washHouse',lo+1.141,B-.109,1.69,front,.598,.897,true)
  }
  for(const s of [-1,1]){
    const x=room.exit+s*1.294
    pad(x,annex.end,1.135,.098,.261,2.27,steel,40)
    pad(x,annex.end,1.005,.122,.284,.606,metal,865)
  }
  pad(room.exit,annex.end,2.281,2.684,.272,.091,steel,40)
  display(api,'washLinen',room.exit,annex.end-.109,2.493,front,1.21,.302)
}
function sling(api,bag,t){
  const {pad,rod,light,shade,print}=t
  const {x,y,z,width,depth,seed,length:d,mobile}=bag
  const phase=seed*.149,u=width*.5,w=depth*.5
  const dye=bag.letter===17?[.059,.118,.218]:seed%4===0?[.068,.137,.157]:[.518,.531,.476]
  const N=26
  // The neck is pinched at a short yoke. Two webbing tapes carry
  // the mass from below. The fill line sags to one side between them.
  const path=[
    [0,.121,.046,.68],[.063,.147,.036,.84],[.122,.236,.071,.76],
    [.218,.496,.076,.99],[.301,.722,.051,.83],[.377,.884,.044,.878],
    [.474,.957,.061,.861],[.549,.871,.054,.691],[.615,.946,.066,1],[.731,.916,.046,.856],
    [.801,.982,.042,.86],[.877,.847,.057,.754],[.924,.587,.037,.66],
    [.938,.456,.034,.544],[.947,.351,.022,.384],[.968,.422,.04,.68],[.985,.376,.029,.639],
    [1,.027,.002,.381]
  ]
  function shape(v,i,over=0){
    const [f,r,p]=path[i]
    const b=r+p*(Math.sin(7*v+phase+4*f)+.616*Math.sin(11*v-.736*phase+f))+over
    const pull=Math.sin(Math.PI*f)*.058
    const warp=.019*r*Math.cos(v+2*phase)+.013*r*Math.sin(5*v+phase)
    return [x+u*b*Math.cos(v)+pull*Math.sin(phase),y+w*b*Math.sin(v)+pull*Math.cos(phase),z-.137-f*d+warp]
  }
  function draw(){
    pad(x,y,z-.074,.116,.159,.124,metal,43)
    rod([x,y-.113,z-.063],[x,y+.113,z-.063],.036,dark,43,9)
    rod([x,y,z-.055],[x,y,z-.194],.043,metal,43)
    for(let i=0;i<path.length;i++){
      const [f,r,a,shade]=path[i],m=mobile?869:872
      const l=path[Math.max(0,i-1)],h=path[Math.min(path.length-1,i+1)]
      const vertical=(h[1]-l[1])*.42/(h[0]-l[0])
      for(let j=0;j<=N;j++){
        const v=j*2*Math.PI/N,q=shape(v,i)
        const t=v+.262*Math.sin(7*v+phase+f),n=[Math.cos(t),Math.sin(t),vertical],len=Math.hypot(...n)
        const norm=n.map(v=>v/len)
        const id=api.vert(q,norm,m,j/N,f,light(...q,norm,dye,shade))
        if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
      }
    }
    const web=bag.letter===17?[.318,.302,.216]:blue
    for(const v of [-1.026,-2.152,1.027,2.139]){
      const n=[Math.cos(v),Math.sin(v),0]
      for(let j=0;j<path.length;j++)for(const s of [-1,1]){
        const q=shape(v+s*.09,j,.026)
        const id=api.vert(q,n,mobile?869:872,.217,path[j][0],light(...q,n,web))
        if(s===1&&j)api.quad(id-3,id-2,id-1,id)
      }
    }
    const side=shape(-Math.PI*.5,10,.013)
    const U=side[0],Y=side[1]-.016,Z=side[2]+.051
    pad(U,Y,Z,.138,.024,.153,inkTone,20)
    print('washID'+bag.letter,U,Y-.014,Z,.127,.127,mobile?871:601)
    rod([U-.039,Y,Z+.066],[x,y-w*.858,z-.69*d],.004,metal,43,5)
    rod([U+.039,Y,Z+.066],[x,y-w*.858,z-.69*d],.004,metal,43,5)
  }
  const inkTone=dark
  if(mobile)api.articulate(draw,(v,i)=>{
    const m=v[i+6]
    if(m===43||m===20)v[i+6]=868
  })
  else draw()
  shade(x,y,width*1.683,depth*1.59)
}
export const slingVS=`
  if((kind==868||kind==869||kind==871)&&encounter<1500.)
    P.x+=1.17*(smoothstep(-.534,.534,sin(seconds*.3141593))-.5);
`
export const shopFS=`
  }else if(kind==868){
    c=vec3(.39+.61*max(0.,n.z));
    highlight(reflect(-v,n),.094,.51);
  }else if(kind==869||kind==872){
    float fold=cos(44.*uv.x+2.6*uv.y);
    fold+=.68*sin(39.*uv.y+4.*sin(18.*uv.x)+2.4*sin(11.*uv.y));
    float knot=tex(carpet,uv*vec2(1.44,.78)).g;
    c=vec3(.574+.74*knot-.127*finish.r+.093*fold);
    c+=.079*pow(1.-facing,3.);
    float seam=line(uv.y-.319,.011)+line(uv.y-.914,.007);
    c*=1.-.42*seam;
  }else if(kind==870){
    vec3 fold=texture(printed,uv).rgb;
    float nap=tex(carpet,plane*1.31).g;
    c=pow(fold,vec3(2.24))*(.84+.263*nap-.163*finish.r);
    c+=vec3(.084,.079,.084)*pow(1.-facing,3.);
  }else if(kind==871){
    c=.011+pow(texture(printed,uv).rgb,vec3(2.16));
    highlight(reflect(-v,n),.134,.13);
  }else if(kind==874){
    vec3 ray=reflect(-v,n);
    float rib=line(fract(uv.y*46.+2.*uv.x)-.5,.091);
    c=vec3(.48+.23*ray.z-.19*rib+.174*finish.g);
    highlight(ray,.143+.041*finish.b,.519);
  }else if(kind==875){
    c=vec3(2.918,3.346,2.48)*(.65+.44*facing);
  }else if(kind==876){
    float scuff=tex(patina,plane*1.824).g;
    c=vec3(.896+.18*finish.b-.862*abrasion*smoothstep(.57,.84,scuff));
    highlight(reflect(-v,n),.116,.132);
  }else if(kind==873){
    // Crumpled sheeting. Read the grain across the fold with the cloth
    // normal, so it catches the side of the light in a steel cage.
    vec3 warp=tex(patina,uv*vec2(.57,.33)+plane*.19);
    float pill=tex(carpet,plane*1.249).g;
    float crease=sin(21.*uv.x+2.18*uv.y+warp.r*3.);
    c=vec3((.573+.42*warp.g+.293*pill)*(1.-.19*finish.r)+.098*crease);
    c+=.174*pow(1.-facing,3.);
  }else if(kind==877){
    vec3 ray=reflect(-v,n);
    float oxide=tex(wear,plane*vec2(.957,2.079)).g;
    float sky=smoothstep(-.19,.376,ray.z);
    c=mix(vec3(.172,.201,.166),vec3(.657,.678,.587),sky);
    c*=.661+.626*oxide-.194*finish.r;
    c+=.107*(1.-smoothstep(.0,.181,abs(ray.z-.13)));
    highlight(ray,.099+.121*finish.r,.783);
  }else if(kind==878){
    // Cool painted sheet metal has a fine orange peel. Small oxidised
    // points concentrate along turned edges and scuffed lower panels.
    vec2 p=plane*vec2(4.349,5.17);
    vec3 coat=tex(plaster,p);
    float dust=tex(patina,plane*1.671).r;
    float rim=max(box.x,box.y);
    float lift=.257*smoothstep(.43,.5,rim)+.118*lower;
    float chip=smoothstep(.738,.96,coat.r*.449+dust*.387+lift+finish.r*.267)*abrasion;
    c=vec3(.832+.206*coat.g+.073*finish.g-.063*finish.r);
    c=mix(c,vec3(.389,.254,.141),chip);
    vec3 r=reflect(-v,normalize(n+.022*(coat-.5)));
    highlight(r,.129+.059*upkeep.z,.511*(1.-chip));
    spec+=vec3(.041,.052,.059)*pow(1.-facing,3.)*smoothstep(.017,.19,irradiance.g);
  }else if(kind==879){
    vec3 warp=tex(carpet,uv*vec2(1.71,.576));
    float seam=line(uv.y-.068,.006)+line(uv.y-.927,.009);
    float hem=line(uv.x-.041,.014)+line(uv.x-.964,.014);
    c=vec3(.58+.61*warp.g+.258*finish.g-.081*finish.r-.227*seam-.182*hem);
    c+=.083*pow(1.-facing,2.);
    highlight(reflect(-v,n),.224,.052);
`
