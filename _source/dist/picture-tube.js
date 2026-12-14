// Three late analogue cabinet proportions. All dimensions in metres.
// Use at the centre of a supporting shelf with the local depth axis
// facing the viewer. The glass and moulded mask share a curved profile.
const ink=[.009,.011,.013],carbon=[.037,.041,.046],dark=[.054,.058,.067]
const slate=[.097,.105,.116],pewter=[.156,.159,.165],older=[.164,.127,.096]
const metal=[.334,.35,.364],ivory=[.786,.77,.71],brass=[.628,.448,.212]
const regular={font:'regular',tracking:.051}
const unit=a=>a.map(x=>x/Math.hypot(...a))

const cabinets=[
  // Lower grille, cylindrical glass and a wide skirt.
  {w:.666,h:.605,b:.496,x:0,z:.349,screen:.552,bulge:.028,sag:.0055,base:.021,case:pewter},
  // Stereo pair either side, mitred reveal and a lower input door.
  {w:.794,h:.656,b:.544,x:0,z:.367,screen:.633,bulge:.026,sag:.014,base:.022,case:slate},
  // Veneered cabinet with the speaker below a tall control stack.
  {w:.686,h:.512,b:.488,x:-.048,z:.269,screen:.507,bulge:.029,sag:.018,base:.027,case:older}
]
export function tubeStyle(home){return home.casework<.3?0:home.casework<.59?1:2}
export function geometry(style){
  const c=cabinets[style]
  return {...c,crown:c.b/2-.021,width:c.screen,height:c.screen*.75}
}

export function televisionPane(home,seat,split){
  const a=geometry(tubeStyle(home))
  return {point:[seat+a.x,split-.514-a.crown,.688+a.z],normal:[0,-1,0],
    width:a.width,height:a.height,coating:'crt'}
}

// Generate matched loops of rounded corners and curved edges. Straight
// edges need intermediate stations because the moulding follows the lens.
function mask(o,c,style,face){
  const {x,z,width,height,case:plastic}=c
  const layers=[
    [.051,.011,.023,plastic,.83],[.045,.027,.019,plastic,1.3],
    [.041,.03,.017,plastic,1.23],[.025,.031,.015,plastic,1.12],
    [.023,.028,.014,ink,.84],[.021,.031,.013,plastic,1.2],
    [.013,.028,.012,style===2?brass:dark,1.14],
    [.011,.026,.012,carbon,.96],[.0036,.003,.012,ink,.69],
    [.001,.0012,.012,carbon,.78],[-.001,-.002,.012,ink,.49]
  ]
  function contour(q){
    const [add,front,round]=q,h=.5*height+add,w=.5*width+add
    const points=[]
    for(let i=0;i<4;i++){
      const sx=i===0||i===3?1:-1,sy=i<2?1:-1
      const u=sx*(w-round),v=sy*(h-round)
      for(let j=0;j<=4;j++){
        const a=i*Math.PI/2+j*Math.PI/8
        points.push([u+Math.cos(a)*round,v+Math.sin(a)*round,Math.cos(a),Math.sin(a)])
      }
      for(let j=1;j<10;j++){
        if(i%2===0)points.push([u*(1-j/5),sy*h,0,sy])
        else points.push([sx*w,v*(1-j/5),sx,0])
      }
    }
    return points
  }
  let prev
  for(let i=0;i<layers.length;i++){
    const [add,front,round,tone,gain]=layers[i],pts=contour(layers[i])
    if(i){
      const inset=layers[i-1][0]-add,rise=front-layers[i-1][1]
      for(let j=0;j<=pts.length;j++)for(const ring of [0,1]){
        const [u,v,a,b]=(ring?pts:prev)[j%pts.length]
        const [D,nx,ny]=face(u,v)
        const n=unit([a*rise+nx*inset,inset,b*rise+ny*inset])
        const k=o.put([x+u,D+(ring?front:layers[i-1][1]),z+v],n,tone,260,
          .5+u/(width+.104),.5+v/(height+.104),gain*(.97+n[2]*.147))
        if(j&&ring)o.quad(k-3,k-2,k-1,k)
      }
    }
    prev=pts
  }
}

function silk(o,x,d,z,body,width,count,horizontal=false){
  if(horizontal){
    o.panel(x,d,z,width,.061,ink,260)
    for(let i=0;i<count;i++){
      const l=.061/count
      o.box(x,d+.001,z+l*i+.0005,width,.003,l*.532,body,260)
      o.panel(x,d+.00268,z+l*i+.00065,width,.00054,pewter,396,.7)
    }
  }else{
    o.panel(x,d,z,width,.41,ink,260)
    o.panel(x,d+.0008,z+.002,width-.003,.406,body,261)
    for(let i=1;i<count;i++)o.panel(x,d+.001,z+.409*i/count,width,.0011,ink,260)
  }
}
function keyStrip(o,x,d,z,tone,width,caption){
  o.panel(x,d,z-.0013,width+.003,.0136,ink,260)
  o.box(x,d+.0015,z,width,.004,.0105,tone,260)
  o.panel(x,d+.0037,z+.009,width-.001,.001,metal,396)
  if(caption)o.text(caption,x,d+.0005,z+.017,.0031,ivory,width+.002,regular)
}

export function pictureTube(o,style=0,channel='off'){
  const c=geometry(style)
  const {w,h,b,width,height,x,z,crown,base,bulge,sag,case:plastic}=c
  const left=style===2,stereo=style===1
  const screenD=crown-bulge-sag
  const face=(u,v)=>{
    const ax=u/(width*.5),ay=v/(height*.5)
    return [crown-bulge*ax*ax-sag*ay*ay,4*bulge*ax/width,4*sag*ay/height]
  }
  // The deep rear shell narrows behind the tube. A shallow mould line
  // separates this casting from the face. The four feet bear on the top.
  o.contact(0,.011,0,w-.048,b-.096,.057,.809)
  o.contact(-.026,.028,0,w-.016,b-.082,.093,.267)
  for(const s of [-1,1])for(const k of [-1,1])o.box(s*w*.345,k*b*.299,0,.074,.071,.008,ink,260)
  o.box(0,.011,.008,w-.072,b-.117,base-.007,carbon,260,.005)
  if(left){
    o.box(0,-.071,base,w-.009,b-.142,h-base-.006,older,263,.009)
    o.box(0,.118,base,w,.105,h-base,dark,260,.01)
    o.panel(0,.172,h-.011,w-.013,.006,older,263)
    o.panel(0,.172,base+.008,w-.013,.006,brass,396)
  }else{
    o.box(0,-b*.246,base+.074,w-.128,b*.508,h-base-.183,dark,260,.035)
    o.box(0,-.015,base+.024,w-.04,.229,h-base-.064,carbon,260,.024)
    o.box(0,.085,base+.005,w-.009,.126,h-base-.012,ink,260,.018)
    o.box(0,.105,base,w,.124,h-base,plastic,260,.017)
  }
  // Grilles are open underneath the grille ribs. The two rows of
  // raised side louvres sit just behind the clipped back-plate join.
  const sides=left?w*.5-.0045:w*.5-.02
  for(const s of [-1,1]){
    for(const z1 of [base+.056,h-.158]){
      o.plane([s*(sides+.0006),-.079,z1],[0,.101,0],[0,0,.079],[s,0,0],dark,395)
    }
    o.plane([s*(w*.5+.0004),.075,base+.048],[0,.035,0],[0,0,h-base-.104],[s,0,0],plastic,260)
  }
  o.shelf(0,-.042,h-(left?.0056:.0394),w*.674,.122,left?older:carbon,395)
  const rear=-.5*b-.0003
  o.plane([-.063,rear,base+.119],[.126,0,0],[0,0,.084],[0,-1,0],carbon,260)
  for(const side of [-1,1])
    o.plane([w*.278*side-.043,rear,base+.178],[.086,0,0],[0,0,.119],[0,-1,0],slate,395)
  // Outer quadrant overlap behind the bent rim. The top of the case
  // must never occupy the curved lens itself.
  o.panel(x,.174,z-height*.5-.044,width+.086,height+.087,carbon,260)
  const R=28,S=21,code=channel==='snow'?2:channel==='off'?6:0
  for(let j=0;j<=S;j++)for(let i=0;i<=R;i++){
    const a=2*i/R-1,b=2*j/S-1
    const u=a*(width*.5+.002),v=b*(height*.5+.002)
    const [d,nx,ny]=face(u,v)
    const k=o.put([x+u,d,z+v],unit([nx,1,ny]),ivory,116,i/R+code,j/S)
    if(i&&j)o.quad(k-R-2,k-R-1,k-1,k)
  }
  mask(o,c,style,face)
  // A deep bevel returns the frame into the body. Under the aperture
  // the speaker casting and input flap have separate fastening lines.
  const D=screenD+.022
  if(style===0){
    o.box(0,.176,.022,w-.018,.091,.092,plastic,260,.008)
    for(const s of [-1,1])silk(o,s*.224,.2225,.033,slate,.184,13,true)
    o.box(0,.207,.034,.258,.047,.063,plastic,260,.008)
    o.panel(0,.2312,.047,.224,.034,slate,260)
    for(let j=0;j<7;j++)keyStrip(o,-.086+j*.026,.232,.055,j<6?dark:pewter,j===0?.016:.019,
      ['TV / AV','- VOL','VOL +','CH -','CH +','MENU','POWER'][j])
    o.text('RIVERTON',0,.2515,.115,.0113,ivory,.093,{font:'serif',tracking:.034})
    o.panel(.099,.232,.055,.014,.013,ink,398)
    if(channel!=='off')o.disc(.099,.2328,.062,.0017,[.97,.037,.018],21,8)
    o.text('Tricolour',-.217,D+.008,h-.023,.0058,ivory,.062,regular)
  }else if(stereo){
    o.box(0,.189,.022,w-.024,.083,.086,dark,260,.007)
    for(const s of [-1,1]){
      const x=s*(w/2-.023)
      o.box(x,.188,.107,.041,.067,.527,slate,260,.006)
      silk(o,x,.222,.171,slate,.036,7)
    }
    o.panel(0,.231,.036,w*.71,.047,ink,260)
    o.panel(.103,.232,.042,.293,.038,carbon,260)
    for(let i=0;i<6;i++)keyStrip(o,-.211+i*.024,.232,.052,pewter,.017,['TV','SET','VOL','+','CH','+'][i])
    o.text('FENWAY',0,.253,.099,.0113,ivory,.074,{tracking:.031})
    o.text('MTS STEREO',.183,.233,.061,.0058,ivory,.062,regular)
    if(channel!=='off')o.disc(.262,.232,.064,.0021,[.93,.038,.019],21,8)
  }else{
    o.box(.279,.185,.049,.097,.06,.432,carbon,260,.004)
    o.panel(.28,.216,.062,.081,.239,ink,260)
    o.panel(.28,.2165,.063,.078,.238,older,261)
    for(let j=0;j<26;j++)o.panel(.28,.217,.063+j*.0091,.079,.0021,older,260)
    o.panel(.28,.216,.311,.083,.158,dark,260)
    o.panel(.28,.217,.432,.072,.026,ink,398)
    for(let j=0;j<4;j++)for(let i=0;i<3;i++)
      keyStrip(o,.257+i*.023,.217,.397-j*.018,pewter,.016)
    o.text('SABLE',.281,.218,.323,.008,brass,.05,{font:'serif'})
    if(channel!=='off')o.disc(.30,.218,.444,.0022,[.87,.041,.012],21,8)
  }
}

// An analogue raster over a curved shadow mask. The glass is in front
// of the phosphor and its room reflection is evaluated after exposure.
export const pictureShader=`
  }else if(kind==116&&(uv.x<3.5||uv.x>5.5)){
    bool cold=uv.x>5.5;
    bool snow=!cold&&uv.x>1.5;
    vec2 k=(uv-vec2(cold?6.5:snow?2.5:.5,.5))*2.;
    float radius=dot(k,k);
    vec2 q=k*(1.+radius*.012);
    vec2 a=abs(q);
    float mask=1.-smoothstep(.939,.994,max(a.x,a.y)+.018*pow(max(0.,2.*min(a.x,a.y)-1.),4.));
    float field=floor(seconds*59.94);
    float roll=1.-smoothstep(.011,.184,abs(fract(.433*q.y-.215*seconds)-.5));
    float lineY=q.y*119.5;
    float resolve=1.-smoothstep(.34,.86,fwidth(lineY));
    float scan=1.-.076*resolve*(.5+.5*cos(lineY*6.2832+3.14159*mod(field,2.)));
    float grain=hash(floor(q*vec2(212.,119.5))+field);
    float soft=smoothstep(.15,.83,max(a.x,a.y));
    float warm=.87+.085*grain+.096*roll;
    vec3 screen=vec3(.018,.064,.824)*warm;
    if(snow){
      float crawl=hash(vec2(floor(lineY),field));
      screen=vec3(.77,.85,.96)*(.027+.593*grain*grain+.116*crawl+.079*roll);
    }else if(!cold){
      // A brief channel ident appears in the upper corner when the
      // motor engages. Small green OSD pixels stay in the CRT raster.
      float show=smoothstep(.162,.24,encounter)*(1.-smoothstep(3.13,3.21,encounter));
      vec2 p=(q-vec2(.615,.674))*vec2(71.,53.);
      vec2 bit=mod(floor(p),vec2(6.,9.));
      bool bound=p.x>=0.&&p.x<11.&&p.y>=0.&&p.y<7.;
      bool end=bit.y<.5||bit.y>5.5;
      bool right=bit.x>3.5&&bit.x<4.5;
      bool left=bit.x<.5;
      bool bar=bit.x>.5&&bit.x<3.5;
      bool onPixel=p.x<6.?(end?bar:right||left):((end||abs(bit.y-3.)<.1)?bit.x<4.:right);
      if(bound&&onPixel)screen=mix(screen,vec3(.046,1.11,.21),show);
      float take=smoothstep(1.284,1.34,encounter)*(1.-smoothstep(1.54,1.67,encounter));
      screen*=1.-.51*take*(.88+.12*grain);
    }
    vec3 front=vec3(.015,.021,.024)*(.76+.31*finish.b);
    c=mix(front,screen*scan*(1.-.21*radius-.06*soft),cold?0.:mask);
    float dust=soil*tex(wear,plane*vec2(3.5,2.1)).g;
    c+=vec3(.003,.004,.004)*dust;
    vec3 ray=reflect(-v,n);
    float fresnel=pow(1.-facing,4.);
    highlight(ray,.047+.044*dust,.106+.238*fresnel);
    spec+=vec3(.014,.019,.018)*smoothstep(.04,.71,ray.z)+.018*fresnel;
    irradiance=vec3(1.);
`
