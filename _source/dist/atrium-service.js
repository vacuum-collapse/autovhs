import {hotelColours} from './hotel-floor.js'

const {PI,sin,cos,abs}=Math
const both=[-1,1],warm=[1.612,1.316,.859],orange=[.842,.264,.05],blue=[.075,.29,.45]
const paint=(c,k)=>c.map(x=>x*k)
const text={emissive:true}

// The car ropes are fixed to the roof. Only their bottom ends move.
// The brake on the second rig is on a horizontal track. Each carriage
// keeps its original travel direction when this room is rebased.
export const atriumVS=`
  if(kind==984){
    float age=max(0.,background.w);
    float t=clamp(age/1.71,0.,1.);
    float stop=max(0.,age-1.71);
    float hang=(1.-pow(1.-t,1.46))+.021*sin(stop*13.)*exp(-3.11*stop);
    float rise=uv.y<0.?hang:1.-hang;
    P.z+=3.14*rise*uv.x;
    float sway=uv.x*t*exp(-1.07*stop);
    P.xy+=vec2(.032*sin(age*3.85),.077*sin(age*2.39))*sway;
    kind=76;
  }else if(kind==985){
    float t=clamp(background.w/2.09,0.,1.);
    float travel=1.-pow(1.-t,1.934);
    P.x+=4.761*uv.x*travel;
    P.z+=.013*sin(t*34.)*(1.-t);
    kind=76;
  }
`

// A far bridge rests on its side between storeys, still attached to its
// piers. Turn both the slab and the normals around the same longitudinal axis.
export function rotateWalk(api,draw,x,z,d){
  api.articulate(draw,(v,i)=>{
    const a=v[i]-x,b=v[i+2]-z,n=v[i+3]
    v[i]=x-b*d;v[i+2]=z+a*d
    v[i+3]=-d*v[i+5];v[i+5]=n*d
  })
}

export function bridgeFixtures(room,api,kit){
  const c=room.custom,{stations,anomaly,run,mid,B,sign}=c
  const {flat,side,block,steel,cream,coal,bronze}=kit
  const tint=hotelColours[c.colour]
  const {tube,letter,articulate}=api
  const ink=[.025,.043,.045],silver=[.39,.417,.391]
  for(const p of stations){
    const {d,outer,y,Y,type}=p,midY=(y+Y)/2
    const box=(u,v,z,w,depth,h,color,m=76)=>
      block(outer-d*(v-depth/2),midY+u-w/2,z,outer-d*(v+depth/2),midY+u+w/2,z+h,m,color)
    const words=(str,u,v,z,h,w,color=warm)=>
      letter(str,[outer-d*v,midY+u,z],[-d,0,0],h,color,w,text)
    const rod=(u,v,z,U,V,Z,r,color=steel)=>
      tube([outer-d*v,midY+u,z],[outer-d*V,midY+U,Z],r,76,color,6)
    // The light box and its steel hanger stand off the glazed wall.
    const title={phones:'TELEPHONES',store:'BAGGAGE',seats:'WAITING   AREA',transfer:'TRANSFERS'}[type]
    box(0,.719,2.035,3.54,.188,.386,ink)
    box(0,.814,2.056,3.496,.011,.335,tint)
    words(title,0,.825,2.227,.153,2.96)
    for(const i of both){
      box(i*1.534,.719,2.413,.083,.086,.341,steel)
      box(i*1.559,.829,2.167,.067,.017,.127,warm,21)
    }
    flat(outer-d*.652,midY-1.67,2.031,outer-d*.777,midY+1.67,21,warm,-1)
    if(type==='phones'){
      for(const u of [-1.017,1.053]){
        box(u,.309,.966,1.331,.09,1.084,tint)
        box(u,.358,1.261,.393,.02,.343,cream)
        for(let i=0;i<6;i++)box(u,.372,1.296+i*.049,.335-i%2*.082,.011,.014,coal)
        for(const s of both){
          box(u+s*.62,.647,.734,.063,.758,1.324,steel)
          box(u+s*.62,1.028,.727,.042,.026,1.344,silver)
        }
        box(u,.588,1.983,1.269,.831,.058,cream)
      }
    }else if(type==='seats'){
      // Four moulded vinyl seats on a single steel beam. The ash cups
      // belong to the arms between seats, even when the arm leans.
      box(0,.813,.284,3.45,.132,.138,steel)
      for(const s of both){
        box(1.297*s,.812,.01,.093,.122,.303,steel)
        box(1.297*s,.812,.004,.119,.714,.043,coal)
      }
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.81
        const colour=paint(tint,1.59+(j&1)*.233)
        box(u,.845,.408,.742,.58,.103,colour)
        box(u,.541,.415,.742,.125,.642,colour)
        box(u,.606,.56,.67,.028,.417,paint(colour,1.126))
        box(u,1.143,.427,.72,.034,.064,paint(colour,.71))
        for(const s of both)rod(u+s*.316,.445,.414,u+s*.316,.464,1.039,.021)
      }
      for(let j=0;j<5;j++){
        const u=(j-2)*.81
        rod(u,.86,.302,u,.86,.675,.029)
        rod(u,.512,.677,u,1.142,.677,.044)
        box(u,.878,.713,.081,.164,.013,silver)
      }
    }else if(type==='transfer'){
      box(0,1.409,.038,3.09,.476,.939,tint)
      box(0,1.425,.932,3.172,.54,.088,cream)
      box(0,1.657,.133,2.986,.06,.734,ink)
      for(let j=-13;j<=13;j++)box(j*.108,1.695,.199,.053,.041,.604,bronze)
      for(const s of both){
        box(1.395*s,1.463,.997,.081,.089,1.355,steel)
        box(1.395*s,1.129,.023,.091,1.248,.092,steel)
      }
      // A low speaker port and unclaimed travel documents on the sill.
      side(outer-d*1.461,midY-1.414,1.286,outer-d*1.461,midY+1.414,2.293,71,cream,-d)
      for(const h of [1.271,2.293])box(0,1.462,h,2.837,.067,.046,steel)
      box(-.693,1.413,1.021,.319,.208,.043,cream)
      for(const j of [1,2,3])box(-.693,1.522,1.021+.011*j,.308,.011,.003,bronze)
      box(.59,1.39,1.021,.659,.16,.193,coal)
      words('CLOSED',.59,1.474,1.118,.069,.609)
    }
    if(p.core){
      const {x,y,width}=p.core,w=width*.5
      block(x-w,y-.312,0,x+w,y+.312,2.76,70,[.404,.391,.334])
      for(const s of both){
        const edge=x+s*w
        block(edge-.038,y-.334,.039,edge+.038,y+.334,2.755,76,steel)
        block(edge-.048,y-.356,.714,edge+.048,y+.356,.867,76,silver)
      }
      for(const z of [.021,.749,2.193,2.594])
        block(x-w,y-.343,z,x+w,y+.343,z+.107,76,steel)
      block(x-w+.093,y-.371,1.061,x+w-.093,y-.297,2.062,76,ink)
      side(x-w+.132,y-.372,1.09,x+w-.132,y-.372,2.025,21,tint,-1)
      letter(title,[x,y-.377,1.76],[0,-1,0],.166,warm,width-.464,text)
      const u=x+d*.413
      tube([x-d*.414,y-.406,1.383],[u,y-.406,1.383],.031,21,warm,6)
      for(const s of both)
        tube([u,y-.406,1.383],[u-d*.159,y-.406,1.383+s*.151],.031,21,warm,6)
      // A slotted fan panel faces the gallery with a hinged lower door.
      block(x-w+.15,y-.347,.175,x+w-.15,y-.277,.631,76,ink)
      for(let j=0;j<7;j++){
        const z=.218+.054*j
        block(x-w+.182,y-.36,z,x+w-.182,y-.344,z+.021,76,silver)
      }
      continue
    }
    // Suspended finger board, visible even if the walk stays in the
    // main tube. Lengthwise indexing relates both branches of a circuit.
    const x=p.x,v=p.y+.393
    for(const s of both)block(x+s*.88-.026,v-.052,2.474,x+s*.88+.026,v+.052,2.742,76,steel)
    block(x-1.175,v-.093,2.104,x+1.175,v+.093,2.498,76,ink)
    side(x-1.136,v-.096,2.136,x+1.136,v-.096,2.465,21,tint,-1)
    const label=x===B?'HOTEL   LOBBY':c.name==='circuit'?'LINKS   1   2':'HOTEL   LINK'
    letter(label,[x-.143,v-.101,2.301],[0,-1,0],.146,warm,1.838,text)
    for(const i of both){
      tube([x+.944,v-.113,2.39],[x+.944+i*.075,v-.113,2.313],.016,21,warm,5)
    }
    tube([x+.944,v-.113,2.39],[x+.944,v-.113,2.206],.016,21,warm,5)
  }

  if(anomaly?.kind==='twist'){
    // A row of support hoops through the last leg acquires a quarter
    // turn. The upper corners cut the soffit before emerging from the
    // opposite panes. The inscribed clear passage remains continuous.
    const [start]=c.route[c.route.findIndex(q=>q[0]===B&&q[1]===mid)-1]
    const run=abs(start-B)-4.222,count=Math.ceil(run/1.29)
    for(let i=0;i<=count;i++){
      const t=i/count,x=start-sign*(2.111+t*run)
      const theta=anomaly.d*t*PI*.5,C=cos(theta),S=sin(theta)
      // Expand each inclined bearing by the projection of the
      // operator's foot clearance. No lower chord can cross the floor.
      const rail=a=>mid+a*Math.max(1.477,.946*abs(C)+Math.max(0,-a*S)*1.381+.119)
      const low=1.381-Math.max(1.293,.946*abs(S)+C*1.381+.119)
      const l=rail(-1),r=rail(1),high=2.674
      articulate(()=>{
        for(const y of [l,r]){
          block(x-.073,y-.062,low-.065,x+.073,y+.062,high+.065,76,steel)
          block(x-.077,y-.077,low+.09,x+.077,y+.077,low+.281,76,bronze)
        }
        for(const z of [low,high]){
          block(x-.073,l+.062,z-.065,x+.073,r-.062,z+.065,76,tint)
          block(x-.08,l+.296,z-.017,x+.08,r-.296,z+.017,76,silver)
        }
      },(v,k)=>{
        const y=v[k+1]-mid,z=v[k+2]-1.381,n=v[k+4],h=v[k+5]
        v[k+1]=mid+y*C-z*S;v[k+2]=1.381+y*S+z*C
        v[k+4]=n*C-h*S;v[k+5]=n*S+h*C
      })
    }
  }
  if(!run)return
  const {x,y,cradle,leaving}=run
  if(cradle){
    articulate(()=>{
      // Cleaning stage with a pair of wound cable drums, scuffed hazard
      // bars, a blue pail and a squeegee leaning against the outer rail.
      block(x-1.37,y-.446,.395,x+1.37,y+.446,.546,76,steel)
      for(const side of both){
        const b=y+.436*side,u=x+side*1.224
        block(x-1.367,b-.024,.496,x+1.367,b+.024,.759,76,orange)
        for(let j=-5;j<=5;j++)
          block(x+j*.24-.059,b-.028,.538,x+j*.24+.059,b+.028,.711,76,ink)
        for(let j=-2;j<=2;j++)
          tube([x+j*.648,b,.552],[x+j*.648,b,1.622],.027,76,steel,6)
        for(const h of [1.033,1.63])tube([x-1.326,b,h],[x+1.326,b,h],.034,76,orange,6)
        block(u-.155,y-.224,.557,u+.155,y+.224,1.36,76,orange)
        tube([u,y-.265,1.216],[u,y+.265,1.216],.121,76,coal,8)
        tube([u,y,1.241],[u,y,30.762],.024,76,ink,6)
        tube([u+.096,y,1.241],[u+.096,y,30.762],.011,76,steel,5)
      }
      tube([x+.182,y,.545],[x+.182,y,.925],.163,76,blue,11)
      tube([x+.182,y,.897],[x+.182,y,.935],.179,76,silver,11)
      tube([x-.519,y,.546],[x-.774,y+.434,2.164],.023,76,silver,6)
      block(x-1.031,y+.416,2.123,x-.526,y+.466,2.184,76,coal)
    },(v,i)=>{
      v[i+6]=984;v[i+7]=v[i+2]>10?0:1;v[i+8]=leaving?-1:1
    })
  }else{
    // An underslung luggage carrier rolls past the window, several
    // metres beyond the glass. Its stops and overhead rail stay behind.
    const to=sign*(leaving?-1:1),center=x+sign*.611
    for(const s of both){
      const a=center+s*3.637
      block(a-.094,y-.126,3.951,a+.094,y+.126,30.768,76,steel)
      block(a-.162,y-.187,3.735,a+.162,y+.187,4.145,76,orange)
    }
    block(center-3.746,y-.118,3.914,center+3.746,y+.118,4.079,76,steel)
    block(center-3.746,y-.161,3.869,center+3.746,y+.161,3.937,76,silver)
    const u=center-to*2.3805
    articulate(()=>{
      for(const s of both){
        const a=u+s*.679
        block(a-.129,y-.187,3.742,a+.129,y+.187,3.881,76,coal)
        for(const side of both){
          tube([a,y+.116*side,3.797],[a,y+.392*side,.639],.026,76,silver,6)
          tube([a,y+.116*side,3.797],[a,y+.186*side,3.797],.077,76,steel,8)
        }
      }
      block(u-.822,y-.417,.464,u+.822,y+.417,.649,76,orange)
      for(let j=0;j<4;j++){
        const a=u+(j-1.5)*.357,h=[1.433,1.293,1.636,1.305][j]
        block(a-.169,y-.294,.647,a+.169,y+.294,h,76,[tint,bronze,ink,blue][j])
        block(a-.025,y-.31,.649,a+.025,y-.293,h,76,cream)
        block(a-.105,y-.33,h-.113,a+.057,y-.314,h-.059,76,warm)
        for(const s of both)block(a+s*.052,y-.032,h,a+s*.052+.018,y+.027,h+.057,76,ink)
        block(a-.052,y-.032,h+.047,a+.07,y+.027,h+.071,76,ink)
      }
    },(v,i)=>{v[i+6]=985;v[i+7]=to})
  }
}
