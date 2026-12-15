// The pipework, trays and screens share the bath tile datum. A reversed
// installation turns the entire fitting, including the water trajectories.
import {fitting,domesticSeed} from './domestic.js'
import {enamelBath,tapSet,nozzle,bathBottle} from './plumbing.js'
import {radiator} from './vanity.js'

const stone=[.733,.712,.634],black=[.036,.032,.027],ivory=[.814,.779,.669]
const chrome=[.713,.746,.752],brass=[.581,.358,.113],red=[.456,.054,.023]
const copper=[.513,.223,.118],slate=[.051,.083,.103],oak=[.358,.217,.124]
const {PI,cos,sin,abs,min,floor}=Math
const tint=(col,a)=>col.map(x=>x*a)
const rim=[[0,0],[.007,.009],[.013,.008],[.021,.016],[.031,.004,.76],[.038,0]]

export const showerShader=`
  }else if(kind==1002){
    // Water reaches the drain after the first valve click. A second
    // charge arrives with the last sound. U carries flight time along
    // each parabolic strand. The same pulses expand over the glazed tray.
    float t=background.w;
    if(t<0.)discard;
    if(uv.y>1.9){
      vec2 q=vec2(uv.x,uv.y-3.);
      float age=t-.511;
      if(age>.931)age-=1.257;
      float R=length(q);
      float w=age-R/.632;
      if(w<0.||w>.42)discard;
      float wave=cos(w*61.);
      c=mix(vec3(.27,.312,.324),vec3(.673,.751,.839),.5+.5*wave);
      spec+=vec3(.142,.193,.237)*exp(-5.*R)*abs(wave);
    }else{
      float burst=t-uv.x-.039;
      if(burst>1.)burst-=1.257;
      float phase=burst+.038*sin(43.*uv.y);
      if(phase<0.||phase>.239||fract(phase*19.+uv.y*2.35)<.239)discard;
      c=vec3(.616,.691,.773);
      spec+=vec3(.311,.368,.414)*(.5+.5*sin(phase*103.+uv.y*8.41));
    }
  }else if(kind==1003){
    // The small pressure gauge sees the water hammer in its own pipe.
    vec2 q=uv*2.-1.;
    float r=length(q);
    if(r>1.)discard;
    float a=atan(q.x,q.y);
    float ticks=sin(a*14.5);
    float scale=(1.-smoothstep(.096,.311,abs(ticks)))*step(.71,r)*step(abs(a),2.31);
    float t=background.w;
    float sweep=0.;
    if(t>=0.&&abs(P.x-background.x)<.29){
      float u=t-.04;
      if(t>=.511)u=t-.511;
      if(t>=1.768)u=t-1.768;
      if(u>0.)sweep=sin(21.*u)*exp(-5.7*u);
    }
    float angle=.229+.62*sin(P.x*13.)+.944*sweep;
    vec2 arm=vec2(sin(angle),cos(angle));
    float needle=(1.-smoothstep(.012,.053,abs(dot(q,vec2(arm.y,-arm.x)))))*
      step(-.174,dot(q,arm))*step(r,.699);
    c=mix(vec3(.925,.914,.8),vec3(.089,.073,.061),scale);
    if(a>1.63&&a<2.31&&r>.875)c=vec3(.67,.097,.047);
    c=mix(c,vec3(.573,.054,.029),max(needle,1.-step(.096,r)));
    highlight(reflect(-v,n),.088,.17);
`

// Use the position and slope of every real hole in the old shower rose.
// Local +d faces the room. The tray catches the drops 106 mm above the tile.
function spray(o){
  for(let i=0;i<16;i++){
    const radius=i===15?0:i<10?.049:.027,a=i<10?i*PI*.2:i*PI*.4+.33
    const x=radius*cos(a),s=radius*sin(a),co=cos(-.943),si=sin(-.943)
    const d=.227-s*si+.126*co,z=1.941+s*co+.126*si
    const down=1.104+.187*sin(7*i),away=.602+s*3.12
    const fall=(Math.sqrt(down*down+19.62*(z-.106))-down)/9.81
    for(let j=0;j<=9;j++){
      const t=j/9*fall
      for(let k=0;k<=3;k++){
        const u=cos(k*2*PI/3),v=sin(k*2*PI/3)
        const w=.0031+.0021*j/9
        const p=[x*(1+6.97*t)+u*w,d+t*away+v*w,z-t*(down+4.905*t)]
        const h=o.put(p,[u,v,0],ivory,1002,t,i/16)
        if(j&&k)o.quad(h-5,h-4,h-1,h)
      }
    }
  }
  for(const v of [-1,1])for(const u of [-1,1]){
    const k=o.put([u*.349,.614+v*.349,.108],[0,0,1],stone,1002,u*.349,3+v*.349)
    if(v>0&&u>0)o.quad(k-3,k-2,k-1,k)
  }
}

function shower(api,h,bay,room,blue){
  const {inverted}=bay,r=domesticSeed(h.key)
  const o=fitting(api,h.x,h.y,0,-1,inverted?2.685:.005,inverted?PI:0)
  const w=h.w-.034,a=w/2
  o.box(0,.578,0,w,1.072,.103,tint(blue,.543),273)
  o.box(0,.578,.074,w-.032,1.041,.032,ivory,273,.009)
  o.box(0,1.056,.065,w-.012,.104,.109,stone,273,.022)
  o.box(0,.093,.094,w-.012,.103,.133,ivory,273,.011)
  o.turn(0,.453,.106,[[0,0],[.072,0],[.071,.004],[.06,.009],[0,.01]],chrome,43,14)
  for(let j=-2;j<=2;j++)o.shelf(j*.018,.454,.117,.009,.081-.012*abs(j),black)
  tapSet(o,0)
  if(h.live)spray(o)
  // The wall upstands run inside the frame. A handful of stalls still
  // have their opaque ribbed front panel and the original offset pull.
  for(const s of [-1,1]){
    const x=s*(a-.027)
    o.box(x,.581,.095,.052,1.048,2.14,stone,273)
    o.box(x,1.071,.164,.054,.091,2.101,chrome,43)
    o.box(x,.579,2.228,.061,1.076,.04,tint(blue,.684),273)
    o.panel(x,1.12,.185,.017,2.011,ivory,273)
  }
  o.box(0,1.073,2.191,w,.082,.08,chrome,43)
  if(h.glass){
    o.panel(0,1.092,.199,w-.087,1.984,stone,278)
    o.box(0,1.089,.201,.053,.061,2.029,chrome,43)
    for(const z of [.566,1.486])o.box(0,1.106,z,w,.06,.033,ivory,273)
    o.bar([.116,1.153,.862],[.116,1.153,1.157],.018,chrome,43)
    for(const z of [.879,1.142])o.bar([.116,1.089,z],[.116,1.159,z],.016,chrome,43)
  }else{
    o.box(-a+.187,.131,1.067,.247,.182,.045,ivory,273,.013)
    if(room.profile.clutter>.129)
      bathBottle(o,-a+.184,.147,1.112,.161+.1*r(),blue,1)
    const x=a-.088
    o.bar([x,.341,.831],[x,.341,1.464],.016,chrome,43)
    for(const z of [.842,1.447])o.bar([x,.341,z],[a-.024,.341,z],.019,chrome,43)
  }
}

function vessel(o,x,d,z,r,h,c,m,n=20){
  const e=r*.17
  o.turn(x,d,z,[[0,0],[r*.721,0],[r*.934,.47*e],[r,e],[r,h-e],
    [r*.959,h-.4*e],[r*.83,h-.063*e],[0,h]],c,m,n)
}

// Parallel hot-water cylinders. The copper feed rises from the floor,
// turns under the gauge and disappears into the top of the tank.
function calorifier(api,h,blue,index){
  const o=fitting(api,h.x,h.y,0,-1,.005)
  const r=domesticSeed(h.key),d=.473,w=min(.359,h.w*.243)
  const z=.177,H=1.266+.414*r(),cap=H+z,body=r()>.521?stone:tint(blue,1.15)
  for(const s of [-1,1]){
    o.box(s*w*.628,d,0,.112,w*1.26,.208,slate,260)
    o.box(s*w*.628,d,.014,.171,w*1.46,.045,slate,260)
  }
  vessel(o,0,d,z,w,H,body,273,28)
  for(const y of [z+.151,cap-.153])o.turn(0,d,y,[[w,0],[w+.009,.006],
    [w+.009,.041],[w,.046]],tint(chrome,.71),43,26)
  const u=w+.111
  for(const s of [-1,1]){
    const x=s*u,t=s>0?cap+.194:cap+.335
    o.bar([x,d,0],[x,d,t],.026,copper,43,12)
    o.bar([x,d,t],[s*.124,d,t],.027,copper,43,12)
    o.bar([s*.124,d,t],[s*.124,d,cap-.071],.026,copper,43,12)
    for(const height of [.18,t-.061,t-.429])vessel(o,x,d,height,.039,.078,brass,31,12)
    nozzle(o,x,d,.746,[[.081,0],[.084,.129],[.036,.143],[.024,.241]],brass,31,12)
    const z=.746,D=d+.242
    nozzle(o,x,D,z,[[.064,0],[.086,.006],[.089,.019],[.081,.034],[.067,.032],[.064,0]],red,260,12)
    for(let i=0;i<3;i++){
      const y=cos(i*PI/3)*.071,v=sin(i*PI/3)*.071
      o.bar([x-y,D+.01,z-v],[x+y,D+.01,z+v],.008,red,260)
    }
    o.disc(x,D+.022,z,.019,brass,31,9)
  }
  // Gauge needle and both red limit arcs are behind the same rim.
  nozzle(o,0,d+w-.026,1.151,[[.099,0],[.126,.031],[.127,.088],[.114,.11],
    [.098,.11],[.098,.092],[0,.092]],black,260,24)
  o.panel(0,d+w+.069,1.053,.196,.196,ivory,1003)
  o.panel(0,d+w+.001,.544,.214,.107,ivory)
  o.text('HW '+(10+index),0,d+w+.002,.578,.042,black,.179,{font:'bold'})
}

function partition(api,{x,y,Y,head,glass,side:s},blue){
  const len=Y-y,cap=glass?.94:head
  for(const hand of [-1,1]){
    const o=fitting(api,x,(y+Y)/2,hand,0)
    const cols=Math.ceil(len/.213),rows=Math.round(cap/.209)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)
      o.panel(((i+.5)/cols-.5)*len,.078,j*cap/rows,len/cols,cap/rows,j===2?blue:ivory,j===2?272:271)
    if(glass){
      o.panel(0,.046,cap,len,head-cap,stone,278)
      const count=Math.ceil(len/.244)
      for(let i=1;i<count;i++)
        o.box((i/count-.5)*len,.048,cap,.026,.029,head-cap,ivory,273)
      for(let z=cap+.238;z<head-.067;z+=.238)o.box(0,.048,z,len,.03,.019,ivory,273)
    }
  }
  const o=fitting(api,x,(y+Y)/2)
  o.box(0,0,head-.029,.186,len,.048,blue,273)
  if(glass)o.box(0,0,cap-.018,.186,len,.046,blue,273)
  o.box(0,s*(y-Y)/2,0,.184,.079,head,ivory,273)
}

function folded(o,u,d,z,w,depth,color,n){
  for(let j=0;j<n;j++){
    const f=j%2?.981:1
    o.box(u,d,z+j*.062,w*f,depth,.062,color,279)
    o.panel(u,d+depth*.5+.001,z+j*.062+.027,w*f,.004,tint(color,.533))
  }
}

// A narrow hanging loop takes the weight. The two lower corners hang
// at different heights and the ridges flatten out towards the hem.
function hanging(o,u,color,r){
  const height=.53+.21*r(),offset=.117*(r()-.5),phase=PI*r()
  for(let i=0;i<=10;i++)for(let j=0;j<=18;j++){
    const t=i/10,v=j/18,w=v-.5,fold=17.1*v+phase+.6*t
    const x=u+offset*t+w*(.029+.233*Math.sqrt(t))
    const z=1.606-t*(height+.104*w+.024*cos(7*v+phase))
    const depth=.193+.021*sin(fold)+.014*cos(9*v-t)+.031*t*t
    const k=o.put([x,depth,z],[-.66*cos(fold),.831,.111],color,279,v,1-t,
      .867+.142*sin(fold))
    if(i&&j)o.quad(k-20,k-19,k-1,k)
  }
  for(const s of [-1,1])o.bar([u+s*.011,.192,1.585],[u,.199,1.641],.006,color,279)
}

function shelfBank(api,bank,room,blue,r){
  const {x,y,side=0,w,style,ny=0}=bank
  const o=fitting(api,x,y,-side,ny,ny?0:.005)
  if(style==='linen'){
    const finish=r()>.54?oak:ivory,M=finish===oak?263:273
    const n=floor(w/.583),width=w/n
    for(let i=0;i<=n;i++)o.box((i-n/2)*width,.31,0,.031,.511,2.248,finish,M)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*width
      o.box(u,.079,.047,width,.029,2.167,tint(finish,.432),M)
      const door=r()<.357
      for(let j=0;j<=5;j++){
        const z=.112+j*.417
        o.box(u,.307,z,width,.517,.039,finish,M)
        if(!door&&j<5&&r()<.085+.91*room.profile.density){
          const col=[ivory,blue,stone][floor(r()*3)]
          folded(o,u,.352,z+.039,width-.144,.332,col,1+floor(4*r()))
        }
      }
      if(door){
        o.box(u,.581,.071,width-.016,.039,2.148,finish,M)
        o.frame(u,.604,.116,width-.072,2.063,rim,finish,M)
        o.bar([u+.151,.633,.973],[u+.151,.633,1.217],.011,chrome,43)
        for(const z of [.975,1.217])o.bar([u+.151,.59,z],[u+.151,.644,z],.012,chrome,43)
      }
    }
    return
  }
  if(style==='bench'){
    const D=.287
    for(const s of [-1,1]){
      const u=s*(w/2-.234)
      o.box(u,D,0,.088,.383,.401,ivory,273)
      o.box(u,D,.037,.137,.42,.041,black,260)
    }
    for(let j=0;j<5;j++)o.box(0,.121+j*.086,.393,w,.076,.054,oak,263)
    if(room.profile.density>.301)folded(o,w/2-.513,.279,.447,.431,.293,ivory,3)
  }
  if(style==='rail'){
    const n=floor(w/.077)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*.077
      o.box(u,.133,.207,.059,.157,.668,stone,273)
    }
    for(const z of [.248,.821])o.bar([-w/2,.129,z],[w/2,.129,z],.034,ivory,273)
    for(const s of [-1,1])o.bar([s*w/2,.129,0],[s*w/2,.129,.843],.034,ivory,273)
  }
  o.box(0,.067,1.577,w,.075,.142,oak,263)
  const n=floor(w/.366)
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*.366
    o.bar([u,.079,1.626],[u,.183,1.581],.016,chrome,43)
    o.bar([u,.183,1.581],[u,.217,1.672],.014,chrome,43)
    if(r()<room.profile.clutter*.603)hanging(o,u,j%2?ivory:blue,r)
  }
}

function ceilingBath(api,bay,blue){
  // A second waste trap comes out of the ceiling. Follow it around
  // the fitting to find the same rolled rim facing down into the room.
  const o=fitting(api,bay.origin+bay.hand*.788,bay.start+1.314,0,-1,2.683,PI)
  o.box(0,0,0,1.736,.712,.176,tint(blue,.61),273)
  enamelBath(o,0,0,1.861,ivory)
  o.turn(.628,0,.226,[[.047,0],[.047,.016],[.036,.02],[0,.02]],chrome,43,14)
  for(const s of [-1,1]){
    o.bar([s*.457,.237,.081],[s*.457,.237,.189],.043,copper,43)
    o.bar([s*.457,.237,.079],[s*.457,.637,.079],.043,copper,43)
    o.bar([s*.457,.637,.079],[s*.457,.637,0],.043,copper,43)
  }
}

function transom(api,{x,y,w}){
  const o=fitting(api,x,y-.032)
  radiator(o,0)
  o.box(0,.051,.997,w,.109,1.061,tint(black,.774),260)
  o.panel(0,.109,1,w-.052,1.014,ivory,278)
  o.frame(0,.115,.99,w+.019,1.078,rim,stone,273)
  for(const u of [-1,1])o.box(u*w/6,.134,1.019,.034,.07,.992,ivory,273)
  o.box(0,.136,1.728,w-.051,.069,.04,ivory,273)
  o.box(0,.124,.968,w+.142,.243,.054,ivory,273)
  for(let j=-1;j<=1;j++){
    o.box(j*w/3,.191,1.743,.077,.058,.03,chrome,43)
    o.bar([j*w/3,.214,1.762],[j*w/3+.03,.237,1.843],.009,brass,31)
  }
}

export function fittedBath(api,room,bay,glaze){
  const blue=glaze[bay.color],r=domesticSeed(bay.key^0x53118d2)
  if(bay===room.custom.bays[0])for(const bank of room.custom.landings)
    shelfBank(api,bank,room,blue,domesticSeed(bank.key))
  for(const p of bay.screens)partition(api,p,blue)
  if(bay.transom)transom(api,bay.transom)
  if(bay.bank)shelfBank(api,bay.bank,room,blue,r)
  if(bay.crown)ceilingBath(api,bay,blue)
  if(bay.row)for(const [j,h] of bay.row.entries()){
    if(bay.role==='shower')shower(api,h,bay,room,blue)
    else calorifier(api,h,blue,j)
  }
}
