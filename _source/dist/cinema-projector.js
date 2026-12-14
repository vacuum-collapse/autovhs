// Two open-reel machines. The 16 mm classroom case travels on a cart.
// The 35 mm head lives on its own pedestal and exhausts through the roof.
// Work from the operator's side. u follows the outgoing optical axis.
import {fitting} from './domestic.js'
const {cos,sin,PI,hypot}=Math
const black=[.016,.016,.017],film=[.046,.026,.018],rubber=[.029,.026,.024]
const charcoal=[.064,.066,.062],slate=[.231,.247,.251],silver=[.553,.557,.537]
const chassis=[.173,.179,.172],alloy=[.382,.397,.394],paper=[.786,.749,.624]
const red=[.584,.033,.016],orange=[1.926,.186,.018],green=[.163,1.687,.743]
const pair=[-1,1]
// Tangency to the current radius of film, on the driven side of the
// spool. Using the rim radius here would cut through the winding.
function takeOff(u,z,r,X,Z,feeding){
  const x=X-u,y=Z-z,d=x*x+y*y
  const p=r*r/d,q=(feeding?1:-1)*r*Math.sqrt(d-r*r)/d
  return [u+p*x+q*y,z+p*y-q*x]
}
const tint=(c,g)=>c.map(x=>x*g)
const unit=arr=>tint(arr,1/(hypot(...arr)||1))
const pipe=465
function machine(api,o,side,small){
  const put=(q,n,c,m,a,b,g=1,l)=>o.put([side*q[0],q[1],q[2]],[side*n[0],n[1],n[2]],c,m,a,b,g,l)
  const v=([u,d,z])=>[side*u,d,z]
  const box=(u,d,z,w,b,h,c,m=pipe,k=0)=>o.box(side*u,d,z,w,b,h,c,m,k)
  const face=(u,d,z,w,h,c,m=pipe)=>o.panel(side*u,d,z,w,h,c,m)
  const text=(s,u,d,z,h,c,w,options)=>o.text(s,side*u,d,z,h,c,w,options)
  const bar=(a,b,r,c,m=43,n=9)=>o.bar(v(a),v(b),r,c,m,n)
  const disc=(u,d,z,r,c,m=pipe,N=13)=>o.disc(side*u,d,z,r,c,m,N)
  const bolt=(u,d,z,r,c=silver)=>{
    disc(u,d,z,r,c,43,9)
    face(u,d+.0008,z-.11*r,r*1.52,.23*r,black)
  }
  function barrel(u,d,z,shape,c,m=pipe,N=24){
    for(let j=0;j<shape.length;j++){
      const [x,r,g=1]=shape[j],[a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
      const probe=api.light(...o.at(side*(u+x),d,z),o.vec([side*.222,.633,.741]))
      for(let i=0;i<=N;i++){
        const cs=cos(i*2*PI/N),sn=sin(i*2*PI/N)
        const n=unit([b-B,cs*(A-a),sn*(A-a)])
        const k=put([u+x,d+r*cs,z+r*sn],n,c,m,i/N,j/(shape.length-1),g*(.824+.196*n[2]+.129*n[1]),probe)
        if(i&&j)api.quad(k-N-2,k-N-1,k-1,k)
      }
    }
  }
  function lens(u,d,z,r){
    const glass=(shape,c,m)=>barrel(u,d,z,shape.map(([x,h,g])=>[r*x,r*h,g]),c,m)
    glass([[0,.832],[.214,.964],[.38,.962],[.421,.889],[1.046,.893],[1.17,.77],[1.17,.711]],charcoal,pipe)
    glass([[.403,.887],[.443,.932],[.519,.932],[.546,.889]],silver,43)
    glass([[1.066,.821],[1.083,.912],[1.29,.911],[1.321,.882],[1.32,.777],[1.148,.701]],black,pipe)
    glass([[1.26,.905],[1.28,.912],[1.297,.881]],alloy,43)
    glass([[1.187,.782],[1.231,.562],[1.259,.402],[1.266,.001]],[.118,.127,.106],43)
    glass([[1.239,.551],[1.254,.39],[1.283,.21],[1.287,.001]],[3.687,2.964,1.789],21)
    for(let i=0;i<18;i++){
      const a=i*PI/9,D=d+.896*r*cos(a),Z=z+.896*r*sin(a)
      bar([u+.59*r,D,Z],[u+.989*r,D,Z],r*.026,chassis,pipe,4)
    }
  }
  // The pierced flanges and hub turn around the exposed shaft. The film
  // itself is a dense pack of smaller radius with two dark, polished edges.
  function reel(u,d,z,R,width,fill,spokes,col,feed){
    const m=small?475:476,sign=small?1:-side
    const light=api.light(...o.at(u*side,d,z),o.vec([0,.71,.704]))
    const emit=(x,y,h,n,c,g=1)=>put([u+x,d+y,z+h],n,c,m,sign*x,h+(feed?2:0),g,light)
    function ring(shape,c,N){
      for(let j=0;j<shape.length;j++){
        const [p,r,g=1]=shape[j],[a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
        for(let i=0;i<=N;i++){
          const cs=cos(i*2*PI/N),sn=sin(i*2*PI/N)
          const n=unit([cs*(A-a),b-B,sn*(A-a)])
          const k=emit(r*cs,p,r*sn,n,c,g*(.813+.217*n[2]+.192*n[1]))
          if(i&&j)api.quad(k-N-2,k-N-1,k-1,k)
        }
      }
    }
    const w=width*.5,h=R*.021
    ring([[-w,.071*R,.49],[-w,fill,.776],[w,fill,1.17],[w,.086*R,.891]],film,32)
    ring([[w+.0002,.816*fill,.683],[w+.0004,.828*fill,1.412]],charcoal,29)
    for(const s of [-1,1]){
      const q=w*s
      ring([[q,.902*R,.547],[q,R],[q+s*h*.52,R,1.231],[q+s*h,.974*R,1.052],[q+s*h,.898*R,.833],[q,.889*R]],col,s<0?32:48)
      for(let k=0;k<spokes;k++){
        const a=(k+.013)*2*PI/spokes,cs=cos(a),sn=sin(a)
        const at=(x,p,y,n,g)=>emit(R*(x*cs-y*sn),p,R*(x*sn+y*cs),n,col,g)
        // Swaged ribs widen at the rim. The negative space between
        // adjacent spokes is a through-cut, including on the rear flange.
        for(let j=0;j<4;j++){
          const x=[.138,.356,.824,.919][j],b=[.132,.069,.056,.094][j]
          for(let i=0;i<4;i++){
            const l=i<2?-1:1,edge=i===0||i===3
            const n=edge?unit([-sn*l*.88,.475,cs*l*.88]):[0,1,0]
            const k=at(x,q+(edge?.00026:.867*h)*s,b*l*(edge?1:.793),n,edge?.658:.997)
            if(i&&j)api.quad(k-5,k-4,k-1,k)
          }
        }
      }
    }
    ring([[w,.286*R],[w+h,.247*R],[w+h*1.1,.111*R],[w+h*1.52,.083*R]],col,24)
    for(let j=0;j<6;j++){
      const a=(j+.2)*PI/3
      for(let k=0;k<=7;k++){
        const t=k*PI*2/7,x=.17*cos(a)+.022*cos(t),y=.17*sin(a)+.022*sin(t)
        const ix=emit(R*x,w+h*1.22,R*y,[0,1,0],black)
        if(k>1)api.quad(ix-k,ix-k,ix-1,ix)
      }
    }
    // Painted reference mark. A moving spoke can be mistaken for
    // motion in the other direction under a slow camcorder shutter.
    let index
    for(const p of [.93,.982])for(const a of [1.209,1.344]){
      index=emit(R*p*cos(a),w+h*1.13,R*p*sin(a),[0,1,0],feed?red:paper)
    }
    api.quad(index-3,index-2,index-1,index)
    bar([u,d-w-.052,z],[u,d+w+1.84*h,z],R*.094,chassis,43,12)
    disc(u,d+w+1.857*h,z,R*.095,silver,43,16)
    bolt(u,d+w+1.886*h,z,R*.053,slate)
  }
  function roller(u,d,z,r){
    bar([u,d-r*1.6,z],[u,d+.004,z],r,slate,pipe,12)
    disc(u,d+.0041,z,r*1.061,alloy,43,16)
    disc(u,d+.005,z,r*.802,chassis)
    bolt(u,d+.006,z,r*.348)
  }
  function thread(path,d,width){
    for(let j=0;j<path.length;j++){
      const [u,z]=path[j],[a,b]=path[Math.max(0,j-1)],[A,B]=path[Math.min(j+1,path.length-1)]
      const n=unit([B-b,0,a-A])
      for(const s of [-1,1]){
        const i=put([u,d+s*width*.5,z],n,film,pipe,j,s)
        if(s>0&&j)api.quad(i-3,i-2,i-1,i)
      }
      if(j)bar([a,d+width*.47,b],[u,d+width*.47,z],width*.041,film,pipe,4)
    }
  }
  return {box,face,text,bar,barrel,lens,disc,bolt,roller,reel,thread}
}

// A portable two-reel 16 mm machine. Feed and take-up reels are on
// folding arms. The belts, push switches and heat shield face the aisle.
export function portableProjector(api,x,y,side){
  const z=1.074,o=fitting(api,x,y,side,0,z)
  const {box,face,text,bar,disc,bolt,roller,reel,thread,lens}=machine(api,o,side,true)
  const colour=[.321,.367,.343],casework=[.262,.307,.292]
  o.contact(0,-.013,.003,.441,.241,.051,.825)
  for(const u of [-.175,.161])for(const d of [-.104,.061]){
    o.turn(u,d,0,[[.016,0],[.018,.006],[.016,.015]],rubber,pipe,8)
  }
  box(-.006,-.013,.014,.438,.252,.051,charcoal,pipe,.007)
  box(-.006,-.036,.059,.434,.208,.272,casework,pipe,.012)
  box(-.006,-.144,.035,.444,.023,.297,colour,pipe,.009)
  box(-.006,-.158,.066,.387,.009,.221,chassis,pipe,.008)
  box(-.006,-.138,.323,.431,.039,.013,alloy,43)
  // Vented lamp chamber and the operating plate.
  box(-.152,.061,.071,.148,.156,.226,alloy,pipe,.009)
  box(-.147,.071,.082,.135,.158,.209,charcoal,pipe,.009)
  box(-.144,.068,.29,.135,.144,.012,casework,pipe,.004)
  for(let j=0;j<13;j++){
    const u=-.201+j*.0092
    box(u,.069,.301,.005,.111,.002,black)
  }
  for(let j=0;j<11;j++){
    face(-.148,.151,.093+j*.0123,.103,.0053,black)
    box(-.227,.062,.093+j*.0123,.004,.116,.0053,black)
  }
  const rear=fitting(api,x,y-.227,0,-1,z)
  rear.panel(-.061*side,.002,.138,.093,.092,slate)
  rear.panel(-.061*side,.003,.145,.081,.078,paper,478)
  rear.text('230 V',-.061*side,.004,.205,.012,black,.063)
  rear.text('50 Hz',-.061*side,.004,.18,.011,black,.057)
  rear.panel(-.061*side,.004,.158,.067,.006,red)
  rear.box(-.073*side,.008,.072,.077,.022,.035,black)
  for(const u of [-.128,.128])for(const h of [.082,.277]){
    rear.disc(u,.004,h,.004,alloy,43,7)
  }
  face(-.148,.152,.246,.11,.027,black)
  face(-.148,.153,.247,.108,.0031,red)
  text('16   SOUND',-.148,.154,.261,.0106,paper,.094)
  for(const u of [-.198,-.098])bolt(u,.154,.26,.0026,alloy)
  for(const u of [-.214,.195])for(const h of [.082,.312])bolt(u,.069,h,.005)
  box(.012,.116,.026,.381,.043,.041,colour,pipe,.004)
  for(let i=0;i<4;i++){
    const u=.093-.049*i
    box(u,.147,.037,.036,.039,.019,chassis)
    box(u,.161,.044,.03,.021,.014,i===1?paper:i===0?red:slate,pipe,.002)
  }
  disc(.156,.141,.046,.017,black)
  disc(.156,.144,.046,.011,alloy,43)
  disc(-.127,.141,.045,.009,black)
  disc(-.127,.143,.045,.006,orange,21)
  // The fixed pressure gate, film loops and helical focussing ring.
  box(.088,.09,.132,.178,.073,.128,slate,pipe,.01)
  box(.038,.121,.137,.057,.032,.118,silver,43,.004)
  box(.069,.145,.151,.013,.028,.101,black)
  for(const u of [.019,.054])for(const h of [.158,.233])bolt(u,.14,h,.0062,chassis)
  disc(.136,.068,.219,.079,charcoal,pipe,18)
  lens(.146,.111,.203,.053)
  bar([.043,.161,.271],[.113,.161,.289],.0052,alloy)
  bar([.067,.146,.111],[.128,.168,.085],.0042,alloy)
  for(const [u,h,r] of [[.042,.277,.022],[-.008,.268,.012],[.051,.105,.019],[.093,.097,.012],[-.043,.112,.011]]){
    roller(u,.173,h,r)
  }
  // Lift handle and reel arms, including the lock nuts.
  for(const s of pair){
    const u=s*.247,h=s>0?.491:.482
    const a=s*.137
    bar([a,.079,.289],[u,.079,h],.023,colour,pipe,10)
    bar([a,.109,.289],[u,.109,h],.008,alloy,43,6)
    roller(a,.128,.288,.027)
    box(s*.086,-.043,.332,.023,.026,.042,chassis,pipe,.006)
    disc(u,.111,h,.029,black)
    reel(u,.14,h,.158,.0172,s>0?.088:.053,s>0?7:8,s>0?charcoal:silver,s>0)
  }
  bar([-.098,-.043,.374],[.098,-.043,.374],.012,black,pipe,9)
  thread([takeOff(.247,.491,.088,.077,.301,true),[.077,.301],[.061,.294],[.047,.298],[.018,.303],
    [-.017,.281],[-.019,.266],[-.007,.254],[.045,.251],[.059,.234],[.061,.179],
    [.059,.139],[.068,.115],[.068,.098],[.058,.084],[.041,.083],[-.043,.099],
    [-.053,.116],takeOff(-.247,.482,.053,-.053,.116,false)],.143,.016)
  // Two labelled cans stored below the machine on the middle shelf.
  for(let j=0;j<2;j++){
    const a=.063-.104*j,d=-.009+.052*j,z=.582-1.074+j*.047
    filmTin(o,a,d,z,.168,.047,j?alloy:slate,j?'16 mm   /   2':'')
  }
}


// The classroom still uses the old 4:3 pull-down screen. Its two side
// curtains are narrower than the house tabs and hang first, then billow.
export function screenDress(api,x,y){
  const o=fitting(api,x,y)
  const velvet=[.152,.042,.026],oak=[.198,.083,.045]
  for(const s of pair){
    const steps=96,folds=11,cycles=folds*2*PI
    for(let i=0;i<=12;i++)for(let j=0;j<=steps;j++){
      const a=i/12,b=j/steps,w=1.927
      const u=s*(1.576+w*b-.029*a*a),z=2.576-2.536*a
      const f=cycles*b+.32*a+.256*sin(11*b+5*a)
      const n=unit([s*.051*cycles*cos(f)/w,1,.038*cos(f)])
      const k=o.put([u,.032-.051*sin(f)+.017*a*a,z-.011*cos(f)],n,velvet,469,b*w,a,.829+.25*cos(f))
      if(i&&j)api.quad(k-steps-2,k-steps-1,k-1,k)
    }
    o.box(s*2.52,-.045,2.556,2.03,.185,.134,oak,463,.008)
    o.box(s*2.52,.053,2.562,2.03,.011,.021,alloy,43)
    o.box(s*2.52,.054,2.654,2.03,.013,.012,oak,463)
    for(let j=0;j<12;j++){
      const u=s*(1.606+1.846*j/11)
      o.box(u,.031,2.521,.021,.022,.042,alloy,43)
    }
    o.bar([s*1.411,-.01,2.49],[s*1.411,-.01,2.739],.005,alloy,43,6)
    o.box(s*1.421,-.032,2.473,.067,.143,.151,charcoal,pipe,.007)
    o.box(s*1.409,.002,.362,.024,.054,.052,black,pipe,.006)
    for(const z of [2.499,2.599])o.disc(s*1.419,.048,z,.006,alloy,43,7)
  }
  o.box(0,.044,2.511,2.792,.01,.007,silver,43)
  o.bar([-.171,.021,.379],[0,.068,.296],.0042,rubber,pipe,5)
  o.bar([0,.068,.296],[.171,.021,.379],.0042,rubber,pipe,5)
  o.bar([-.037,.068,.296],[.037,.068,.296],.009,black,pipe,7)
}


// Permanent 35 mm installation, seen through the last turn of the stair.
// A pedestal carries both head and lamphouse. The removable flanges
// expose a 331 mm feed radius, with a smaller, faster take-up below it.
export function boothProjector(api,c){
  const s=c.sign,o=fitting(api,c.gate.x,c.gate.y,0,1,c.upper)
  const {box,face,text,bar,barrel,lens,disc,bolt,roller,reel,thread}=machine(api,o,-s,false)
  const blue=[[.047,.204,.333],[.057,.267,.421],[.108,.244,.237],[.217,.222,.203]][c.design]
  const iron=[.116,.132,.137],satin=[.261,.286,.289]
  const enamel=[.691,.713,.678]
  // Bolted casting and levelling pads.
  o.contact(.228*s,-.056,.002,1.016,.583,.097,.94)
  for(const a of [-.657,.207])for(const d of [-.278,.16]){
    o.turn(-a*s,d,0,[[.048,0],[.051,.019],[.037,.028],[.027,.049]],black,pipe,9)
    o.turn(-a*s,d,.092,[[.023,.0],[.021,.031],[.002,.031]],alloy,43,6)
  }
  box(-.225,-.056,.041,1.021,.572,.063,iron,pipe,.016)
  box(-.204,-.066,.099,.727,.453,.158,iron,pipe,.01)
  box(-.202,-.054,.226,.668,.425,.837,iron,pipe,.013)
  box(-.202,.157,.246,.589,.016,.687,charcoal,pipe,.005)
  for(let i=0;i<14;i++){
    box(-.538,-.1,.418+i*.026,.013,.142,.011,black)
  }
  box(-.343,-.046,1.026,1.043,.538,.097,charcoal,pipe,.017)
  box(-.344,.224,1.068,1.03,.024,.026,satin,43,.004)
  box(-.223,-.027,1.119,.875,.467,.078,iron,pipe,.009)
  // Remote motor and staggered start switches under the xenon unit.
  box(-.511,.194,1.059,.628,.13,.09,chassis,pipe,.007)
  face(-.511,.264,1.067,.602,.074,silver)
  for(let i=0;i<7;i++){
    const u=-.762+i*.083
    disc(u,.269,1.102,.028,black,pipe,15)
    disc(u,.271,1.102,.023,alloy,43,15)
    bar([u,.273,1.102],[u,.283,1.102],.019,i%3===0?red:charcoal,pipe,11)
    disc(u,.284,1.102,.019,i%3===0?red:charcoal,pipe,13)
    if(i===2)disc(u,.286,1.102,.009,green,21,12)
  }
  for(const u of [-.8,-.226])bolt(u,.265,1.103,.006)
  // Lamphouse. The bulkhead slopes in towards the mechanism while
  // a separate bright strip of bare folded steel caps the edges.
  box(-.683,-.036,1.19,.998,.49,.603,blue,pipe,.018)
  box(-.686,-.038,1.786,.993,.483,.024,tint(blue,.681),pipe,.005)
  box(-1.178,-.036,1.183,.044,.491,.625,alloy,43,.007)
  box(-1.196,-.045,1.219,.013,.406,.541,charcoal)
  box(-.454,.212,1.196,.531,.023,.579,tint(blue,1.087),pipe,.006)
  box(-.236,.221,1.172,.092,.03,.148,enamel,pipe,.007)
  for(const u of [-1.132,-.733,-.681,-.214])for(const z of [1.223,1.759]){
    bolt(u,u<-.72?.214:.225,z,.007)
  }
  for(let j=0;j<13;j++){
    const u=-1.118+.024*j
    box(u,.215,1.281,.009,.012,.123,charcoal)
    box(u,.219,1.286,.004,.006,.113,tint(blue,.829))
    if(j<9)box(-.548+.027*j,-.036,1.808,.011,.296,.006,black)
    box(-1.206,.113-j*.024,1.26,.006,.012,.419,iron)
  }
  face(-.461,.225,1.443,.427,.052,silver)
  face(-.456,.227,1.446,.406,.046,enamel)
  text('ARC   4000',-.457,.229,1.47,.029,black,.372,{tracking:.117})
  face(-.983,.215,1.661,.258,.079,black)
  face(-.984,.217,1.667,.248,.069,paper)
  text('C A U T I O N',-.985,.22,1.716,.015,red,.218)
  text('HOT WHEN RUNNING',-.985,.22,1.686,.013,black,.218)
  // Extractor duct and folded metal collar under the ceiling.
  const tube=(r,z,Z,col)=>o.turn(.792*s,-.023,z,[[r,.0],[r,Z-z]],col,pipe,18)
  o.turn(.792*s,-.023,1.806,[[.138,0],[.127,.027],[.107,.046],[.101,.106]],blue,pipe,21)
  tube(.099,1.898,3.151,slate)
  for(let j=0;j<6;j++){
    const z=1.927+j*.214
    tube(.108,z,z+.016,j===0?charcoal:silver)
  }
  box(-.792,-.023,3.122,.336,.349,.036,iron)
  // Cast and machined surfaces on the intermittent mechanism.
  box(.003,-.062,1.171,.436,.369,.674,satin,pipe,.021)
  box(-.014,.102,1.248,.327,.137,.512,alloy,pipe,.012)
  box(-.013,.177,1.304,.284,.029,.438,slate,pipe,.007)
  face(-.031,.197,1.363,.171,.352,chassis)
  for(const u of [-.116,.092])for(const h of [1.326,1.706])bolt(u,.199,h,.0093)
  // Turret and helical focusing collar, close to the glass.
  barrel(.117,.017,1.507,[[0,.165],[.033,.183],[.146,.181],[.176,.162],[.18,.042]],iron,pipe,24)
  barrel(.245,.017,1.507,[[0,.179],[.021,.183],[.034,.176],[.038,.171]],alloy,43,24)
  lens(.268,.017,1.507,.122)
  barrel(.212,.022,1.239,[[0,.077],[.053,.094],[.162,.094],[.184,.079],[.193,.007]],satin,pipe,18)
  for(let j=0;j<8;j++){
    const a=PI*(j-3.5)/9,D=.022+.095*cos(a),z=1.239+.095*sin(a)
    bar([.278,D,z],[.37,D,z],.0053,chassis,pipe,5)
  }
  bar([.396,.022,1.236],[.448,.022,1.236],.031,black,pipe,12)
  // Steel gate cover, two small knurled tension rollers and the
  // toothed sprockets. The film is threaded between the guide flanges.
  box(.031,.208,1.398,.112,.049,.245,iron,pipe,.013)
  box(.088,.219,1.443,.024,.069,.154,charcoal,pipe,.004)
  box(-.018,.217,1.416,.027,.059,.197,alloy,43,.005)
  for(const z of [1.445,1.566])bolt(.006,.251,z,.009)
  bar([-.023,.26,1.461],[.072,.26,1.465],.0096,silver,43,10)
  bar([.062,.261,1.466],[.101,.25,1.474],.0145,black,pipe,10)
  const rollers=[[-.157,1.829,.035],[-.123,1.712,.049],[-.051,1.676,.021],[.068,1.723,.036],
    [.105,1.679,.016],[.071,1.327,.037],[-.039,1.339,.026],[-.102,1.26,.056],[.16,1.192,.042]]
  for(const [u,z,r] of rollers){
    bar([u,.214,z],[u,.093,z-.03],.013,satin)
    roller(u,.266,z,r)
  }
  for(const u of [-.123,-.102]){
    const z=u<-.111?1.712:1.26
    for(let i=0;i<10;i++){
      const a=i*PI/5
      disc(u+.034*cos(a),.272,z+.034*sin(a),.004,black,pipe,6)
    }
  }
  // Instrument pod above the mechanism. The needle and dial have a
  // real glass face over a printed scale.
  box(.018,.083,1.756,.24,.207,.094,chassis,pipe,.007)
  face(.036,.19,1.767,.117,.07,black)
  face(.036,.191,1.771,.108,.062,paper)
  for(let j=0;j<=8;j++){
    const a=(j-4)*.187
    bar([.036+.048*sin(a),.192,1.774+.048*cos(a)],[.036+.041*sin(a),.192,1.774+.041*cos(a)],.001,black,pipe,4)
  }
  bar([.036,.193,1.777],[.054,.193,1.818],.0018,red,pipe,6)
  const glass=o.at(-s*.036,.196,1.769)
  api.face([glass[0]-.054,glass[1],glass[2]],[.108,0,0],[0,0,.063],[0,1,0],71,1,paper)
  for(const t of pair){
    const u=-.057+t*.013
    disc(u,.192,1.803,.011,rubber,pipe,9)
    disc(u,.194,1.803,.006,t<0?orange:green,21,9)
  }
  // Feed pedestal and the drive axle. Ten open spokes above, eight below.
  bar([-.042,.119,1.821],[-.022,.119,2.284],.042,iron,pipe,10)
  bar([-.142,.132,1.79],[-.022,.132,2.284],.018,satin,pipe,8)
  box(-.019,.13,2.231,.151,.117,.106,iron,pipe,.019)
  box(-.038,.171,.516,.149,.061,.116,chassis,pipe,.009)
  reel(-.019,.221,2.284,.389,.036,.331,10,silver,true)
  reel(-.038,.226,.574,.361,.036,.201,8,slate,false)
  thread([takeOff(-.019,2.284,.331,-.194,1.835,true),[-.194,1.835],[-.173,1.799],[-.103,1.756],[-.074,1.71],
    [-.084,1.684],[-.041,1.649],[.048,1.749],[.074,1.756],[.101,1.735],[.099,1.707],
    [.086,1.679],[.075,1.623],[.075,1.423],[.081,1.363],[.107,1.336],[.092,1.297],
    [.062,1.29],[-.037,1.364],[-.061,1.345],[-.049,1.284],[-.055,1.219],
    [-.096,1.201],[-.14,1.217],[-.156,1.261],[-.122,1.311],[-.071,1.303],
    [.152,1.234],[.197,1.21],[.201,1.177],[.174,1.155],takeOff(-.038,.574,.201,.174,1.155,false)],.226,.035)
  // Red cloth lead and separately clipped black supply.
  for(const [j,col] of [rubber,tint(red,.487)].entries()){
    const points=[[-1.171,-.204,1.336],[-1.239,-.209,1.224],[-1.222,-.225,.731],
      [-1.16,-.294,.134],[-1.027,-.35,.016],[-.759,-.35,.014],[-.691,-.335,.079]]
    for(let i=1;i<points.length;i++){
      const offset=([u,d,z])=>[u,d+.033*j,z]
      bar(offset(points[i-1]),offset(points[i]),j?.008:.011,col,pipe,6)
    }
  }
}


// A rolled edge, two concentric pressed lands and a gum-paper label.
export function filmTin(o,u,d,z,r,h,col,label){
  const ring=[[.001,0],[r-.009,.001],[r-.005,.005],[r-.005,h*.541],
    [r,h*.578],[r,h-.004],[r-.005,h],[r-.016,h]]
  if(label){
    ring.push([r-.021,h-.003],[r*.536,h-.003],[r*.497,h-.0003],
      [r*.443,h-.0003],[r*.418,h-.004],[.001,h-.004])
  }else ring.push([.001,h])
  o.shade(u,d,z+.0009,r*2.061,r*2.061)
  o.turn(u,d,z,ring,col,465,24)
  if(label){
    o.shelf(u,d,z+h+.0008,r*1.173,.049,paper,478)
    o.stamp(label,u,d,z+h+.0015,.019,black,.161)
    o.shelf(u,d+.016,z+h+.0013,r*1.091,.0025,red,478)
    o.shelf(u+.023,d-r*.717,z+h-.0018,r*.748,.023,paper,478)
    for(const s of [-1,1])o.shelf(u-s*.015,d+s*.049,z+h-.003,.006,.012,charcoal)
  }
}

