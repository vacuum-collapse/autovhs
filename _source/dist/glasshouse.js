// Winter garden after closing. The service path passes the watering rail,
// crosses the head of the lily tank and goes out by the ventilator.
import {venue} from './venue.js'
import {foliage} from './plants.js'

const iron=[.049,.119,.108],bronze=[.42,.235,.077],bone=[.73,.716,.564],
  rim=[.317,.33,.267],peat=[.065,.044,.022],dark=[.011,.023,.024],
  gold=[2.21,1.56,.658],up=[0,0,1],down=[0,0,-1]
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const fanY=28.5,fanZ=2.83,tankY=21,flowerY=18.94
const borders=[
  [7.28,6.53,11.59,16.71],[7.28,17.33,11.59,26.67],[7.28,27.28,11.59,35.6],
  [-11.59,6.53,-7.28,16.71],[-11.59,17.33,-7.51,24.83],[-11.59,32.59,-7.77,35.6],
  [-5.91,8.52,1.27,13.63],[-2.72,26.82,5.91,30.77],[4.13,18.42,5.94,23.58]
]
export function glasshousePlan({entry,sign,depth,node,wall,r,ri,aim,profile}){
  const stops=[],practicals=[],lights=[],walkBlocks=[]
  const theme=ri(0,2),exit=sign*(1.73+r()*3.32)
  const custom={type:'glasshouse',sign,stops,walkBlocks,walkMargin:.45,noAuto:true,
    practicals,lights,theme,venueCues:['irrigation','moonFlower','ventilator'],started:{}}
  const move=(u,y,R=1.44)=>node(sign*u,y,R)
  function portal(x,y,height,w){
    wall(-12.1,y,x-w,y+.2,0,height);wall(x+w,y,12.1,y+.2,0,height)
    wall(x-w,y,x+w,y+.2,2.4,height)
  }
  portal(entry,0,2.76,1.24);portal(exit,depth-.2,2.76,1.24)
  portal(sign*1.59,5.8,4.76,1.66);portal(-sign*1.59,36,4.76,1.66)
  for(const s of [-1,1])wall(s*12,0,s*12.18,depth,0,5.09)
  const block=(x,y,X,Y)=>{
    const a=sign*x,b=sign*X
    walkBlocks.push({x:Math.min(a,b),X:Math.max(a,b),y,Y})
  }
  for(const q of borders)block(...q)
  for(const s of [-1,1])for(let y=6;y<=36;y+=3)block(s*6.66-.18,y-.18,s*6.66+.18,y+.18)
  block(-3.34,17.66,3.34,24.34)
  const wide=profile.complexity>.51,ax=3.63+.52*r()
  move(entry*sign,2.76,1.05);move(1.59,2.76,1.08);move(1.59,6.74,1.05)
  move(ax,9.33,1.6);move(ax,11.47);move(3.43,15.28,1.76)
  move(.29,16.57,1.36);move(-3.78,16.21,1.86)
  move(-5.3,18.53,1.77);move(-5.1,22.58,2.04)
  if(wide){move(-5.34,25.24,1.46);move(-7.93,26.13,1.36)}
  else{move(-4.75,26.4,1.59);move(-6.54,28.46,1.3)}
  move(-7.96,28.64,1.06);move(-7.98,30.93,1.05)
  move(-5.28,32.89,1.82);move(-1.59,33.15,1.19);move(-1.59,39.16,1.29)
  move(exit*sign,39.16,1.21)
  const take=ri(1,7)
  if(take&1)stops.push({type:'irrigation',x:sign*ax,y:11.47,atX:sign*7.7,atY:11.49,z:2.08,sign})
  if(take&2)stops.push({type:'moonFlower',x:sign*.29,y:16.57,atX:0,atY:flowerY,z:.75,sign})
  if(take&4)stops.push({type:'ventilator',x:-sign*7.96,y:28.64,atX:-sign*11.54,atY:fanY,z:fanZ,sign:-sign})
  for(const y of [2.67,39.27])for(let x=-10;x<=10;x+=4)lights.push([x,y,.57])
  for(let y=7.5;y<36;y+=3){
    for(const s of [-1,1]){
      practicals.push([s*4.68,y,3.62,.87+r()*.33,1.34,.997,.611,.29,.29])
      practicals.push([s*9.78,y,4.74,.77,.41,.81,1.13,1.93,1.14])
    }
    if(y>=10.5&&y<=31.5)practicals.push([0,y,5.25,1.52,.68,1.08,1.29,1.76,1.18])
  }
  practicals.push([0,tankY-1.42,2.47,.85,.66,1.17,.943,.77,.72])
  aim(0,tankY);aim(-sign*11.54,fanY)
  return {exit,door:2.48,custom}
}

// Parabolic glazing bars span a high central house with a lower lean-to
// at either side. Narrow white putty lines sit inside each dark rib.
function conservatory(g){
  const {block,rod,panel,lathe,label}=g
  const crown=x=>8.74-.08973*x*x
  const cross=[]
  for(let i=-8;i<=8;i++){const x=i*6.66/8;cross.push([x,crown(x)])}
  cross.unshift([-12,4.86],[-9.33,6.065],[-6.66,7.27])
  cross.push([6.66,7.27],[9.33,6.065],[12,4.86])
  for(let i=1;i<cross.length;i++){
    const [x,z]=cross[i-1],[X,Z]=cross[i],h=Math.hypot(X-x,Z-z)
    // Vertical transitions are the open interior clerestories.
    if(X===x)continue
    for(let y=6;y<36;y+=3){
      panel([x,y,z],[X-x,0,Z-z],[0,3,0],[(Z-z)/h,0,-(X-x)/h],bone,910,3)
      rod([x,y,z-.023],[x,y+3,z-.023],.036,iron,40,5)
    }
    for(const y of [6,36]){
      const normal=[0,y===6?1:-1,0]
      panel([x,y,4.736],[X-x,0,0],[0,0,Math.max(z,Z)-4.736],normal,bone,910,4)
      rod([x,y,4.615],[x,y,z],.053,iron)
    }
  }
  for(let y=6;y<=36;y+=3){
    for(let i=1;i<cross.length;i++){
      const [x,z]=cross[i-1],[X,Z]=cross[i]
      rod([x,y,z-.065],[X,y,Z-.065],.083,iron,40,6)
      if(i<4||i>17)continue
      rod([x,y,z-.325],[X,y,Z-.325],.033,iron,40,5)
      rod([x,y,z-.073],[X,y,Z-.325],.018,iron,40,5)
    }
    rod([-6.66,y,5.186],[6.66,y,5.186],.022,iron,40,6)
    rod([0,y,5.186],[0,y,8.72],.022,iron,40,6)
    for(const s of [-1,1]){
      const x=s*6.66
      lathe(x,y,0,[[.206,0],[.206,.194],[.163,.257],[.157,.882],[.186,.897],
        [.186,.954],[.12,.98],[.095,4.82],[.181,4.93],[.196,5.1],[.106,5.14],[.106,7.27]],iron,40)
      block(x,y,5.164,.448,.238,.084,bronze)
      rod([x,y,4.1],[s*4.01,y,crown(4.01)-.33],.051,iron)
      rod([x,y,4.1],[s*8.81,y,6.19],.051,iron)
      if(y===36)continue
      panel([11.955*s,y,1.26],[0,3,0],[0,0,3.66],[-s,0,0],bone,910,2)
      block(11.9*s,y,1.18,.164,.112,3.63,iron)
      for(let j=1;j<=3;j++)block(11.932*s,y+j*.75,1.26,.051,.035,3.64,iron)
      const u=4.68*s,v=y+1.5
      rod([u,v,3.86],[u,v,crown(u)],.016,iron)
      rod([u,v,crown(u)-.06],[u,v-1.5,crown(u)-.06],.025,iron)
      lathe(u,v,3.61,[[.058,.175],[.143,.211],[.174,.258],[.072,.281],[.064,.362]],bronze,40)
      lathe(u,v,3.61,[[0,-.209],[.089,-.188],[.169,-.117],[.198,0],[.175,.107],[.074,.183]],gold,918,16)
    }
  }
  for(const s of [-1,1]){
    for(const h of [1.29,2.64,4.77])block(11.89*s,21,h,.129,30,.081,iron)
    for(const h of [4.93,7.14])block(6.66*s,21,h,.144,30,.138,iron)
    for(const h of [.26,.54])rod([11.68*s,6,h],[11.68*s,36,h],.074,bronze)
  }
  for(const y of [5.8,36.2]){
    const d=y<10?1:-1,x=d*1.59
    for(const s of [-1,1]){
      const u=x+s*1.658
      block(u,y+.1*d,0,.085,.419,2.765,iron)
      for(let i=0;i<6;i++)block(u+s*.079,y+d*.213,.12+i*.387,.143,.055,.309,rim)
    }
    block(x,y+d*.094,2.397,3.66,.35,.719,iron)
    label(d===1?'PALM   HOUSE':'EAST   RANGE',x,y-.09*d,2.768,[0,-d,0],.318,bone,3.09,{font:'serif',emissive:true})
    label(d===1?'WINTER   GARDEN':'PROPAGATION',x,y+.284*d,2.768,[0,d,0],.275,bone,3.17,{font:'serif',emissive:true})
    for(const h of [2.424,3.027])block(x,y+.094*d,h,3.58,.377,.036,bronze)
    for(const u of [-9,-3,3,9])block(u,y+d*.232,3.64,5.88,.075,.32,iron)
  }
}

function beds(room,api,g){
  const {block,rod,label,lathe}=g,{sign,theme}=room.custom,r=api.rand
  const names=['CYATHEA','DYPSIS','HOWEA','ALOCASIA','DRACAENA','ARACEAE','MARANTA','CHLOROPHYTUM','BROMELIA']
  for(const [k,[x,y,X,Y]] of borders.entries()){
    const a=(x+X)*.5,b=(y+Y)*.5,w=X-x,d=Y-y
    block(a,b,0,w,d,.469,iron,911)
    block(a,b,.41,w+.093,d+.093,.074,rim)
    block(a,b,.475,w-.218,d-.218,.015,peat)
    const rows=Math.max(1,Math.floor(w/1.334)),cols=Math.floor(d/(1.36-room.profile.density*.36))
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const u=x+w*(i+.33+.34*r())/rows,v=y+d*(j+.33+.34*r())/cols
      const high=rows>1&&i===Math.floor(rows*.5)&&j%2===0&&(k!==0||j===0||j===cols-1)
      const kind=high?'palm':(i+j+theme)%4===0?'cane':r()>.29?'calathea':'spider'
      const H=high?4.13+1.41*r():kind==='cane'?1.68+1.01*r():1.157+1.232*r()
      foliage(api,u*sign,v,.488,{kind,height:H,spread:high?4.48:2.416+.82*r(),
        light:1.52,seed:r()*2147483647|0,detail:0})
    }
    // Underplant the tall canes. Keep the path edge legible below
    // the canopy by growing the second layer close to the glass.
    const s=a<0?1:-1,u=a+s*(w*.5-.19)
    for(let i=0;i<cols;i++){
      const v=y+d*(i+.48)/cols
      foliage(api,(a-s*(w*.5-.78))*sign,v,.488,{kind:'calathea',height:1.53+1.76*r(),
        spread:2.684,light:1.21,seed:r()*2147483647|0,detail:0})
    }
    for(let i=0;i<cols*2;i++){
      const v=y+d*(i+.5)/(cols*2)
      foliage(api,(u-s*(.21+r()*.431))*sign,v,.489,{kind:'spider',height:.81+.469*r(),
        spread:1.57,drop:.271,light:1.131,seed:r()*2147483647|0,detail:0})
    }
    // Enamel accession cards on individual copper stakes.
    rod([u,b,.46],[u,b,1.05],.013,bronze)
    block(u+s*.016,b,.861,.035,.681,.239,iron)
    label(names[k],u+s*.04,b,1.019,[s,0,0],.083,bone,.62,{font:'serif',emissive:true})
    label('BG  '+(1957+theme*3+k)+'  /  0'+(k+1),u+s*.04,b,.914,[s,0,0],.044,rim,.52,{emissive:true})
  }
  for(const s of [-1,1])for(let y=7.5;y<36;y+=6){
    const u=s*6.66
    for(const d of [-.22,.22])rod([u,y+d,3.376],[u,y,4.896],.006,bronze,40,4)
    lathe(u,y,3.19,[[.081,0],[.203,.053],[.273,.213],[.295,.216],[.291,.258]],bronze,40)
    foliage(api,u*sign,y,3.399,{kind:'spider',height:1.25,spread:1.75,drop:.73,detail:1,light:1.93,seed:r()*70091|0})
  }
}

function lilyPond(g,api){
  const {lathe,block,label,p}=g,r=api.rand
  // A rounded coping and nested dark glazed courses, kept clear of the
  // sightline to the first pad even at the bottom of a kneeling shot.
  lathe(0,tankY,0,[[3.23,0],[3.23,.114],[3.16,.145],[3.16,.59],[3.25,.618]],iron,911,56)
  lathe(0,tankY,0,[[3.25,.572],[3.28,.627],[3.263,.722],[3.21,.751],[3.03,.751],[2.98,.714],[2.98,.481]],rim,20,56)
  lathe(0,tankY,0,[[3.161,.24],[3.167,.312]],bronze,40,56)
  lathe(0,tankY,.637,[[2.993,0],[0,0]],bone,912,80)
  block(0,tankY-3.18,.27,.831,.071,.241,bronze)
  label('NYMPHAEA',0,tankY-3.22,.397,[0,-1,0],.096,dark,.721,{font:'serif'})
  // Pads with a radial notch, a slight lip and raised veins.
  const pad=(x,y,radius,start)=>{
    const col=[.064+r()*.115,.201+r()*.16,.061+r()*.035]
    for(let i=0;i<=24;i++)for(let j=0;j<=4;j++){
      const a=start+i*.251,R=radius*j*.25
      const h=.65+.024*(j===4)+.011*sin(3*a)*j*.25
      const q=api.vert(p([x+R*sin(a),y+R*cos(a),h]),up,913,i*.5,j*.25,col)
      if(i&&j)api.quad(q-6,q-5,q-1,q)
    }
  }
  pad(0,flowerY,.427,2.52)
  for(let i=0;i<32;i++){
    const a=r()*pi*2,R=1.382+1.006*r(),x=sin(a)*R,y=tankY+cos(a)*R
    if(Math.hypot(x,y-flowerY)>.82)pad(x,y,.171+.26*r(),a+1.48)
  }
  // Real separate petals. Each ribbon stores its azimuth, distance
  // from the stem and whorl. The outer rows unfurl first.
  lathe(0,flowerY,.659,[[.029,0],[.025,.103],[.052,.137],[0,.168]],gold,918)
  for(let k=0;k<3;k++)for(let i=0;i<11-k;i++){
    const a=i*2*pi/(11-k)+k*.38
    for(let j=0;j<=9;j++)for(let l=-2;l<=2;l++){
      const t=j/9,w=l*.036*Math.pow(sin(pi*t),.68)*(1-.18*k)
      const R=.051-.009*k+.031*sin(t*pi)-.019*t*t
      const pos=p([R*cos(a)-w*sin(a),flowerY+R*sin(a)+w*cos(a),.681+t*(.307-k*.029)+w*w*3])
      const col=[1.11,.76+.283*t,.533+.371*t].map(x=>x*(.58+.31*t+.146*k-.02*l*l))
      const q=api.vert(pos,p([cos(a),sin(a),.11]),914,t,2*k+w,col)
      if(j&&l> -2)api.quad(q-6,q-5,q-1,q)
    }
  }
}

function showers(g,api){
  const {rod,lathe,p}=g,r=api.rand
  rod([7.7,6,3.134],[7.7,16.75,3.134],.046,bronze)
  rod([7.7,16.75,3.134],[7.7,16.75,.081],.046,bronze)
  for(let j=0;j<4;j++){
    const y=8.49+j*2
    rod([7.7,y,3.132],[7.7,y,6.628],.012,iron)
    lathe(7.7,y,2.90,[[.038,-.012],[.099,.044],[.032,.094],[.032,.24]],bronze,40)
    for(let i=0;i<147;i++){
      const a=r()*2*pi,w=.273+r()*.647,phase=r()
      for(const h of [-.031,.031])for(const v of [-.006,.006]){
        const q=api.vert(p([7.7,y+v,2.886+h]),up,915,j+phase,w,[w*sin(a),w*cos(a),.95])
        if(v>0&&h>0)api.quad(q-3,q-2,q-1,q)
      }
    }
  }
}

function exhaust(g,api){
  const {block,rod,label,p}=g
  const x=-11.54,y=fanY,z=fanZ
  const point=(d,a,r)=>[x+d,y+r*cos(a),z+r*sin(a)]
  block(x-.272,y,z-1.42,.321,2.84,2.84,iron)
  block(x-.105,y,z-1.28,.015,2.56,2.56,[.35,.234,.098],918)
  for(let i=-7;i<=7;i++){
    block(x-.09,y+i*.168,z-1.28,.014,.017,2.56,iron)
    block(x-.09,y,z+i*.168,.014,2.56,.017,iron)
  }
  for(let i=0;i<48;i++){
    const a=i*pi/24,b=a+pi/24
    for(const [d,r,col] of [[.183,1.31,rim],[.087,1.269,iron],[.273,1.21,iron]])
      rod(point(d,a,r),point(d,b,r),.039,col)
    if(i%3===0)rod(point(.277,a,.179),point(.277,a,1.26),.009,rim,40,4)
  }
  for(let m=0;m<7;m++){
    const a=m*2*pi/7
    for(let i=0;i<=8;i++)for(let j=-1;j<=1;j++){
      const t=i*.125,r=.131+1.073*t,theta=a-.32*t*t+j*(.365-.208*t)
      const pos=point(.011+j*.064,theta,r-.084*j*j*t)
      const q=api.vert(p(pos),p([1,.21*sin(theta),-.21*cos(theta)]),916,t,j,[.182,.243,.195])
      if(i&&j> -1)api.quad(q-4,q-3,q-1,q)
    }
  }
  rod([x-.098,y,z],[x+.32,y,z],.196,iron,40,24)
  for(let i=0;i<=24;i++)for(const r of [0,.196]){
    const q=api.vert(p(point(.348-r*.14,i*pi/12,r)),p([1,0,0]),40,i/24,r,iron)
    if(i&&r)api.quad(q-3,q-2,q-1,q)
  }
  block(x+.348,y,z-.043,.006,.118,.086,bronze)
  for(let i=0;i<7;i++){
    const a=pi*2*i/7
    rod(point(.307,a,.122),point(.344,a,.122),.013,bronze,40,6)
  }
  for(let i=0;i<11;i++){
    const h=z+(i-5)*.24
    // Each louvre pivots on its own top edge.
    for(const a of [0,.241])for(const v of [-1.32,1.32]){
      const q=api.vert(p([x+.353,y+v,h+.118-a]),p([1,0,0]),917,a,i,[.35,.405,.326])
      if(a&&v>0)api.quad(q-3,q-2,q-1,q)
    }
    for(const s of [-1,1])block(x+.351,y+s*1.336,h-.119,.062,.059,.239,bronze)
  }
  block(x+.32,y,z-1.82,.043,1.72,.298,iron)
  label('EXTRACT   03',x+.346,y,z-1.668,[1,0,0],.132,bone,1.52,{emissive:true})
  for(const s of [-1,1])rod([x-.11,y+1.46*s,0],[x-.11,y+1.46*s,4.76],.056,iron)
}

export function buildGlasshouse(room,api){
  const g=venue(room,api),{panel,walls,block}=g
  walls([.422,.426,.344])
  panel([-12,0,0],[24,0,0],[0,42,0],up,[.416,.493,.403],919,.469)
  for(const y of [0,36.2])panel([-12,y,2.76],[24,0,0],[0,5.8,0],down,bone)
  for(const y of [5.78,36.22])for(const s of [-1,1]){
    const x=(y<10?1:-1)*1.59+s*1.66
    const width=12-s*x
    block(x+s*width*.5,y,0,width,.049,1.24,iron,911)
    block(x+s*width*.5,y,1.21,width,.082,.09,bronze)
  }
  conservatory(g)
  beds(room,api,g)
  lilyPond(g,api)
  showers(g,api)
  exhaust(g,api)
}

export const glasshouseVS=`
  if(kind>=910&&kind<=919){
    local.y=point.y;
    if(kind==914){
      float layer=floor(.5*uv.y+.1);
      float side=uv.y-layer*2.,t=uv.x;
      float age=gameBall.y;
      float unfurl=smoothstep(.71+.536*layer,3.8+.51*layer,age);
      float arc=(1.61-.37*layer)*unfurl;
      vec2 center=point.xy-vec2(0.,18.94);
      vec2 axis=normalize(center);
      float len=.307-layer*.029;
      float w=side/length(center);
      vec2 radial=axis*sqrt(max(.0,1.-w*w))+vec2(axis.y,-axis.x)*gameBall.w*w;
      P.xy+=radial*len*t*sin(arc);
      P.z+=len*t*(cos(arc)-1.)+unfurl*.065*t*t+.029*sin(4.*age)*exp(-max(0.,age)*.68)*step(0.,age);
      N=normalize(vec3(radial*cos(arc),.14+sin(arc)));
    }
    if(kind==915){
      float a=gameBall.x-.43-floor(uv.x)*.58;
      float span=2.69;
      float f=fract(fract(uv.x)+a*1.521);
      bool suspended=a-f/1.521<0.||a-f/1.521>span;
      P.xy+=vec2(gameBall.w,1.)*energy.xy*f;
      P.z-=suspended?6.:.283*f+2.016*f*f;
      L=vec3(.692,.867,.923);
    }
    if(kind==916){
      // Integrate a linear run-up. The motor stays on after the stop.
      float a=max(0.,gameBall.z-.917);
      float turn=6.21*(max(a-1.79,0.)+pow(min(a,1.79),2.)/3.58);
      mat2 spin=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
      P.yz+=(spin*vec2(point.y-28.5,point.z-2.83))-vec2(point.y-28.5,point.z-2.83);
      N.yz=spin*N.yz;
    }
    if(kind==917){
      float age=gameBall.z;
      float theta=smoothstep(.36+.077*uv.y,1.35+.077*uv.y,age)*1.313;
      P.x+=gameBall.w*uv.x*sin(theta);
      P.z+=uv.x*(1.-cos(theta));
      N=vec3(gameBall.w*cos(theta),0.,sin(theta));
    }
  }`

export const glasshouseFS=`
  if(kind==910){
    // Blue hour through wired, running glass. Distort the reflected
    // purlins and the sodium lights on the other side of the roof.
    vec2 p=vec2(local.y+local.x*.413,local.z-.376*local.x);
    vec3 haze=tex(wear,p*vec2(.082,.178));
    vec2 film=p*vec2(7.7,.84);
    film.y+=hash(vec2(floor(film.x),41.))*3.+seconds*.229;
    float trail=(1.-smoothstep(.0,.093+fwidth(film.x),abs(fract(film.x)-.5)))*
      (1.-smoothstep(.025,.69,fract(film.y)));
    float rivulet=tex(patina,p*vec2(1.34,.13)+vec2(0.,seconds*.037)).b;
    vec3 sky=mix(vec3(.008,.025,.048),vec3(.134,.288,.421),haze.g);
    c=sky*(.79+.44*rivulet+.12*trail+.29*max(0.,n.z));
    float glow=fract(local.y/6.);
    c+=vec3(.234,.124,.044)*exp(-2.6*length(vec2((glow-.39)*4.,local.z-3.63)));
    irradiance=vec3(.92);
    highlight(reflect(-v,normalize(n+vec3(.12*trail,.093*rivulet,0.))),.126,.31);
  }else if(kind==911){
    vec2 tiles=vec2((local.x+local.y)*6.67,local.z*12.);
    tiles.x+=.5*mod(floor(tiles.y),2.);
    vec2 edge=abs(fract(tiles)-.5);
    float seam=smoothstep(.423,.49,max(edge.x,edge.y));
    c=vec3(.581+.27*hash(floor(tiles))+.64*seam);
    highlight(reflect(-v,n),.098,.39);
  }else if(kind==912){
    vec2 water=local.xy-vec2(0.,18.94);
    float r=length(water);
    float age=gameBall.y;
    float wave=0.;
    for(int i=0;i<3;i++){
      float a=age-.69-float(i)*.83;
      float d=(r-.717*a);
      wave+=sin(d*42.)*exp(-9.*abs(d)-.61*r)*smoothstep(0.,.241,a);
    }
    vec2 ripple=.112*sin(local.xy*vec2(4.31,6.14)+seconds*.731)
      +.077*cos((local.xy+local.yx*.72)*9.17-seconds*.931)
      +.053*sin(local.yx*12.61+seconds*1.41);
    ripple+=.42*wave*water/(.21+r);
    vec3 ray=reflect(-v,normalize(vec3(.17*ripple,1.)));
    vec2 vault=local.xy+ray.xy*3.71/max(ray.z,.14);
    float strut=min(abs(fract(vault.x*.57)-.5),abs(fract(vault.y/3.)-.5));
    float shine=smoothstep(.014,.099,strut);
    c=mix(vec3(.021,.056,.049),vec3(.123,.217,.227),shine*(1.-facing*.57));
    c+=vec3(.049,.087,.089)*wave;
    vec2 pole=local.xy-vec2(0.,21.);
    float edge=length(pole);
    c*=.39+.61*smoothstep(.0,.29,2.994-edge);
    irradiance=vec3(.83);
    highlight(ray,.077,.773);
  }else if(kind==913){
    float vein=1.-smoothstep(.0,.05+fwidth(uv.x),abs(fract(uv.x)-.5));
    c=vec3(.55+.4*uv.y+.21*vein);
    highlight(reflect(-v,n),.174,.198);
  }else if(kind==914){
    float side=abs(uv.y-2.*floor(.5+uv.y*.5));
    c=mix(vec3(.476,.101,.117),vec3(.757,.511,.465),smoothstep(.0,.94,uv.x));
    c*=1.-.44*smoothstep(.018,.064,side);
    c+=.046*smoothstep(.7,3.7,gameBall.y);
    highlight(reflect(-v,n),.182,.071);
  }else if(kind==915){
    c=vec3(.842,.89,.837);
  }else if(kind==916||kind==917){
    c=kind==916?vec3(.73+.51*uv.x):vec3(.534+.403*smoothstep(.0,.21,uv.x));
    highlight(reflect(-v,n),.141,.49);
  }else if(kind==918){
    c=vec3(.772+.587*facing);
  }else if(kind==919){
    vec2 slab=local.xy*2.15;
    vec2 edge=abs(fract(slab)-.5);
    float seam=smoothstep(.468,.498,max(edge.x,edge.y));
    vec3 stone=vec3(.781+.13*hash(floor(slab))+.211*dirt.b-.317*seam);
    if(mod(floor(slab.x)+floor(slab.y),2.)<.5)stone*=vec3(.57,.739,.67);
    vec2 column=vec2(abs(local.x)-6.66,mod(local.y+1.5,3.)-1.5);
    float pond=length(local.xy-vec2(0.,21.))-3.23;
    float occ=min(pond,length(column)-.186);
    vec2 lamp=vec2(abs(local.x)-4.68,mod(local.y,3.)-1.5);
    float pool=.463/(.47+.79*dot(lamp,lamp));
    float bank=mix(1.,.51,smoothstep(5.43,7.23,abs(local.x)));
    c=stone*bank*(.341+.26*pool)*(.327+.673*smoothstep(-.07,1.14,occ));
    highlight(reflect(-v,normalize(n+vec3(.063*(dirt.rg-.5),0.))),.121+.182*seam,.682);
  }`
