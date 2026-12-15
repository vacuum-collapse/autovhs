// The greeting in the vestibule and the function booked in the assembly
// rooms are independent of the building's footprint. All dimensions here
// use the same local, right-handed survey as the covered places.
const brass=[.498,.276,.067],bone=[.792,.739,.607],gold=[.968,.781,.416]
const oak=[.159,.062,.025],dark=[.038,.017,.011],felt=[.022,.025,.023]
const black=[.009,.008,.007],opal=[3.823,2.809,1.671]
const both=[-1,1]

function reception(c,at){
  const {x,y,kind,dir}=c.approach
  const t=at(x,y,0,0,0,[0,-.644,1.483]),chalk=[.054,.116,.099]
  const serif={font:'serif',tracking:.169}
  // The same cased picture lamp illuminates either the menu or the rack.
  for(const s of both)t.rod([[s*.329,0,2.147],[s*.329,-.318,2.23],
    [s*.329,-.353,2.194]],.013,283,brass,5)
  t.box(0,-.353,2.197,1.027,.116,.06,283,brass)
  t.box(0,-.353,2.161,.982,.097,.022,287,opal)
  if(kind==='menu'){
    t.box(0,-.136,1.356,1.636,.164,1.397,210,dark,.473)
    t.board(0,-.221,1.356,1.609,1.367,283,brass,.411)
    t.board(0,-.224,1.356,1.551,1.308,20,chalk,.269)
    t.label('BREAKFAST',0,-.229,1.831,.114,gold,1.318,serif)
    t.label(c.hours,0,-.229,1.687,.064,bone,.953,{tracking:.176})
    for(const z of [1.579,1.062])t.board(0,-.23,z,1.327,.009,283,brass)
    for(const [j,line] of ['GRAPEFRUIT','KIPPERS ON TOAST','TEA   /   COFFEE'].entries()){
      t.label(line,0,-.229,1.465-.147*j,.061,bone,1.205,serif)
    }
    t.label('GUESTS',-dir*.196,-.229,.874,.081,gold,.876,serif)
    t.rod([[dir*.267,-.237,.881],[dir*.633,-.237,.881]],.012,283,gold,5)
    t.rod([[dir*.524,-.237,.97],[dir*.633,-.237,.881],[dir*.524,-.237,.792]],.016,283,gold,5)
    t.box(0,-.21,.651,1.679,.328,.055,210,oak)
    // A fan of paper breakfast vouchers left in the brass clip.
    for(let j=0;j<3;j++){
      const a=at(x+dir*(.36+j*.071),y-.296,.157*j*dir)
      a.flat(0,0,.68+j*.002,.148,.119,20,bone)
      a.flat(0,-.029,.681+j*.002,.115,.008,20,chalk)
    }
    t.box(dir*.458,-.309,.699,.026,.097,.026,283,brass)
  }else{
    t.box(0,-.129,1.048,1.679,.124,2.093,210,dark,.613)
    for(const s of both)t.box(.804*s,-.422,1.011,.078,.678,2.022,210,oak,.577)
    t.box(0,-.424,.131,1.675,.713,.24,210,oak)
    t.box(0,-.423,2.024,1.706,.721,.138,210,oak)
    t.board(0,-.789,2.024,1.581,.119,283,brass)
    t.label('COATS',0,-.794,2.021,.067,felt,.714,serif)
    t.rod([[-.803,-.47,1.815],[.803,-.47,1.815]],.017,283,brass)
    // Only the numbered hangers remain. Their hooks all sit on the rail.
    for(const [i,u] of [-.61,-.427,-.24,.083,.466,.568].entries()){
      const a=at(x+u,y-.47,.816+.487*Math.sin(i+3),1.815)
      a.rod([[-.036,0,-.042],[-.045,0,.011],[-.019,0,.038],[.021,0,.039],
        [.059,0,.009],[0,0,-.082],[0,0,-.131]],.006,283,brass,4)
      a.rod([[0,0,-.119],[.199,0,-.191],[.217,0,-.231],[-.217,0,-.231],
        [-.199,0,-.191],[0,0,-.119]],.013,210,[.377,.168,.049],5)
      a.board(0,-.012,-.149,.058,.068,20,bone)
      a.label(String(i+31),0,-.015,-.15,.027,dark,.044)
    }
    t.shadow(0,-.485,0,1.902,1.039)
  }
}

function winterGarden(c,at){
  for(const {x,y} of c.piers){
    const t=at(x,y,0,0,0,[-Math.sign(x)*.379,.134,1.68])
    t.shadow(0,0,0,1.261,1.247)
    t.spin(0,0,0,[[.272,0],[.272,.247],[.214,.312],[.184,.423],[.143,2.75],
      [.216,2.822],[.271,2.931],[.271,3.051]],210,oak,8)
    t.spin(0,0,0,[[.114,3.051],[.108,6.352]],298,bone,8)
    for(const [h,r] of [[.421,.196],[2.748,.16],[3.047,.278]]){
      t.spin(0,0,h,[[r,-.017],[r,.024]],283,brass,8)
    }
    if(x>0&&(y<11||y>25)){
      t.box(-x,0,3.183,x*2+.558,.351,.265,298,bone,.931)
      t.board(-x,-.179,3.129,x*2+.55,.038,283,brass,.816)
    }
  }
  for(const {x,y,Y} of c.wings||[]){
    const w=Y-y,t=at(x,(y+Y)/2,-Math.sign(x)*Math.PI*.5,0,0,[0,-.226,1.614])
    t.box(0,0,.52,w,.143,1.04,210,oak,.584,true)
    t.box(0,0,1.046,w,.197,.074,210,dark)
    t.board(0,0,1.704,w,1.302,285,bone,.79)
    for(const h of [1.846,1.899])t.board(0,-.003,h,w,.026,298,bone)
    t.box(0,0,2.358,w,.133,.123,210,dark)
    const n=Math.ceil(w/1.211)
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*w
      t.box(u,0,1.711,.044,.063,1.336,283,brass)
      if(i===n)continue
      t.board(u+w/n*.5,-.076,.56,w/n-.097,.763,210,dark,.674)
      t.board(u+w/n*.5,-.08,.56,w/n-.163,.694,210,oak,.683)
    }
  }
}

function upright(t,rgb){
  t.shadow(0,0,0,2.432,1.337)
  t.box(0,.081,.651,1.681,.503,1.298,210,dark,.456)
  t.box(0,.062,1.314,1.763,.566,.045,210,dark)
  t.box(0,-.252,.687,1.702,.311,.097,210,black)
  t.box(0,-.166,.835,1.67,.113,.063,210,oak)
  t.board(0,-.175,.405,1.406,.412,210,oak,.571)
  t.board(0,-.18,.405,1.377,.388,210,dark,.571)
  t.board(0,-.175,1.237,1.596,.013,283,brass)
  for(const s of both){
    t.box(s*.791,-.253,.752,.112,.307,.124,210,dark)
    t.box(s*.791,-.297,.349,.089,.092,.68,210,dark)
    t.box(s*.791,-.168,.067,.124,.451,.114,210,dark)
    t.box(s*.791,-.306,.128,.113,.101,.027,283,brass)
  }
  // Seven octaves. Each raised accidental sits in the gap after a
  // natural, except at E and B. The front lips overhang the key bed.
  for(let i=0;i<49;i++){
    const u=(i-24)*.0298
    t.flat(u,-.298,.746,.0281,.226,20,bone)
    t.board(u,-.411,.732,.0281,.029,20,bone)
    if(i%7!==2&&i%7!==6)t.box(u+.0149,-.249,.761,.018,.118,.036,20,black)
  }
  for(const i of [-1,0,1])t.box(i*.083,-.228,.113,.049,.217,.022,283,brass)
  // Two pages of music still propped on the ledge.
  for(const s of both){
    t.board(s*.108,-.209,1.028,.208,.321,20,bone)
    for(let h=0;h<3;h++){
      const z=1.116-h*.092
      for(let j=0;j<5;j++)t.board(s*.108,-.212,z+j*.005,.179,.002,20,dark)
      for(let j=0;j<7;j++){
        const u=s*.108-.079+.024*j
        const base=z+(2+Math.floor(2.859*Math.sin(j+h*s)))*.006
        t.board(u,-.214,base,.01,.007,20,felt)
        t.board(u+.005,-.214,base+.009,.003,.021,20,felt)
      }
    }
  }
  t.shadow(0,-.824,0,1.141,.732)
  t.box(0,-.824,.434,.79,.407,.084,210,dark)
  t.box(0,-.824,.487,.784,.396,.061,212,rgb)
  for(const s of both)for(const d of both)t.box(s*.344,-.824+d*.159,.209,.053,.051,.418,210,dark)
}

function rostrum(t,c){
  t.shadow(0,0,0,1.457,1.275)
  t.box(0,0,.067,.867,.697,.123,210,dark)
  t.box(0,0,.577,.61,.41,.989,210,oak,.431)
  t.board(0,-.208,.629,.536,.798,210,dark)
  t.board(0,-.214,.669,.489,.664,212,c.accent)
  t.label('TABLE',0,-.217,.819,.066,bone,.394,{tracking:.16})
  t.label(c.roomNumber,0,-.217,.652,.118,gold,.413,{font:'serif'})
  t.box(0,0,1.074,.96,.671,.091,210,dark)
  t.box(0,0,1.056,.965,.68,.017,283,brass)
  t.box(0,.313,1.151,.79,.042,.083,210,oak)
  t.flat(-.023,.018,1.124,.273,.388,20,bone)
  for(let j=0;j<8;j++)t.flat(-.044,.144-j*.023,1.126,j===7?.138:.214,.006,20,felt)
  t.spin(.328,-.189,1.119,[[.059,0],[.059,.028],[.018,.043]],283,brass)
  t.rod([[.328,-.189,1.139],[.318,-.188,1.339],[.217,-.123,1.435],
    [.16,.017,1.412],[.153,.086,1.38]],.012,283,brass)
  t.rod([[.162,.007,1.415,.019],[.153,.088,1.373,.028],
    [.148,.14,1.35,.037],[.146,.149,1.346,.017]],.025,20,felt)
  t.rod([[.284,-.263,1.042],[.386,-.186,.528],[.376,-.341,.091],
    [.304,-.494,.008],[.142,-.549,.008],[.054,-.394,.008],[0,-.241,.009]],.008,20,black,4)
}

function frames(c,at){
  for(const y of c.frames){
    const t=at(0,y)
    for(const s of both){
      const x=1.874*s
      t.spin(x,0,0,[[.164,0],[.164,.176],[.116,.214],[.113,2.372],[.159,2.446],[.159,2.595]],210,oak,8)
      for(const h of [.176,2.477])t.spin(x,0,h,[[.167,-.019],[.167,.029]],283,brass,8)
      t.shadow(x,0,0,.776,.715)
    }
    const arch=[]
    for(let i=0;i<=14;i++){
      const a=i/14*Math.PI
      arch.push([1.874*Math.cos(a),0,2.589+.847*Math.sin(a)])
    }
    t.rod(arch,.133,210,dark,7)
    t.rod(arch.map(([x,_,z])=>[x,-.126,z]),.021,283,brass,5)
  }
}

function extraFloor(c,at){
  const {tier:s,kind}=c.anomaly
  if(kind==='loft'){
    // A second hotel corridor appears underneath the elevated last row.
    // The top of each door grazes the hem of a tablecloth.
    const tiers=c.tiers[s],h=tiers[2].z-.61
    for(let i=0;i<6;i++){
      const t=at(s*(tiers[1].edge-.026),37.08+i*3.958,-s*Math.PI*.5,.474)
      t.board(0,0,h*.5,.991,h,210,dark)
      t.board(0,-.006,h*.49,.875,h-.099,210,oak)
      t.board(0,-.012,h*.731,.328,.166,283,brass)
      t.label(c.roomNumber,0,-.017,h*.73,.084,felt,.253,{font:'serif'})
      t.box(.314,-.039,h*.479,.159,.079,.047,283,brass)
      t.board(0,-.019,.022,.87,.035,287,opal)
    }
    return
  }
  // A stair whose upper flight continues through the plaster ceiling.
  const t=at(0,56.752),run=.259,rise=.231,start=2.806
  for(let i=0;i<34;i++){
    const x=s*(start+run*i),z=(i+1)*rise
    t.flat(x+s*run*.5,0,z,run,1.537,298,bone)
    t.pane([x,-.769,z-rise],[0,1.538,0],[0,0,rise],[-s,0,0],210,oak)
    for(const d of both)t.board(x+s*run*.5,d*.769,z-rise*.5,run,rise,210,dark,0,d>0)
    t.flat(x+s*.014,0,z+.003,.029,1.551,283,brass)
    if(!(i%3))for(const d of both)t.rod([[x,d*.704,z],[x,d*.704,z+.877]],.022,283,brass,5)
  }
  for(const d of both)for(const h of [0,1.108]){
    t.rod([[s*start,d*.704,h],[s*(start+34*run),d*.704,h+34*rise]],h?.046:.099,210,dark)
  }
}

function programme(c,at,api){
  const {x,y,z}=c.programme
  const t=at(x,y,0,z)
  api.articulate(()=>{
    // Subdivide across the curl so that the type follows the same arc
    // as the paper. There is a short rule under the heading.
    t.flat(0,0,0,.233,.329,20,[.961,.899,.777],.046)
    t.flat(0,.117,.002,.141,.016,20,c.accent,.052)
    t.flat(0,.089,.002,.191,.003,20,felt,.052)
    for(let i=0;i<9;i++){
      const w=i%4===2?.131:.182
      t.flat(-.09+w*.5,.066-i*.022,.002,w,.005,20,felt,.052)
    }
  },(v,i)=>{
    v[i+6]=983
    v[i+7]=v[i]-c.sign*x
    v[i+8]=v[i+1]-y
  })
}

export function functionFittings(c,at,api,diningChair){
  reception(c,at)
  winterGarden(c,at)
  const {stage,y}=c.functionRoom
  if(stage==='piano')upright(at(0,y,0,0,0,[0,-.541,.968]),c.accent)
  if(stage==='rostrum')rostrum(at(0,y,0,0,0,[0,-.428,1.264]),c)
  if(c.programme)programme(c,at,api)
  if(c.frames)frames(c,at)
  if(c.anomaly)extraFloor(c,at)
  if(c.chair){
    const {x,y,side}=c.chair
    // Keep the seat, brass pins and its contact shadows together. The
    // negative channel stores the original horizontal shadow coordinate.
    api.articulate(()=>diningChair(at(x,y,side*Math.PI*.5),c.accent,true),(v,i)=>{
      const m=v[i+6]
      v[i+7]=m===15?-v[i+7]-1:m
      v[i+6]=987
    })
  }
}

// These are independent of the delayed-service encounter clock.
export const serviceMotion=`
  if(kind==983){
    // Lift over the cabinet before drifting forward. Each printed line
    // bends with the sheet. It settles flat, just clear of the floor.
    bool piano=point.z>1.3;
    float age=max(0.,background.w);
    float lift=smoothstep(.042,.501,age);
    float drift=smoothstep(.144,1.768,age);
    float fall=smoothstep(.734,2.025,age);
    float air=lift*(1.-smoothstep(1.424,2.005,age));
    float spin=background.z*(1.96*drift+.364*air*sin(5.641*age));
    float tilt=.955*air*sin(8.112*age-.63);
    float curl=1.971*air*sin(7.59*age);
    mat2 turn=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
    mat2 flap=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
    vec3 q=vec3(uv,curl*(uv.y*uv.y-.008));
    N=normalize(vec3(0.,-2.*curl*uv.y,1.));
    q.yz=flap*q.yz;N.yz=flap*N.yz;
    q.xy=turn*q.xy;N.xy=turn*N.xy;
    P+=q-vec3(uv,0.);
    P.x+=background.z*((piano?.675:1.169)*drift+.068*air*sin(6.16*age));
    P.y-=1.278*drift+.106*air*sin(4.151*age);
    P.z+=.407*lift+.097*air*sin(7.16*age+.241)-(piano?1.74:1.53)*fall;
    L*=1.+.221*air*abs(N.z)-.223*fall;
    kind=20;local=point;
  }
  if(kind==986){
    // The ceiling anchor is fixed, only the lower cable end travels.
    float t=clamp(background.w/2.016,0.,1.);
    float stop=max(0.,background.w-2.016);
    float q=1.-pow(1.-t,1.42)+.026*sin(14.*stop)*exp(-3.71*stop);
    float drop=uv.y<0.?1.-q:q;
    P.z-=.953*drop*abs(uv.y);
    P.xy+=vec2(.042*sin(6.7*t+3.1*stop),.061*sin(7.98*t+3.7*stop))*t*exp(-1.6*stop)*abs(uv.y);
    kind=int(uv.x+.5);local=point;
  }
  if(kind==987){
    float t=clamp((background.w-.015)/.586,0.,1.);
    float stop=max(0.,background.w-.601);
    float q=1.-pow(1.-t,1.52)+.027*sin(17.2*stop)*exp(-6.2*stop);
    P.x-=.562*sign(point.x)*q;
    P.y+=.023*sin(3.14159*t);
    if(uv.x<0.){kind=15;uv.x=-uv.x-1.;}
    else {P.z+=.013*sin(t*3.14159);kind=int(uv.x+.5);uv.x=0.;}
    local=point;
  }
`
