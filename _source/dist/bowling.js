// Fourteen maple lanes, seven pairs of scoring terminals and shared returns.
// Travel runs across the approaches, never along the oiled lane beds.
import {venue} from './venue.js'
import {alleyBranch} from './bowling-plan.js'
import {bowlingMotionVS,bowlingMotionFS,bowlingShade} from './bowling-motion.js'
import {fitAlley} from './bowling-hall.js'
import {oilerLane} from './background.js'

const pairs=7,pitch=3.3,firstPair=8.1
const center=i=>firstPair+i*pitch
const up=[0,0,1],down=[0,0,-1],front=[-1,0,0]
const navy=[.029,.058,.068],ivory=[.68,.64,.51],black=[.012,.013,.012],
  rust=[.59,.094,.038],steel=[.29,.303,.28],gold=[.868,.442,.057]
export function bowlingPlan(ctx){
  const {entry,sign,depth,node,wall,r,ri,profile}=ctx
  const exit=-sign*(4.44+1.068*r())
  const stops=[],practicals=[],lights=[],walkBlocks=[]
  const lane=center(2)+.825
  const theme=ri(0,2),start=2*ri(0,12)+1
  const custom={type:'bowling',sign,stops,walkBlocks,walkMargin:.425,noAuto:true,
    practicals,lights,theme,start,venueCues:['houseBall','pinsetter','lastFrame'],started:{}}
  if(!profile.original){
    const pick=r()
    return alleyBranch(ctx,custom,{ball:pick<.41||pick>.8,pins:pick>.22&&pick<.85,score:pick>.61||r()<.21})
  }
  const move=(u,y,R=1.28)=>node(u*sign,y,R)
  const part=(x,y,X,Y,z=0,Z=3.72)=>wall(x*sign,y,X*sign,Y,z,Z)
  function opening(u,y){
    part(-15,y,u-1.24,y+.19);part(u+1.24,y,20,y+.19)
    part(u-1.24,y,u+1.24,y+.19,2.29)
  }
  opening(entry*sign,0);opening(exit*sign,depth-.19)
  part(-15.2,0,-15,depth);part(20,0,20.2,depth)
  part(-15,5,-10,5.17);part(-3.44,5,20,5.17)
  part(-10,5,-3.44,5.17,2.58)
  part(-15,30.77,-9.41,31);part(-3.04,30.77,20,31)
  part(-9.41,30.77,-3.04,31,2.58)
  move(sign*entry,2.81,.95);move(-6.87,2.81,1.34)
  move(-6.87,6.52);move(-6.24,8.35);move(-6.24,13.05,1.07)
  move(-1.88,13.05,1.29);move(-1.88,lane)
  move(-1.504,18.48,1.68);move(-1.782,23.01,1.18)
  move(-6.34,23.01,1.29);move(-6.34,26.37);move(-6.46,30.03)
  move(exit*sign,33.69)
  const pick=r()
  if(pick<.41||pick>.8)stops.push({type:'houseBall',x:-6.24*sign,y:8.35,atX:-4.24*sign,atY:center(0),z:.515,sign})
  if(pick>.22&&pick<.85)stops.push({type:'pinsetter',x:-1.88*sign,y:lane,atX:18.46*sign,atY:lane,z:.42,sign})
  if(pick>.61||r()<.21)stops.push({type:'lastFrame',x:-6.34*sign,y:26.37,atX:-4.622*sign,atY:center(6),z:2.31,sign})
  for(const y of [2.41,33.64])for(const x of [-12,-8,-4,0,4,8,12,16])lights.push([x*sign,y,.62])
  for(let i=0;i<pairs;i++){
    const y=center(i)
    for(const x of [-12,-7.2,-2.61,2.93,8.11,14,18.41]){
      practicals.push([x*sign,y,x>0?2.826:3.26,(x>6?1.43:1.04)*(.8+.31*r()),1.08,1.04,.89,.97,.126])
    }
    const a=sign*(-5.43),b=sign*(-2.96)
    walkBlocks.push({x:Math.min(a,b),X:Math.max(a,b),y:y-.51,Y:y+.51,z:0,Z:1.01})
  }
  return {exit,door:2.48,custom}
}

function returnRack(g,y,i,accent,rand){
  const {block,rod,lathe,label}=g,sign=g.sign??g.p([1,0,0])[0]
  // Two parallel chrome runners in a cast cradle. Stop the new ball
  // against the first of the three left behind on the near end.
  block(-3.45,y,.01,.84,.604,.74,accent,20,.14)
  block(-3.45,y,.056,.862,.614,.127,navy,40,.031)
  block(-3.875,y,.371,.038,.374,.321,black,20,.018)
  for(const k of [-1,1]){
    rod([-5.22,y+k*.069,.399],[-3.73,y+k*.069,.399],.018,steel)
    rod([-5.2,y+k*.069,.396],[-5.2,y+k*.069,.104],.027,steel)
    block(-3.446,y+k*.304,.534,.606,.004,.046,ivory)
  }
  block(-5.213,y,.36,.078,.32,.115,black)
  block(-5.18,y,.011,.32,.372,.099,navy)
  const colors=[navy,[.207,.018,.028],[.032,.176,.175],[.362,.194,.028]]
  const sphere=Array.from({length:11},(_,n)=>[.108*Math.sin(n*Math.PI/10),-.108*Math.cos(n*Math.PI/10)])
  for(let j=0;j<3;j++){
    const x=-5.06+.219*j
    lathe(x,y,.502,sphere,colors[Math.floor(rand()*colors.length)],904,16)
    for(const [a,b] of [[-.028,-.017],[.02,-.026],[.033,.036]])
      rod([x+a,y+b,.594],[x+a,y+b,.607],.011,black,20,7)
  }
  if(i===0)lathe(-3.612,y,.502,sphere,[.611,.122,.018],905,24)
  for(const s of [-1,1])rod([-4.15,y+.381*s,2.627],[-4.15,y+.381*s,3.701],.034,steel)
  block(-4.15,y,1.91,.891,1.529,.843,navy,20,.073)
  block(-4.599,y,1.962,.043,1.371,.718,black,20,.018)
  if(g.sign)g.panel([-4.634,y-.6315,2.016],[0,1.263,0],[0,0,.604],front,[.031,.137,.134],i===6?906:907)
  else block(-4.625,y,2.016,.016,1.263,.604,[.031,.137,.134],i===6?906:907)
  label('FRAME',-4.64,y+sign*.429,2.53,front,.085,ivory,.351,{emissive:true})
  for(let f=0;f<10;f++){
    const a=y+sign*(.5355-.119*f)
    label(String(f+1),-4.64,a,2.404,front,.054,[.684,.963,.696],.112,{emissive:true})
    block(-4.638,a+sign*.0595,2.129,.003,.006,.22,[.239,.403,.329])
  }
  for(const z of [2.123,2.346])block(-4.638,y,z,.003,1.189,.009,[.239,.403,.329])
  label('PLAYER  1',-4.641,y-sign*.308,2.069,front,.052,ivory,.51,{emissive:true})
}

function tenpins(g,y,live,back=0){
  const {lathe,block}=g
  const rows=[[.025,0],[.044,.021],[.059,.082],[.06,.124],[.047,.17],[.026,.218],
    [.023,.265],[.029,.3],[.039,.327],[.036,.352],[.02,.374],[0,.38]]
  for(let k=0;k<4;k++)for(let j=0;j<=k;j++){
    const x=18.29-back+.264*k,v=y+(j-k*.5)*.305
    lathe(x,v,.009,rows,[.73,.69,.593],live?901:900,live?14:8)
  }
  block(18.64-back,y,.704,1.154,1.212,.189,steel,live?902:40)
  block(17.92-back,y,.747,.081,1.261,.142,gold,live?903:40)
  for(const k of [-1,1])block(17.92-back,y+k*.553,.866,.06,.053,.89,steel,live?903:40)
}

// A battery-powered lane conditioner on the return pass. The body
// spans the maple boards. The guide wheels stay inside the gutters.
function laneOiler({block,rod},y=oilerLane){
  const body=[.712,.603,.394],trim=[.062,.081,.087],blue=[.023,.117,.154]
  const b=(x,v,z,w,d,h,color,r=0,m=923)=>block(x,y+v,z,w,d,h,color,m,r)
  const axle=(x,z,v,u,r,color,m=923)=>rod([x,y+v,z],[x,y+u,z],r,color,m,12)
  b(0,0,.057,.746,1.036,.138,blue,.028)
  b(.005,0,.19,.729,1.012,.025,trim)
  b(.014,0,.212,.716,1.017,.122,body,.034)
  // Squeegee, absorbent roller and two pairs of protective bumpers.
  axle(-.335,.061,-.502,.502,.058,[.352,.306,.203],925)
  axle(.324,.078,-.493,.493,.075,trim,925)
  b(-.377,0,.026,.014,1.008,.074,trim)
  for(const s of [-1,1]){
    b(0,.517*s,.098,.657,.029,.064,trim,.012)
    b(.047,.366*s,.333,.31,.149,.014,blue,.006)
    for(let i=0;i<8;i++)b(i*.033-.067,.366*s,.347,.015,.122,.003,trim)
    for(const x of [-.224,.217]){
      axle(x,.074,s*.468,s*.54,.072,black,925)
      axle(x,.074,s*.54,s*.546,.038,steel)
      b(x,.529*s,.158,.15,.046,.03,black,.009)
    }
    // Folding chrome handle, here clipped against the cover.
    b(.21,.249*s,.333,.067,.038,.049,trim,.011)
    rod([.21,y+.249*s,.368],[-.247,y+.249*s,.411],.013,steel,923)
    b(-.349,s*.411,.245,.023,.139,.058,trim)
    b(-.361,s*.411,.244,.007,.121,.056,gold,0,924)
  }
  axle(-.247,.411,-.262,.262,.015,steel)
  axle(-.247,.411,-.14,.14,.023,trim)
  b(.079,0,.332,.334,.376,.052,trim,.018)
  b(.118,0,.383,.119,.292,.008,[.021,.151,.107])
  b(-.352,0,.239,.014,.543,.056,blue)
  b(-.366,0,.146,.039,.885,.046,rust)
  for(let j=0;j<6;j++)b(-.045,(j-2.5)*.045,.384,.048,.033,.011,j>3?rust:body)
  b(.278,0,.334,.065,.223,.043,black)
  b(.278,0,.374,.064,.209,.071,gold,.013,924)
}

export function buildBowling(room,api){
  const g=venue(room,api),{block,rod,label,panel,walls}=g
  const {sign,theme,start}=room.custom
  const accent=[rust,[.019,.237,.248],[.421,.138,.047]][theme]
  const second=theme===1?rust:[.063,.192,.189]
  if(room.custom.club)return fitAlley(room,api,g,{returnRack,tenpins,laneOiler})
  laneOiler(g)
  walls([.63,.589,.487])
  // A low acoustic lid out over the decks. The mezzanine has an open
  // grid of steel channels and suspended fluorescent trays.
  panel([-15,0,0],[9.54,0,0],[0,36,0],up,[.161,.161,.132],908)
  panel([-5.46,0,0],[25.46,0,0],[0,36,0],up,[.704,.493,.264],909)
  panel([-15,0,3.72],[35,0,0],[0,36,0],down,[.696,.671,.606])
  for(const y of [0,31])panel([-15,y,2.76],[35,0,0],[0,5,0],down,[.639,.62,.532])
  panel([.42,5.17,2.98],[19.58,0,0],[0,25.6,0],down,[.519,.504,.432])
  for(const y of [5.17,30.77]){
    for(const z of [.122,.822,.911,1.014])block(8,y+(y<10?.026:-.026),z,22.74,.049,z<.2?.45:.06,accent)
  }
  block(.573,17.96,2.574,.426,25.57,1.14,accent)
  for(const z of [2.61,2.79,3.28])block(.35,17.96,z,.035,25.55,.059,gold)
  label('RIVERSIDE     •     TENPIN',.33,17.7,3.054,front,.298,ivory,9.17,{font:'serif',emissive:true})
  for(let y=5.81;y<30.67;y+=.825){
    block(-7.321,y,3.61,15.34,.039,.096,steel)
    block(10.21,y,2.94,19.51,.026,.036,steel)
  }
  for(const u of [-12,-7.2,-2.61,2.93,8.11,14,18.41]){
    const h=u>0?2.826:3.26
    for(let i=0;i<pairs;i++){
      const y=center(i)
      for(const k of [-1,1])rod([u+.759*k,y,h+.068],[u+.759*k,y,h+.439],.012,steel)
      block(u,y,h,2.023,.35,.092,steel)
      for(const d of [-.092,.092])block(u,y+d,h-.027,1.927,.068,.025,[2.12,2.042,1.71])
    }
  }
  // Pin masks, paired gutters, chevrons, foul lines and arrow inlays.
  for(let i=0;i<pairs;i++){
    const cy=center(i)
    returnRack(g,cy,i,accent,api.rand)
    for(let k=0;k<2;k++){
      const y=cy+(k-.5)*1.65,n=2*i+k
      tenpins(g,y,n===5)
      block(19.664,y,0,.172,1.65,2.91,black)
      block(18.446,y,1.064,1.37,1.646,1.784,accent)
      block(17.74,y,1.11,.064,1.638,1.566,second)
      block(17.701,y,1.228,.022,1.641,.194,gold)
      block(17.701,y,2.324,.022,1.641,.073,ivory)
      label(String(start+n),17.681,y,1.865,front,.54,ivory,.981,{emissive:true})
      block(18.08,y,1.021,.39,1.319,.043,[1.26,1.238,1.044])
      for(const s of [-1,1]){
        block(9.773,y+s*.684,.001,19.52,.279,.009,navy)
        block(9.729,y+s*.799,.01,19.43,.052,.061,steel)
        block(9.713,y+s*.557,.01,19.41,.016,.018,steel)
      }
      block(0,y,.001,.083,1.636,.006,navy)
      for(let j=-3;j<=3;j++){
        const x=4.47-.219*Math.abs(j),v=y+j*.135
        rod([x-.073,v,.006],[x+.063,v,.006],.011,navy,20,5)
        for(const s of [-1,1])rod([x+.068,v,.006],[x+.021,v+.028*s,.006],.009,navy,20,5)
        block(-1.19,v,.001,.023,.023,.003,navy)
      }
    }
    // Moulded shell seats with an upholstered lip on one common beam.
    const u=-8.68
    block(u,cy,.26,.136,2.631,.121,steel)
    for(const s of [-1,1])block(u,cy+s*.891,.002,.68,.131,.26,navy)
    for(let j=-2;j<=2;j++){
      if(room.profile.disorder>.63&&api.rand()<.16)continue
      const v=cy+j*.54,col=j%2?accent:second
      block(u,v,.373,.56,.511,.11,col,20,.049)
      block(u-.23,v,.436,.116,.511,.424,col,20,.052)
      block(u+.06,v,.479,.341,.418,.018,navy,30)
    }
    block(-10.607,cy,.001,.418,.528,.741,steel)
    block(-10.607,cy,.742,.964,1.821,.064,ivory,20,.026)
    if(room.profile.clutter>.19){
      g.lathe(-10.51,cy+.363,.808,[[.036,0],[.051,.15],[0,.151]],rust,20)
      rod([-10.51,cy+.363,.951],[-10.483,cy+.372,1.054],.004,ivory)
    }
  }
  block(-13.027,16.627,0,1.018,14.24,1.005,accent,29)
  block(-13.027,16.627,1.01,1.13,14.34,.079,ivory)
  for(let i=0;i<7;i++)block(-14.679,16.632,.32+i*.272,.611,13.581,.04,steel)
  for(let j=0;j<26;j++)for(let i=0;i<6;i++)if(api.rand()<.37+.6*room.profile.density){
    const y=10.382+j*.489
    for(const d of [-.096,.096]){
      block(-14.531,y+d,.361+i*.272,.301,.138,.115,i%2?rust:navy,20,.05)
      block(-14.531,y+d,.361+i*.272,.319,.143,.024,ivory)
    }
  }
  label('SHOE   HIRE',-14.976,16.52,2.744,[1,0,0],.428,ivory,5.25,{emissive:true})
  block(-6.14,30.68,2.17,1.412,.157,.338,[.022,.328,.169])
  label('EXIT',-6.14,30.59,2.341,[0,-1,0],.197,ivory,1.14,{emissive:true})
}

export const bowlingVS=`
  ${bowlingMotionVS}
  if(kind>=923&&kind<=925){
    local.y=point.y;
    P.x+=background.x;
    if(background.w<-.75)P.z-=1.2;
  }
  if(kind>=900&&kind<=909||kind==590){
    bool rotatedGuard=kind==590;
    if(rotatedGuard)kind=903;
    local.y=point.y;
    if(kind==901||kind==902||kind==903){
      float a=gameBall.y;
      // Guard first. Lower the setting table, retrieve the standing
      // pins, sweep underneath them, set the rack back down and park.
      float lift=smoothstep(1.37,2.14,a)-smoothstep(3.43,4.23,a);
      float lower=smoothstep(.57,1.34,a)-smoothstep(4.26,4.89,a);
      if(kind==901)P.z+=.69*lift;
      if(kind==902)P.z+=.69*lift-.322*lower;
      if(kind==903){
        P.z-=.71*(smoothstep(.06,.61,a)-smoothstep(4.93,5.51,a));
        P.xy+=(rotatedGuard?uv:vec2(gameBall.w,0.))*1.54*(smoothstep(2.14,2.72,a)-smoothstep(2.74,3.38,a));
      }
    }
    if(kind==905){
      float a=max(0.,gameBall.x-.73),t=min(1.,a/1.26);
      float d=max(0.,a-1.26);
      float roll=.794*t*(1.22-.22*t)-.038*abs(sin(12.*d))*exp(-5.*d);
      float pair=floor(uv.x*.5);
      uv.x-=pair*2.;
      vec2 axis=pair<.5?vec2(gameBall.w,0.):pair<1.5?vec2(0.,1.):pair<2.5?vec2(-gameBall.w,0.):vec2(0.,-1.);
      P.xy-=axis*roll;
      uv.y+=roll/.6786;
    }
  }`

export const bowlingFS=`
  ${bowlingMotionFS}
  if(kind==923||kind==924||kind==925){
    c=vec3(.69+.19*n.z+.17*finish.g+.12*n.y);
    if(kind==924){
      c*=.39+.17*sin(uv.x*72.);
      spec+=vec3(4.2,.792,.027)*background.z;
    }else if(kind==925){
      // Displacement along the board sets roller phase, including coast.
      c*=.86+.132*cos(24.*atan(n.z,n.x)+background.x*374.);
    }else{
      highlight(reflect(-v,n),.094,.18);
    }
  }else if(kind==900||kind==901){
    float h=local.z;
    float stripe=min(abs(h-.245),abs(h-.273));
    c=mix(vec3(.94,.918,.81),vec3(.69,.018,.012),1.-smoothstep(.005,.011+fwidth(h),stripe));
    highlight(reflect(-v,n),.09,.241);
  }else if(kind==904||kind==905){
    vec3 vein=tex(wear,uv*vec2(1.7,1.1));
    c=vec3(.69+.63*vein.r+.41*pow(vein.b,3.));
    highlight(reflect(-v,n),.048,.73);
  }else if(kind==906||kind==907){
    float a=kind==906?gameBall.z:-1.;
    float grid=(.5-uv.x)*1.263/.119*gameBall.w+5.;
    vec2 cell=vec2(fract(grid)-.5,(uv.y-.36)*3.3);
    float crossMark=min(abs(cell.x+cell.y),abs(cell.x-cell.y));
    float digit=1.-smoothstep(.018,.056,crossMark);
    digit*=1.-smoothstep(.21,.246,max(abs(cell.x),abs(cell.y)));
    digit*=step(0.,grid)*step(grid,10.)*step(floor(grid),floor((a-.34)*3.44));
    c=vec3(.69+.11*sin(uv.y*471.))+digit*vec3(3.2,6.1,3.5);
    c*=1.-.42*exp(-abs(fract(seconds*.412)-uv.y)*21.);
    highlight(reflect(-v,n),.142,.12);
  }else if(kind==908){
    vec2 weave=local.xy*vec2(2.42,3.2);
    float loop=length(fract(weave)-.5);
    c=mix(vec3(.37,.72,.69),vec3(1.29,.49,.136),1.-smoothstep(.016,.039,abs(loop-.316)));
    if(uv.x<-.5){
      vec2 tile=fract(local.xy*1.217)-.5;
      float arc=abs(length(abs(tile)-.5)-.5);
      float diamond=abs(abs(tile.x)+abs(tile.y)-.46);
      float mark=uv.x> -1.5?arc:uv.x> -2.5?diamond:abs(arc-.084);
      vec3 dye=uv.x> -1.5?vec3(.836,.376,.192):uv.x> -2.5?vec3(.411,.988,.916):vec3(.927,.621,.175);
      float stamp=1.-smoothstep(.023,.051+fwidth(mark),mark);
      c=mix(vec3(.491,.594,.842),dye,stamp);
    }
    c*=.81+.59*tex(carpet,local.xy*1.42).b;
  }else if(kind==909||kind==592){
    vec2 p=kind==592&&abs(uv.y)>.5?local.yx:local.xy;
    float row=floor(p.y/.034);
    vec2 timber=vec2(p.x*.631+hash(vec2(row,21.)),p.y/.034);
    float cut=hash(floor(timber));
    float joint=1.-smoothstep(.0,.052,min(fract(timber.y),1.-fract(timber.y)));
    float grain=tex(wear,p*vec2(.132,3.31)).g;
    // Keep maple in the highlights when the operator meters the black
    // opening above the pin deck. Leave the lamps in the varnish.
    irradiance/=1.+1.06*irradiance;
    c=vec3(.612+.311*cut+.338*grain-.2*joint/(1.+8.*fwidth(timber.y)));
    highlight(reflect(-v,n),.058+.087*grain,.257);
    ${bowlingShade}
    if(kind==909&&background.w>=-.5){
      vec2 q=p-background.xy;
      float along=q.x*gameBall.w;
      float oil=smoothstep(.22,.38,along)*(1.-smoothstep(.461,.531,abs(q.y)));
      float dark=length(max(abs(q)-vec2(.33,.483),0.));
      float contact=exp(-92.*dark*dark);
      c*=1.-.84*contact-.168*oil;
      lobeGain*=1.+oil*.81-contact;
      lobe.w-=oil*.039;
      // Amber running lamps in the newly buffed strip.
      vec2 image=q+.27*v.xy/max(.07,v.z);
      float bulb=length(vec2((image.x+.36*gameBall.w)*.48,abs(image.y)-.411));
      spec+=vec3(.91,.219,.022)*exp(-11.*bulb)*background.z;
    }
  }`
