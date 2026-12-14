// Cased reading light. Model the dark outer glass, white lining and
// cavity separately. Bearings and chain belong to the socket assembly.
import {fitting} from './domestic.js'

const tau=2*Math.PI
const gold=[.651,.436,.154],satin=[.713,.638,.493]
const ebony=[.023,.022,.019],ceramic=[.721,.687,.601]
const green=[.009,.367,.081],honey=[.763,.358,.082],opal=[.657,.723,.682]
const scale=(c,k)=>c.map(x=>x*k)

export const bankerShader=`
  }else if(kind==306||kind==307){
    // Thick coloured glass over opal. The tube runs off-centre from the
    // side socket. Absorption increases at grazing angles and at the rim.
    vec3 ray=reflect(-v,n);
    float lit=kind==306?1.:0.;
    float depth=.199+.801*pow(facing,.62);
    float rim=1.-smoothstep(.0,.109,uv.y);
    float puddle=1.-smoothstep(.06,.232,abs(uv.x-.872));
    vec2 delta=(uv-vec2(.274,.364))*vec2(3.21,1.77);
    float tube=exp(-dot(delta,delta));
    vec3 swab=tex(patina,uv*vec2(.63,.258)+vec2(.214,.303));
    float dust=soil*(.37*swab.r+.117*max(0.,n.z))+.29*finish.r;
    float surface=.89+.16*swab.b+.078*swab.g;
    float scuff=smoothstep(.57,.881,swab.r)*abrasion;
    float ends=smoothstep(.367,.495,box.x);
    float cavity=ends*(1.-smoothstep(.0,.326,abs(uv.y-.399)));
    float core=.694+2.42*tube-.232*puddle-.21*rim;
    core*=1.-.49*ends-.31*cavity;
    core*=1.-.263*smoothstep(.694,1.,uv.y);
    c=vec3(depth*surface*(1.-dust)*mix(.82,core,lit));
    spec=lit*vec3(.917,1.23,.797)*pow(tube,4.)*depth*(1.-ends);
    spec+=vec3(.034,.079,.062)*pow(tube,2.)*depth*lit;
    float glint=pow(1.-facing,3.)+pow(max(0.,dot(ray,vec3(.129,-.91,.394))),64.);
    float highlightBar=pow(max(0.,ray.z),24.)*(1.-smoothstep(.13,.25,abs(ray.y)));
    spec+=(vec3(.231,.256,.281)*glint+vec3(.146,.152,.147)*highlightBar)*(1.-dust);
    spec+=vec3(.16,.12,.064)*rim*lit*(1.-smoothstep(.0,.026,uv.y));
    highlight(ray,.032+.128*dust+.037*scuff,.57+.341*glint);
`

// A rounded rectangular mould, swept over the arched glass. The corners
// become tighter at the crown. Each section is height, X/Y radii, fillet.
const hood=[
  [-.035,.112,.064,.019],[-.033,.114,.066,.021],[-.028,.114,.066,.021],
  [-.008,.113,.065,.021],[.014,.112,.061,.021],[.032,.111,.055,.021],
  [.047,.108,.045,.02],[.057,.105,.032,.018],[.062,.101,.017,.013],
  [.064,.095,.006,.005],[.065,.089,0,0]
]

export function readingLamp(f,on=true,style=.4,slant=.08){
  const {shade,turning,line,vertex,quad}=f
  const metal=style<.744?gold:satin,finish=300
  const glass=style<.62?green:style<.807?honey:opal
  // Spun brass over a weighted felt-backed base. Relief at the rear
  // lines up with the cord leaving the other side of the writing desk.
  shade(0,.006,0,.177,.177,.031,.74,true)
  turning(0,.006,[[0,.079],[.002,.087],[.005,.087],[.008,.082]],ebony,20,20)
  turning(0,.006,[[.005,.087],[.007,.09],[.011,.09],[.014,.087],
    [.015,.084],[.016,.08],[.02,.08],[.023,.078],[.025,.072],[.029,.046],
    [.032,.04],[.033,.036],[.036,.036],[.038,.033],[.04,.028],
    [.045,.024],[.054,.018],[.061,.014]],metal,finish,24)
  line([0,.086,.011],[0,.098,.009],.006,ebony,20,7)
  turning(0,.006,[[.059,.014],[.062,.016],[.065,.016],[.068,.011],
    [.075,.009],[.136,.009],[.206,.009],[.259,.009],[.265,.011],
    [.267,.014],[.27,.014],[.271,.011],[.277,.01],[.279,.014],
    [.284,.017],[.289,.015],[.294,.009],[.295,0]],metal,finish,14)
  const Y=-.014,Z=.353
  const c=Math.cos(slant),s=Math.sin(slant)
  const spin=([x,y,z])=>[x,y*c-z*s,z*c+y*s]
  const at=q=>{const [x,y,z]=spin(q);return [x,y+Y,z+Z]}

  function part(x1,x2,d,z,r,col,m,steps=9){
    // Turn the socket and the matching swivel about the glass axis.
    const flip=Math.sign(x2-x1)
    const length=Math.abs(x2-x1),edge=Math.min(length*.24,r*.34)
    const profile=[[0,r*.68],[edge,r],[length-edge,r],[length,r*.73],[length,0]]
    for(let i=0;i<profile.length;i++){
      const [x,w]=profile[i]
      const [a,b]=profile[Math.max(0,i-1)],[A,B]=profile[Math.min(i+1,profile.length-1)]
      const inv=1/Math.hypot(A-a,B-b)
      for(let j=0;j<=steps;j++){
        const theta=j*tau/steps,C=Math.cos(theta),S=Math.sin(theta)
        const p=at([x1+flip*x,d+C*w,z+S*w])
        const n=spin([(b-B)*inv*flip,C*(A-a)*inv,S*(A-a)*inv])
        const id=vertex(p,n,j/steps,i/(profile.length-1),col,m)
        if(i&&j)quad(id-steps-2,id-steps-1,id-1,id)
      }
    }
  }

  for(const k of [-1,1]){
    let a=[0,.006,.284]
    for(const b of [[.072*k,.006,.284],[.097*k,.005,.285],[.109*k,.001,.288],
      [.118*k,-.004,.296],[.122*k,-.009,.307],[.123*k,Y,.319],[.123*k,Y,Z]]){
      line(a,b,.0051,metal,finish,7);a=b
    }
    part(.107*k,.12*k,0,0,.0165,ebony,20)
    part(.113*k,.126*k,0,0,.014,metal,finish,11)
    part(.124*k,.132*k,0,0,.01,metal,finish,10)
    part(.13*k,.135*k,0,0,.0056,metal,finish,8)
    line(at([.1352*k,-.003,0]),at([.1352*k,.003,0]),.00076,ebony,20,4)
  }
  // Heat at the centre of a tubular bulb fades towards the socket.
  part(.109,.063,0,-.002,.021,ceramic,148,12)
  part(.072,.048,0,-.002,.018,metal,finish,11)
  part(.054,-.082,0,-.002,.017,on?[5.61,4.59,2.77]:ceramic,on?21:148,12)
  part(-.079,-.093,0,-.002,.014,on?[4.78,4.02,2.61]:ceramic,on?21:148,12)

  const steps=4,M=4*(steps+1)
  for(const inner of [false,true]){
    const inset=inner?.0035:0
    const m=inner?(on?21:148):(on?306:307)
    const col=inner?(on?[2.36,1.843,1.183]:ceramic):on?glass:scale(glass,.42)
    for(let i=0;i<hood.length;i++){
      const [z,w,d,r]=hood[i]
      const [a,b,q]=hood[Math.max(0,i-1)],[A,B,Q]=hood[Math.min(i+1,hood.length-1)]
      for(let j=0;j<=M;j++){
        const k=j%M,corner=Math.floor(k/(steps+1))
        const theta=(corner+k%(steps+1)/steps)*tau*.25
        const nx=Math.cos(theta),ny=Math.sin(theta)
        const nxz=(b-B)*Math.abs(nx)+(q-Q)*Math.abs(ny)
        const g=(inner?-1:1)/Math.hypot(A-a,nxz)
        const n=spin([nx*(A-a)*g,ny*(A-a)*g,nxz*g])
        const R=Math.max(0,r-inset)
        const x=(corner===0||corner===3?1:-1)*(w-r)+R*nx
        const y=(corner<2?1:-1)*(d-r)+R*ny
        const p=at([x,y,z-inset*Math.max(0,z/.065)])
        const id=vertex(p,n,x/.228+.5,(z+.035)*10,col,m)
        if(i&&j)quad(id-M-2,id-M-1,id-1,id)
      }
    }
  }
  // Polished return where the opal layer meets the emerald shell.
  for(let j=0;j<=M;j++){
    const k=j%M,corner=Math.floor(k/(steps+1)),theta=(corner+k%(steps+1)/steps)*tau*.25
    const nx=Math.cos(theta),ny=Math.sin(theta)
    for(const R of [.0155,.019]){
      const x=(corner===0||corner===3?.093:-.093)+R*nx
      const y=(corner<2?.045:-.045)+R*ny
      const id=vertex(at([x,y,-.035]),spin([0,0,-1]),j/M,0,on?[1.57,1.246,.828]:ceramic,on?21:148)
      if(R===.019&&j)quad(id-3,id-2,id-1,id)
    }
  }
  const [x,y,z]=at([.08,-.013,-.012])
  const chain=[]
  for(let i=0;i<25;i++){
    const h=z-.158+i*.00631
    chain.push([h,.00075],[h+.0023,.00181],[h+.0042,.00161])
  }
  turning(x,y,chain,metal,finish,4)
  turning(x,y,[[z-.174,0],[z-.173,.004],[z-.171,.005],[z-.168,.004],
    [z-.163,.0024],[z-.161,.0037],[z-.158,.0037],[z-.156,.001]],metal,finish,8)
}

// Direct room variant for the Parisian office. The same coordinates also
// work inside a desktop's turned, scaled or inverted local frame.
export function bureauLamp(api,x,y,z,slant=.08){
  const o=fitting(api,x,y,0,-1,z)
  const rev=([x,y,z])=>[x,-y,z]
  const f={
    shade(x,y,z,w,d,pad,alpha){
      const W=w+2*pad,D=d+2*pad
      api.face(o.at(x-W/2,-y+D/2,z+.00075),[W,0,0],[0,D,0],[0,0,1],15,4,[-pad/W,pad/D,-alpha])
    },
    turning(x,y,shape,c,m,N){o.turn(x,-y,0,shape.map(([h,r])=>[r,h]),c,m,N)},
    line(a,b,r,c,m,N){o.bar(rev(a),rev(b),r,c,m,N)},
    vertex(q,n,u,v,c,m){
      if(m===306)return api.vert(o.pos(rev(q)),o.vec(rev(n)),m,u,v,c)
      return o.put(rev(q),rev(n),c,m,u,v)
    },
    quad:o.quad
  }
  readingLamp(f,true,.4,slant)
}
