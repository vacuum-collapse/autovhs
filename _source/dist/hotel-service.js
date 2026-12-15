import {hotelColours as shades} from './hotel-floor.js'
import {foliage} from './plants.js'

const PI=Math.PI,both=[-1,1],up=[0,0,1],front=[0,-1,0],down=[0,0,-1]
const brass=[.599,.372,.139],iron=[.063,.06,.053],black=[.015,.021,.018]
const paper=[.86,.754,.535],bronze=[.243,.127,.053],gold=[1.57,1.118,.546]
const tint=(c,k)=>c.map(x=>x*k)

// A landing door travels into the hollow jamb. The other motor moves
// a security grille up into its own drum. Keep both on the tape clock.
export const hotelVS=`
  if(kind==980){
    float age=background.w;
    float openDoor=uv.y<0.?1.-smoothstep(.064,1.68,age):
      smoothstep(1.71,2.94,age)*(1.-smoothstep(4.95,6.39,age));
    P.x+=.741*uv.x*openDoor;
    kind=211;
  }else if(kind==981){
    float t=clamp((background.w-.03)/1.987,0.,1.);
    float rise=1.-pow(1.-t,1.49);
    P.z+=1.172*(uv.x<0.?1.-rise:rise);
  }
`
export const nightStaffFS=`
  if(kind==981){
    if(P.z>2.212)discard;
    c=vec3(.69+.44*finish.g+.192*finish.b);
    highlight(reflect(-v,n),.139,.183);
  }else if(kind==982){
    // Four paired tones reach the empty message box. The flags drop
    // back into the black field except for the reserved room.
    float age=background.w;
    float s=age-.62*uv.x;
    float call=smoothstep(.0,.034,s)*(1.-smoothstep(.236,.286,s));
    float late=uv.y>.5?smoothstep(1.86,1.894,age):0.;
    c=mix(vec3(.029,.013,.004),vec3(3.21,1.098,.177),max(call,late));
    irradiance=vec3(1.);
  }
`

// Machined escutcheons and deep mouldings use the same local axes as the
// reception furniture. Lettering stays on the static housing of each part.
export function installHotel(room,api,fixture){
  const c=room.custom,{decor,arrival,departure,office,porter,board,arcade,garden,sign}=c
  const shade=shades[c.colour],timber=decor.joinery
  const cut=(x,y,a=0)=>fixture(api,x,y,a,.084)
  const label=(f,str,u,v,z,h,w,color=paper)=>
    api.letter(str,f.at(u,v,z),f.rot(front),h,color,w,{tracking:.072,font:'serif'})
  const attach=(m,a,b)=>(v,i)=>{v[i+6]=m;v[i+7]=a;v[i+8]=b}
  function plate(f,x,y,z,w,title){
    f.block(x,y,z-.111,w,.045,.222,tint(timber,1.13),210)
    f.block(x,y-.025,z-.101,w-.027,.011,.201,brass,211)
    f.block(x,y-.033,z-.091,w-.046,.007,.182,shade)
    label(f,title,x,y-.038,z,.081,w-.142)
    for(const s of both)f.bar([x+s*(w/2-.055),y-.036,z],[x+s*(w/2-.055),y-.045,z],.007,brass,211,6)
  }
  function lift({x,y,leaving}){
    const f=cut(x,y),{panel,block,bar}=f
    const base=2.132
    // A real, shallow cab. Dark returns under the pelmet, button rail,
    // a brushed floor sill and illuminated ceiling inset.
    panel([-.98,0,.002],[1.96,0,0],[0,1.925,0],up,shade,212)
    panel([-.98,0,2.316],[1.96,0,0],[0,1.926,0],down,black)
    panel([-.682,.379,2.313],[1.364,0,0],[0,1.312,0],down,[1.912,1.578,1.134],21)
    for(let i=0;i<6;i++)block(-.8+.32*i,1.895,.049,.309,.022,2.241,tint(timber,1.36),210)
    for(const s of both){
      block(s*.958,1.061,.026,.041,1.676,2.274,bronze,211)
      bar([s*.892,.302,.916],[s*.892,1.81,.916],.03,brass,211)
      for(const u of [.371,1.465])bar([s*.892,u,.916],[s*.964,u,.916],.013,iron)
      block(s*.773,-.044,.003,.121,.099,2.283,timber,210)
      block(s*.715,-.101,.006,.034,.023,2.214,brass,211)
      block(s*.721,.024,.004,.015,.213,2.147,bronze,211)
      block(s*.752,.19,.012,.343,.031,2.259,black)
      // The shutter is between the jamb and the car return. It is
      // drawn as one moving piece including its rolled edge strips.
      const leaf=()=>{
        block(s*.36,.074,.016,.716,.036,base-.023,tint(brass,.77),211)
        block(s*.36,.051,.041,.684,.013,2.067,tint(brass,.63),211)
        for(const z of [.183,.21,1.835,1.862])
          block(s*.36,.041,z,.674,.009,.009,tint(brass,1.522),211)
        for(const u of [.037,.681])block(s*u,.042,.026,.012,.008,2.091,bronze,211)
      }
      if(leaving==null)leaf()
      else api.articulate(leaf,attach(980,s,leaving?-1:1))
    }
    for(const z of [.052,.893,2.218])block(0,1.876,z,1.89,.021,.034,brass,211)
    block(0,-.041,2.141,1.71,.133,.137,timber,210)
    block(0,-.112,2.153,1.697,.016,.029,brass,211)
    block(0,-.044,.002,1.473,.282,.011,brass,211)
    for(const v of [-.143,-.115,-.018,.043])block(0,v,.013,1.451,.006,.003,iron)
    block(.974,-.053,1.045,.139,.054,.394,bronze,211)
    for(const z of [1.149,1.332]){
      bar([.974,-.079,z],[.974,-.104,z],.041,black,20,16)
      block(.974,-.107,z-.027,.055,.009,.054,z<1.2?gold:brass,z<1.2?21:211)
    }
    plate(f,0,-.044,2.445,1.036,'LIFT   '+(c.colour+1))
    plate(cut(c.inlet,y),0,-.023,2.442,1.731,'HOTEL   RECEPTION')
    block(0,1.853,1.503,.797,.035,.191,shade)
    label(f,'GROUND FLOOR',0,1.833,1.595,.072,.685)
  }

  function directory({x,y},arriving){
    const f=cut(x,y),{block,bar}=f
    const floor=Math.floor(c.doorA.number/100)
    for(const s of both)bar([s*.419,0,2.186],[s*.419,-.317,2.186],.023,brass,211)
    block(0,-.329,2.122,1.156,.116,.111,bronze,211)
    block(0,-.33,2.113,1.063,.093,.017,gold,21)
    block(0,-.053,.609,1.29,.116,1.482,timber,210)
    block(0,-.117,.636,1.241,.013,1.421,brass,211)
    block(0,-.127,.661,1.196,.012,1.376,shade,40)
    label(f,arriving?'DIRECTORY':'TRANSFERS',0,-.134,1.871,.113,1.053)
    const listings=arriving?['NIGHT PORTER','RECEPTION','GUEST ROOMS','TELEPHONES']:
      ['AIR TERMINAL','DEPARTURES','LEFT LUGGAGE','RECEPTION']
    for(const [i,title] of listings.entries()){
      const z=1.604-i*.228
      label(f,title,-.104,-.138,z,.073,.81)
      label(f,i===2&&arriving?String(floor):['G','1','G',String(floor)][i],.417,-.138,z,.089,.147)
      block(0,-.138,z+.109,1.016,.005,.006,brass,211)
    }
    for(const u of both)bar([u*.561,-.134,1.99],[u*.561,-.143,1.99],.009,brass,211,7)
    plate(cut(arriving?c.inlet:room.exit,y),0,-.022,2.446,1.43,arriving?'GUEST ROOMS':'TO TERMINAL')
  }

  if(arrival?.car)lift(arrival)
  else if(arrival)directory(arrival,true)
  if(departure)directory(departure,false)
  for(const {x,y,a} of c.phones||[]){
    const f=cut(x,y,a)
    f.block(0,-.021,1.215,.955,.039,.461,timber,210)
    plate(f,0,-.024,1.553,.943,'HOUSE  PHONE')
    for(const s of both){
      f.block(s*.509,-.242,.936,.058,.482,1.098,timber,210)
      f.block(s*.509,-.491,.936,.039,.017,1.098,brass,211)
    }
    f.block(0,-.248,2.025,1.153,.529,.069,timber,210)
    f.panel([-.374,-.369,2.021],[.748,0,0],[0,.214,0],down,[1.12,.816,.433],21)
    label(f,'DIAL  0  FOR  RECEPTION',0,-.044,1.26,.033,.682)
  }

  // Set the glazing within the opening left by the two actual wall
  // sections. At every corner the return begins behind a timber stile.
  for(const {x,y,X,Y} of c.screens){
    const axis=x===X,w=Math.hypot(X-x,Y-y),n=Math.ceil(w/1.26)
    const f=cut((x+X)*.5,(y+Y)*.5,axis?sign*PI/2:0)
    const {block,panel}=f
    for(const z of [.923,2.158])block(0,0,z,w,.207,.069,timber,210)
    for(const z of [.972,2.164])block(0,0,z,w,.218,.009,brass,211)
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*w
      block(u,0,.902,.074,.194,1.32,timber,210)
      block(u,0,.996,.016,.202,1.162,brass,211)
      if(!i)continue
      panel([u-w/n,0,.992],[w/n,0,0],[0,0,1.17],front,paper,71)
      for(const z of [1.811,1.867])block(u-.5*w/n,0,z,w/n,.102,.018,timber,210)
    }
  }
  if(office)plate(cut((c.c+sign*(c.win-1.39)+office.x)*.5,office.y,Math.PI),0,-.103,2.421,2.168,'BUSINESS CENTRE')
  if(arcade){
    const f=cut(arcade.x,arcade.y)
    f.block(0,0,2.228,2*arcade.r,.238,.519,timber,210)
    f.block(0,0,2.253,2*arcade.r,.244,.017,brass,211)
    plate(f,0,-.139,2.46,1.685,'RESIDENTS  ONLY')
    for(const s of both)f.block(s*arcade.r,0,0,.123,.234,2.766,timber,210)
  }

  if(board){
    const f=cut(board.x,board.y),{block,at,bar}=f
    const called=c.background?.kind==='busyLine'
    if(arcade)for(const u of both)block(u*.474,-.037,.988,.046,.16,1.197,timber,210)
    block(0,-.129,1.034,1.025,.112,1.081,timber,210)
    block(0,-.192,1.051,.993,.017,1.051,brass,211)
    block(0,-.207,1.067,.961,.017,1.02,shade)
    label(f,'MESSAGES',0,-.217,1.953,.086,.836)
    const target=c.doorA.number
    for(let i=0;i<12;i++){
      const u=(i%3-1)*.294,z=1.763-Math.floor(i/3)*.174
      const slot=i===8?target:target+(i<8?i+1:i+2)
      block(u,-.22,z-.063,.261,.017,.127,black)
      block(u-.036,-.236,z-.043,.161,.018,.087,paper)
      label(f,String(slot),u-.036,-.246,z,.051,.141,black)
      bar([u+.084,-.217,z],[u+.084,-.249,z],.029,bronze,211,10)
      const glow=()=>block(u+.084,-.252,z-.021,.042,.012,.042,[.19,.04,.008])
      if(called&&(i===1||i===4||i===5||i===8)){
        api.articulate(glow,attach(982,[1,4,5,8].indexOf(i),i===8?1:0))
      }else glow()
    }
    api.letter('DIAL   0',at(0,-.217,1.134),front,.038,paper,.337,{tracking:.177})
  }

  if(porter){
    const f=cut(porter.x,porter.y,porter.a),{block,bar,panel}=f
    const live=c.background?.kind==='chainSet'
    block(0,.034,.012,2.861,.43,.979,timber,210)
    block(0,-.047,.979,2.958,.583,.069,brass,211)
    block(0,-.052,1.047,2.974,.594,.031,shade,214)
    for(let j=-11;j<=11;j++)block(j*.117,-.194,.076,.056,.031,.886,tint(timber,1.36),210)
    for(const s of both){
      block(s*1.443,0,0,.188,.186,2.75,timber,210)
      block(s*1.481,-.093,.014,.026,.032,2.745,brass,211)
      block(s*1.437,2.157,0,.167,.178,2.731,timber,210)
      block(s*1.437,1.103,.053,.107,2.021,.858,timber,210)
      panel([s*1.436,.012,.896],[0,2.11,0],[0,0,1.269],[-s,0,0],paper,71)
      for(let j=1;j<=7;j++){
        const v=j*.263
        bar([s*1.433,v,.918],[s*1.433,v,2.212],.012,brass,211,7)
      }
    }
    block(0,.962,2.188,3.051,2.41,.386,timber,210)
    panel([-.608,.642,2.185],[1.216,0,0],[0,.552,0],down,[1.912,1.483,.731],21)
    block(0,-.25,2.205,3.044,.026,.029,brass,211)
    plate(f,0,-.279,2.405,2.471,'LEFT  LUGGAGE')
    if(live){
      // A chain driven roller. The leading rail reaches the counter on
      // the last clack. Each strip disappears behind the fascia in turn.
      api.articulate(()=>{
        for(let i=0;i<17;i++){
          const z=1.092+i*.068
          block(0,.01,z,2.846,.025,.051,tint(brass,i%2?.978:.894),211)
          block(0,-.004,z+.043,2.846,.011,.009,brass,211)
        }
        block(0,0,1.077,2.852,.056,.037,bronze,211)
      },attach(981,c.background.sign,0))
    }
    for(let i=0;i<=room.profile.clutter*7;i++){
      const u=-.765+i*.109
      block(u,-.221,1.078,.087,.148,.004,paper)
      api.letter(String(c.doorA.number),f.at(u,-.22,1.083),up,.021,black,.075,{up:f.rot([0,1,0])})
    }
  }
  if(garden){
    const f=cut(garden.x,garden.y),{block,shadow}=f
    shadow(2.1,3.268)
    block(0,0,.013,1.031,2.022,.177,tint(timber,.65),210)
    block(0,0,.171,1.253,2.248,.367,timber,210)
    block(0,0,.393,1.267,2.262,.018,brass,211)
    block(0,0,.511,1.362,2.328,.065,shade,214)
    block(0,0,.548,1.397,2.345,.019,brass,211)
    block(0,0,.576,1.198,2.147,.009,[.043,.022,.006])
    for(const s of both){
      block(0,s*1.12,.568,1.396,.103,.08,shade,214)
      block(s*.648,0,.568,.103,2.157,.08,shade,214)
    }
    for(let j=0;j<3;j++){
      const [x,y]=f.at(0,(j-1)*.731,0)
      foliage(api,x,y,.583,{kind:j===1?'palm':j?'spider':'calathea',detail:1,
        seed:decor.seed+j,height:j===1?1.264:.669,spread:j===1?1.371:.979,light:1.482})
    }
  }
}
