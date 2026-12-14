// An iron lift fitted between two former offices. The slotted shoes,
// trolley, needle and descending cabin have no shared transform except
// the clock at the landing. The frame around the wire is fixed.
import {raised} from './enfilade-level.js'

const {PI:pi,sin,cos,hypot}=Math
const black=[.023,.022,.021],steel=[.043,.038,.033]
const brass=[.529,.307,.083],dulled=[.217,.106,.033]
const ivory=[.711,.685,.553],letter=[.031,.021,.015]
const walnut=[.159,.061,.027],caramel=[.226,.099,.037],claret=[.274,.027,.014]
const strip=[[0,0],[.004,.009,.73],[.014,.011,1.34],[.022,.008,.91],[.037,.003,.61]]
const lip=[[0,0],[.004,.006],[.013,.002,1.2]]
const up=[0,0,1],front=[0,1,0],right=[1,0,0],left=[-1,0,0]

function disc(o,u,d,z,r,col,m=182,n=16,slope=.16){
  for(let i=0;i<=n;i++){
    const a=2*pi*i/n,c=cos(a),s=sin(a)
    for(let k=0;k<2;k++){
      const v=o.put([u+k*c*r,d,z+k*s*r],[c*slope,1,s*slope],col,m,.984+.163*s,i/n,k)
      if(i&&k)o.quad(v-3,v-2,v-1,v)
    }
  }
}

function hoop(o,u,d,z,r,w,b,col,m=182,n=22){
  for(let i=0;i<=n;i++){
    const a=i*2*pi/n,c=cos(a),s=sin(a)
    for(let j=0;j<=2;j++){
      const v=o.put([u+c*(r+(j-1)*w),d+(j===1?b:0),z+s*(r+(j-1)*w)],
        [(j-1)*c,.643,(j-1)*s],col,m,.847+.236*s)
      if(i&&j)o.quad(v-4,v-3,v-1,v)
    }
  }
}

function rod(o,a,b,w,col,m=182){
  const u=b[0]-a[0],z=b[2]-a[2],r=w/(2*hypot(u,z))
  for(let i=0;i<2;i++){
    const p=i?b:a
    for(let j=-1;j<=1;j++){
      const v=o.put([p[0]+r*j*z,p[1]-(j===0?0:w*.298),p[2]-r*j*u],
        [j*z*r/w,1,-j*u*r/w],col,m,1-.207*j)
      if(i&&j>-1)o.quad(v-4,v-3,v-1,v)
    }
  }
}

// A round-ended chased brass bezel standing proud of each post.
function station(o,k,active){
  const z=2.424,r=.226
  disc(o,0,.071,z,r+.023,black,820,36)
  hoop(o,0,.077,z,r+.012,.011,.019,dulled,182,36)
  disc(o,0,.086,z,r,active?ivory:dulled,active?179:182,38)
  hoop(o,0,.087,z,r-.003,.009,.013,brass,182,44)
  if(active){
    for(let j=0;j<6;j++){
      const a=-1.24+.496*j,c=sin(a),s=cos(a)
      o.word(String(j+1),.177*c,.088,z+.177*s,.048,letter,.056)
      rod(o,[.128*c,.09,z+.128*s],[.141*c,.09,z+.141*s],.005,black,820)
    }
    for(let i=0;i<25;i++){
      const a=i/24*2.694-1.347,c=sin(a),s=cos(a)
      rod(o,[.206*c,.089,z+.206*s],[.211*c,.089,z+.211*s],.003,black,820)
    }
    const a=-.744,c=sin(a),s=cos(a)
    const p=(u,v)=>[v*c+u*s,.107,z+v*s-u*c]
    rod(k,p(0,-.061),p(0,.132),.012,claret,812)
    const tip=k.put(p(0,.152),front,claret,812)
    const l=k.put(p(-.024,.084),front,claret,812)
    const r=k.put(p(.024,.084),front,claret,812)
    k.quad(l,r,tip,tip)
    disc(o,0,.113,z,.032,dulled,182,18)
    hoop(o,0,.114,z,.023,.004,.003,brass,182,20)
    o.word('ÉTAGE',0,.089,z-.118,.026,letter,.182)
  }else{
    o.word('4',0,.087,z+.047,.178,ivory,.178)
    o.word('PERSONNES',0,.087,z-.106,.03,ivory,.282)
  }
  for(const s of [-1,1]){
    let p=[s*.807,.061,2.218]
    for(let k=1;k<=12;k++){
      const t=k/12
      const next=[s*(.807-.736*t),.061,2.218+.391*t*t*(3-2*t)]
      rod(o,p,next,.023,brass);p=next
    }
    let a
    for(let i=0;i<17;i++){
      const t=i/16,r=.098-.077*t
      const q=[s*(.568+r*cos(2*t*pi*1.217+1.123)),.065,2.293+r*sin(2*t*pi*1.217+1.123)]
      if(a)rod(o,a,q,.014,dulled)
      a=q
    }
  }
}

function button(o,second,moving){
  const u=.684,z=1.197
  o.box(u,.059,z,.125,.041,.203,dulled,182)
  o.panel(u,.082,z-.09,.113,.18,black,820)
  o.word('APPEL',u,.083,z+.061,.018,ivory,.097)
  o.frame(u,.083,z-.09,.112,.179,[[0,0],[.003,.004,1.09],[.006,0]],brass,182)
  disc(o,u,.084,z,.042,brass)
  hoop(o,u,.09,z,.036,.006,.003,dulled)
  disc(o,u,.096,z,.029,second&&!moving?black:ivory,179)
  disc(o,u,.086,z-.063,.008,brass,182,9)
  if(!second){
    o.box(u,.063,1.618,.139,.026,.188,brass,182)
    o.panel(u,.077,1.532,.129,.171,[.476,.318,.158],179)
    o.word('4 PERS.',u,.078,1.655,.022,black,.107)
    o.word('300 KG',u,.078,1.615,.018,black,.093)
    o.word('V. 65',u,.078,1.576,.011,black,.058)
    for(const s of [-1,1])disc(o,u,.08,1.617+s*.07,.004,black,820,6)
  }
}

function cageGate(o,k,live,travel){
  const metal=live?810:820,trim=live?810:182
  for(let j=0;j<=15;j++){
    const u=-.5775+j*.077
    travel(1-j/15,0)
    // Each upright has two edges, a shallow channel and a shoe.
    const corners=[[-.009,.013,.59],[-.008,.027,1.02],[0,.026,.6],[.008,.027,1.02],[.009,.013,.56]]
    for(let i=0;i<2;i++)for(let a=0;a<5;a++){
      const [x,y,t]=corners[a]
      const v=k.put([u+x,y,i?2.089:.042],[a<2?-.917:a>2?.917:0,.836,0],black,metal,t)
      if(i&&a)k.quad(v-6,v-5,v-1,v)
    }
    if(j%2===0||j===15)for(const z of [.064,2.059]){
      k.box(u,.015,z,.031,.042,.054,steel,metal)
    }
    if(!j||j===15)continue
    for(const z of [.316,.811,1.306,1.801]){
      for(const s of [-1,1]){
        const v=live?811:820
        const d=s<0?.034:.046
        const dx=.077,dz=.152
        for(let i=-1;i<=1;i+=2){
          travel(1-(i+j)/15,i*s)
          for(const h of [-1,1]){
            const a=k.put([u+dx*i+h*.0061,d,z+i*s*dz-h*s*.0031],
              [h*.451,1,-h*s*.178],steel,v,1+h*.22)
            if(h===1&&i===1)k.quad(a-3,a-2,a-1,a)
          }
        }
      }
      travel(1-j/15,live?1:0)
      disc(k,u,.048,z,.009,brass,trim,6)
    }
  }
  travel(1,1)
  k.box(-.591,.063,1.076,.042,.05,2.028,dulled,trim)
  k.box(-.598,.095,1.095,.071,.016,.321,brass,trim)
  k.box(-.583,.175,1.095,.027,.034,.213,dulled,trim)
  for(const s of [-1,1]){
    k.box(-.588,.137,1.095+.109*s,.034,.102,.027,brass,trim)
    k.box(-.588,.114,1.095+.109*s,.049,.027,.039,dulled,trim)
    k.box(-.583,.175,1.095+.081*s,.037,.041,.018,brass,trim)
    disc(k,-.601,.105,1.097+.138*s,.009,black,metal,8)
  }
  if(live){
    o.box(-.631,.058,1.083,.037,.03,.184,black,820)
    o.box(-.636,.083,1.083,.035,.025,.146,brass,182)
  }
}

function arch(o,z,col,body,trim){
  for(let i=0;i<=28;i++){
    const t=pi*i/28,x=cos(t),y=sin(t)
    for(let j=0;j<=3;j++){
      const p=[.671*x,-.132,z+(j===0?0:.24*y)]
      if(j===2)p[1]=-.142
      if(j===3)p[1]=-1.493
      const n=j<2?front:[.59*x,0,y+.016]
      const v=o.put(p,n,col,body,1+.178*y)
      if(i&&j&&j!==2)o.quad(v-7,v-6,v-1,v)
    }
    const a=o.put([.673*x,-.125,z+.239*y],front,dulled,trim)
    o.put([.671*x,-.124,z+.223*y],front,brass,trim)
    if(i)o.quad(a-6,a-5,a,a+1)
  }
}

function cabin(at,shop,p,landing,level){
  // The diffuser goes up with the car. Compute its footprint here,
  // in car space, so it leaves no light behind in the empty shaft.
  const api={...at,light(x,y,z,n,...args){
    const L=at.light(x,y,z,n,...args)
    const X=p.x-x,Y=p.y+.807-y,Z=2.044-z
    const d=X*X+Y*Y+Z*Z
    const t=1/Math.sqrt(d+.138)
    const angle=Math.max(0,X*n[0]+Y*n[1]+Z*n[2])*t
    const down=Math.max(0,Z)*t
    const k=level*(.048+1.527*down*(.04+angle)/(.42+d))
    return [L[0]+1.234*k,L[1]+.943*k,L[2]+.638*k]
  }}
  const live=p.moving
  const body=live?813:821,trim=live?814:182,glass=live?815:822
  const carpet=live?817:823
  const o=shop(api,p.x,p.y)
  o.box(0,-.807,.041,1.377,1.392,.066,walnut,body,.571)
  const rug=landing.carpet>.791?[.054,.076,.057]:[.105,.018,.012]
  o.plane([-.619,-1.419,.076],[1.238,0,0],[0,1.244,0],up,rug,carpet,.296)
  o.box(0,-.149,.066,1.287,.068,.025,brass,trim)
  o.box(0,-.797,2.141,1.377,1.374,.107,caramel,body,.419)
  o.box(0,-1.485,1.071,1.359,.066,2.029,walnut,body,.314)
  o.frame(0,-1.45,.816,1.161,1.129,strip,caramel,body)
  o.frame(0,-1.439,.861,1.084,1.043,lip,brass,trim)
  o.panel(0,-1.445,.873,1.058,1.018,ivory,glass,.432)
  o.box(0,-1.422,.818,1.24,.076,.044,caramel,body)
  for(const s of [-1,1]){
    o.frame(s*.31,-1.449,.214,.513,.483,strip,caramel,body)
    o.box(s*.66,-.827,1.077,.056,1.33,2.016,walnut,body,.454)
    o.box(s*.589,-.151,1.057,.112,.098,2.072,caramel,body,.564)
    o.box(s*.536,-.136,1.064,.023,.077,2.061,brass,trim)
    const side=shop(api,p.x+s*.629,p.y+.804,-s,0)
    side.frame(0,.002,.818,1.121,1.117,strip,walnut,body)
    side.panel(0,.003,.855,1.047,1.046,[.097,.087,.063],glass,.475)
    side.frame(0,.002,.187,1.108,.55,strip,walnut,body)
    side.box(0,.062,.957,.951,.028,.026,brass,trim)
    for(const j of [-1,1])side.box(j*.461,.04,.953,.054,.072,.054,dulled,trim)
  }
  o.box(0,-.146,2.048,1.132,.101,.136,walnut,body)
  for(let j=-12;j<=12;j++){
    o.box(j*.042,-.089,2.049,.025,.016,.055,caramel,body)
  }
  o.box(0,-1.344,.936,.974,.029,.026,brass,trim)
  for(const s of [-1,1])o.box(s*.467,-1.395,.936,.057,.127,.046,dulled,trim)
  o.box(0,-.807,2.067,.551,.391,.038,brass,trim)
  o.plane([-.25,-.98,2.044],[.50,0,0],[0,.344,0],[0,0,-1],
    [1.73,1.473,1.049],live?816:184,.362)
  arch(o,2.194,walnut,body,trim)
}

function lattice(o,x,y,w,z,h){
  const n=Math.max(2,Math.ceil(w/.081))
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    o.bar([u,y,z],[u,y,z+h],i%5===0?.011:.005,black,820,4)
  }
  for(let i=0;i<3;i++)o.box(x,y,z+.25*i*h,w,.018,.024,steel,820)
}

export function palierLift(api,p,landing,shop,level){
  const at=raised(api,p.z)
  const o=shop(at,p.x,p.y)
  const H=landing.height-p.z
  const live=!p.secondary
  const z=2.424
  let k=0,b=0
  const art={...at,vert(pos,n,m,u,v,l){
    if(m===810||m===811){u=k;v=b}
    else if(m===812){u=pos[0]-p.x;v=pos[2]-z}
    else if(m>=813&&m<=817&&p.secondary)u+=8
    return at.vert(pos,n,m,u,v,l)
  }}
  const animated=shop(art,p.x,p.y)
  // Two hollow guide rails, lift ropes and a reinforced opening to each floor.
  o.box(0,-.859,.003,1.7,1.68,.005,black,820)
  o.panel(0,-1.611,0,1.716,H,black,820,.712)
  for(const s of [-1,1]){
    const x=s*.808
    const a=shop(at,p.x+x,p.y+.855,s,0)
    lattice(a,0,0,1.668,0,3.124)
    lattice(a,0,0,1.668,3.124,H-3.124)
    for(const origin of [0,3.12]){
      rod(a,[-.818,.012,origin+.093],[.818,.012,origin+3.066],.038,steel,820)
      rod(a,[-.818,.014,origin+3.066],[.818,.014,origin+.093],.044,black,820)
    }
    for(const d of [0,-1.644]){
      o.box(x,d,H/2,.081,.082,H,black,820,.876)
      o.box(x,d+.042,H/2,.02,.016,H,brass,182,1.326)
    }
    o.box(s*.754,-.804,H/2,.033,.074,H,steel,820)
    o.bar([s*.294,-1.579,0],[s*.294,-1.579,H],.012,steel,820,4)
    o.box(s*.676,-.013,1.094,.139,.083,2.133,black,820,.637)
    o.box(s*.631,.036,1.094,.021,.027,2.173,brass,182,.781)
    o.box(s*.756,.035,1.094,.012,.021,2.159,dulled,182)
    o.box(s*.811,.014,.134,.137,.183,.246,dulled,182)
    o.box(s*.811,.014,.031,.167,.197,.046,black,820)
    o.box(s*.811,.014,.059,.151,.189,.019,brass,182)
    o.box(s*.811,.012,.231,.146,.173,.027,black,820)
    for(const z of [.118,2.139]){
      disc(o,s*.811,.109,z,.021,brass,182,10)
      rod(o,[s*.811-.009,.111,z+.006],[s*.811+.009,.111,z-.006],.003,dulled,182)
    }
    o.box(s*.811,.012,.263,.119,.149,.031,brass,182)
    o.box(s*.811,.012,2.159,.134,.164,.094,dulled,182)
    o.box(s*.811,.012,2.217,.117,.146,.028,brass,182)
  }
  for(const edge of [2.236,3.12,5.324])o.box(0,0,edge,1.641,.052,.045,steel,820)
  o.box(0,.018,.023,1.649,.157,.046,dulled,182)
  o.box(0,.046,.039,1.514,.067,.017,brass,182)
  o.box(0,.021,2.129,1.669,.141,.095,brass,182)
  o.box(0,.084,2.098,1.632,.027,.026,black,820)
  o.mould(0,.088,2.093,1.608,[[0,0],[.008,.014,.621],[.014,.016,1.127],[.022,.008],
    [.031,.007],[.036,.016,.67],[.056,.017,1.162],[.062,.026],[.073,.022,.658],[.081,0]],
    brass,182,.47)
  for(const s of [-1,1])for(const x of [.618,.741]){
    disc(o,s*x,.11,2.139,.009,dulled,182,8)
    disc(o,s*x,.111,2.139,.006,brass,182,8)
  }
  lattice(o,0,-.014,1.556,2.172,.919)
  lattice(o,0,-.021,1.548,3.164,H-3.164)
  o.box(0,.014,3.117,1.72,.124,.091,dulled,182)
  cageGate(o,animated,live,(share,delta)=>{k=share;b=delta})
  button(o,p.secondary,p.moving)
  station(o,animated,live)
  cabin(art,shop,p,landing,level)
}
