// The survey room. Dimensions in metres, relative to the centre of the model.
// No render targets. One measured drawing is built at 1:1, 1:8, 1:64, 1:512.
// The camera on the first plinth shows the operator's next steps.
const cy=14.40, B=.852, D=.16, H=2.76, X=2.64, Y=-1.45, start=-1.68, stop=1.35
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const mix=(a,b,t)=>a+(b-a)*t
const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
const basis=s=>B*(1-s)*8/7

function stream(key){
  return ()=>{key=key+0x9e3779b9|0;let a=Math.imul(key^(key>>>16),0x7feb352d)
    a=Math.imul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/4294967296}
}

export function surveyPlan({id,seed,entry,sign,profile,wall,node,aim,depth}){
  const key=(profile.seed??(seed^Math.imul(id+1,0x4577867)))^0x21c26de
  const dice=stream(key)
  const {complexity,ornament,density,disorder,clutter,wear,warmth}=profile
  const c=clamp(entry+sign*(2.18+1.34*dice()),-5.22,5.22)
  const halfWidth=4.8+.6*Math.floor(dice()*2+1.44*complexity)
  const halfDepth=5.4+.3*Math.floor(dice()*3+1.91*complexity)
  const gate=1.83+.31*dice(),reach=1.62+.42*complexity
  const U=halfWidth,V=halfDepth
  const front=cy-V,far=cy+V
  const out=-sign*(2.02+.42*dice()),exit=c+out
  const lamp={x:c+sign*X,y:far-.216,z:2.248}
  const miniLamp={x:c+sign*X/8,y:cy+(V-.216)/8,z:B+lamp.z/8}
  const dollyStart={x:c,y:cy+start/8,z:B+1.24/8}
  const dollyEnd={x:c+sign*X/8,y:cy+stop/8,z:dollyStart.z}
  const shell=[],passage=[],occluders=[],practicals=[],fixtures=[],desks=[],cases=[],columns=[]
  const paint=dice(),tint=dice(),rail=ornament>.3+dice()*.21
  const drawing='B'+(10+Math.floor(dice()*88)),revision='ABCDEFG'[Math.floor(dice()*7)]
  const custom={type:'survey',c,cy,sign,out,U,V,gate,reach,shell,passage,practicals,fixtures,
    columns,cases,desks,paint,tint,rail,drawing,revision,occluders,lamp,miniLamp,dollyStart,dollyEnd,
    centerX:lamp.x,centerY:lamp.y,ball:{x:c,y:cy},noAuto:true,stops:[]}
  const slab=(group,x,y,R,F,z=0,Z=H)=>{
    group.push([x-c,y-cy,R-c,F-cy,z,Z])
    wall(x,y,R,F,z,Z)
  }
  const span=(group,l,r,a,w,y,Y,z)=>{
    slab(group,l,y,a-w,Y)
    slab(group,a-w,y,a+w,Y,z)
    slab(group,a+w,y,r,Y)
  }
  const lane=(group,x,w,y,Y)=>{
    slab(group,x-w-D,y,x-w,Y)
    slab(group,x+w,y,x+w+D,Y)
  }
  // An offset vestibule on one side and a quieter, narrower return passage.
  // Leave the actual 2.4 m portals flush with both adjacent rooms.
  const l=Math.min(entry-1.54,c-gate)-.34,r=Math.max(entry+1.54,c+gate)+.34
  span(passage,entry-1.54,entry+1.54,entry,1.2,0,D,2.25)
  lane(passage,entry,1.54,D,2.38)
  slab(passage,l,2.38,entry-1.54,2.54)
  slab(passage,entry+1.54,2.38,r,2.54)
  slab(passage,l-D,2.38,l,5.39)
  slab(passage,r,2.38,r+D,5.39)
  slab(passage,l,5.23,c-gate,5.39)
  slab(passage,c+gate,5.23,r,5.39)
  lane(passage,c,gate,5.39,front-D)
  lane(passage,exit,reach,far+D,depth-D)
  span(passage,exit-reach,exit+reach,exit,1.2,depth-D,depth,2.25)
  custom.floors=[[entry-c-1.54,-cy,entry-c+1.54,2.38-cy],[l-c,2.38-cy,r-c,5.39-cy],
    [-gate,5.39-cy,gate,-V],[out-reach,V,out+reach,depth-cy]]
  // The head of the near opening is the only removable wall of the model.
  span(shell,c-U,c+U,c,gate,front-D,front,2.46)
  span(shell,c-U,c+U,exit,1.068,far,far+D,2.29)
  lane(shell,c,U,front-D,far+D)
  const addColumn=(x,y,w,d)=>{
    columns.push([x,y,w,d])
    slab(shell,c+x-w/2,cy+y-d/2,c+x+w/2,cy+y+d/2)
  }
  const pWidth=.34+.22*dice(),pDepth=.48+.26*dice()
  for(const s of [-1,1]){
    addColumn(s*(U-pWidth/2),-2.70,pWidth,pDepth)
    if(complexity>.21)addColumn(s*(U-pWidth/2),2.70,pWidth,pDepth)
  }
  if(complexity>.47){
    addColumn(-sign*(U-1.05),-2.70,2.1-pWidth,pDepth*.67)
    if(complexity>.84)addColumn(sign*(U-1.05),-2.70,2.1-pWidth,pDepth*.67)
  }
  const block=(x,y,w,d,z,Z,a=0)=>occluders.push([{x:c+x,y:cy+y,a},w,d,z,Z])
  custom.tableW=(U+D)*.25+.088
  custom.tableD=(V+D)*.25+.088
  block(0,0,custom.tableW-.032,custom.tableD-.032,B-.112,B)
  for(const i of [-1,1])for(const j of [-1,1])
    block(i*(custom.tableW/2-.133),j*(custom.tableD/2-.133),.062,.062,0,B-.1)
  // Measured positions and stock widths are decided once. No random calls
  // in the mesh builder, so removing distant hardware cannot change a desk.
  const files=(x,y,a,count,width=.97)=>{
    for(let i=0;i<count;i++){
      const n=(i-(count-1)*.5)*(width+.018)
      const u=x+n*Math.cos(a),v=y-n*Math.sin(a)
      const dice=stream(key^Math.imul(cases.length+1,0xd18c4057))
      const rows=5+Math.floor(4*dice())
      const h=.162+.113*rows
      const amount=dice()
      const stack=[]
      const pages=clutter>0?Math.floor((3+4*dice())*clutter):0
      for(let j=0;j<pages;j++){
        stack.push([.078*(dice()-.5)*disorder,.083*(dice()-.5)*disorder,
          .62*(dice()-.5)*disorder,.007+.047*dice(),dice()])
      }
      cases.push({x:u,y:v,a,rows,width,h,amount,stack})
      block(u,v,width,.634,.036,h,a)
    }
  }
  const desk=(x,y,a)=>{
    const dice=stream(key^Math.imul(desks.length+3,0xf5c54ac3))
    const rolls=Math.floor(2+6*clutter*dice()),papers=[]
    const off=(dice()-.5)*.24*disorder
    const chair=[x+Math.cos(a)*off-.954*Math.sin(a),y-.954*Math.cos(a)-Math.sin(a)*off,a+.72*(dice()-.5)*disorder]
    const lit=dice()>.23
    for(let k=0;k<Math.floor(16*clutter);k++)
      papers.push([.073*(dice()-.5)*disorder,.057*(dice()-.5)*disorder,.53*(dice()-.5)*disorder,dice()])
    desks.push({x,y,a,rolls,papers,chair,lit})
    if(lit)practicals.push([c+x-.431*Math.cos(a)+.115*Math.sin(a),cy+y+.115*Math.cos(a)+.431*Math.sin(a),
      1.314,.066,1.376,.937,.597,.124,.088])
    block(x,y,1.73,.887,.684,.81,a)
    block(...chair.slice(0,2),.49,.46,.39,.49,chair[2])
  }
  if(density>.067)desk(-sign*(U*.575),-.18,sign*(.056+disorder*.147))
  if(density>.49)desk(sign*(U-1.05),-V+1.46,sign*Math.PI*.5)
  if(density>.13)files(sign*(U-.38),-.02,sign*Math.PI*.5,1+Math.floor(density*3))
  if(density>.33)files(-sign*(U-.39),.74,-sign*Math.PI*.5,1+Math.floor(density*2))
  if(density>.61)files(-sign*(U-1.6),-V+.38,Math.PI,2)
  if(density>.236){
    // Paper cylinders rest on the shelf or at the tangent of two lower
    // rolls. The entire group can have moved to one side of its pocket.
    const dice=stream(key^0xc62d980b)
    const cols=clamp(Math.floor((U-Math.abs(out)-1.527)/.238),3,8)
    const rows=3+Math.floor(3.26*density)
    const w=cols*.238+.044,h=rows*.188+.441
    const x=-sign*(U-.131-.5*w),y=V-.527
    const tubes=[]
    for(let k=0;k<rows;k++)for(let i=0;i<cols;i++){
      const count=clamp(Math.floor(2.64*clutter+2.42*dice()-1.431),0,3)
      const r=.031+.012*dice()
      const left=(i-(cols-1)/2)*.238
      const centre=left+(dice()-.5)*2*(.107-(count>1?2:1)*r)*disorder
      for(let j=0;j<3;j++){
        const end=-.493+.134*disorder*(dice()-.45),paper=dice()
        if(j>=count)continue
        const u=centre+(count===1||j===2?0:j===0?-r:r)
        const z=.427+k*.188+r*(j===2?1+Math.sqrt(3):1)
        tubes.push({x:u,y:end,z,r,paper})
      }
    }
    custom.rack={x,y,w,h,cols,rows,tubes}
    block(x,y,w,.892,.053,h)
  }
  const fixture=(x,y,energy,inRoom=false,vent=false)=>{
    const warm=warmth*.16+.81+.08*dice()
    fixtures.push([x-c,y-cy,energy,warm,inRoom,vent])
    if(energy)practicals.push([x,y,H-.044,energy,1.056,1.03,warm,.53,.213])
  }
  fixture(entry,1.23,.81)
  for(let n=0,N=Math.max(2,Math.ceil((r-l)/3.3));n<N;n++)fixture(l+(r-l)*(n+.5)/N,3.8,n?.57:.84)
  fixture(c,(5.38+front)/2,.83)
  for(let n=0;n<3;n++)fixture(exit,far+(depth-far)*(n+.51)/3,n===1?.49:.84)
  for(const x of [-3.6,0,3.6])for(const y of [-3.6,0,3.6]){
    const e=x===0&&y===0?1.13:
      x*sign>0&&y>0?0:dice()<.06+.21*wear&&x!==0?0:.63+.47*dice()
    fixture(c+x,cy+y,e,true)
  }
  fixture(c-sign*1.2,cy+1.8,0,true,true)
  fixture(c+sign*1.2,cy-1.8,0,true,true)
  node(entry,3.80,.98);node(c,3.80,.98);node(c,front+.42,.82)
  node(c,cy+Y,.14);node(c+sign*X,cy+Y,.85)
  node(c+sign*X,cy+3.15,.84);node(exit,cy+3.15,1)
  node(exit,far+1.35);node(exit,depth-1)
  custom.stops.push({type:'measure',x:c,y:cy-4.26,atX:lamp.x,atY:far-.08,z:1.72,sign},
    {type:'miniature',x:c,y:cy+start,atX:c,atY:cy,z:B+B/8+.03,sign},
    {type:'prediction',x:lamp.x,y:cy+stop,atX:lamp.x,atY:lamp.y,z:lamp.z,sign})
  aim(c,cy);aim(lamp.x,lamp.y);aim(exit,far)
  return {exit,door:2.4,custom}
}

// The two straight legs and quadratic fillet are shared with roundPath.
// The full-size camera repeats this trace only after the tally light dies.
export function surveyDolly(c,t){
  const u=ease(t,2.46,5.66)*5.297
  const q=clamp((u-.09)/.227,0,1)
  const v=clamp((u-1.967)/1.38,0,1)
  const x=.14*q*q+clamp(u-.317,0,1.65)+.85*v*(2-v)
  const y=start+Math.min(.09,u)+.14*q*(2-q)+.85*v*v+Math.max(0,u-3.347)
  return {x:c.c+c.sign*x/8,y:cy+y/8,z:c.dollyStart.z}
}
export function surveyCue(c,type,t,weight,arriving,leaving,hold,mild,d){
  const {lamp,miniLamp}=c
  const pulse=(a,b,w)=>ease(t,a,a+w)*(1-ease(t,b-w,b))
  let atX=lamp.x,atY=lamp.y,Z=1.79,lean=0,zoom=0,lower=0,kick=0,hush=0
  if(type==='measure'){
    const down=ease(t,1.68,3.24)
    atX=mix(lamp.x,c.c,down);atY=mix(lamp.y,cy,down);Z=mix(1.79,B+.17,down)
    zoom=1.16*pulse(.06,2.74,.94)
    hush=.6*pulse(.38,3.37,.52)
    if(arriving)weight*=ease(d,3.8,1.72)
  }else if(type==='miniature'){
    const crouch=ease(t,.06,1.64)*(1-ease(t,7.12,8.73))
    const follow=ease(t,1.14,2.78)
    const p=surveyDolly(c,t+.19)
    const upper=ease(t,4.59,5.86)
    const raise=ease(t,7.74,9.21)
    const aim=(before,roll,small,real)=>mix(mix(mix(before,roll,follow),small,upper),real,raise)
    atX=aim(c.c,p.x,miniLamp.x,lamp.x)
    atY=aim(cy,p.y,miniLamp.y,lamp.y)
    Z=aim(B+.167,p.z,miniLamp.z-.034,lamp.z-.12)
    lean=.213*crouch;lower=(mild?.314:.353)*crouch
    zoom=2.21*pulse(.31,7.91,1.21)+.53*pulse(.93,3.68,.64)+1.08*pulse(4.79,7.45,.75)+1.12*pulse(8.42,hold,.88)
    kick=.022*pulse(6.46,6.96,.21)*(mild?.33:1)
    hush=.91*pulse(1.19,9.58,.74)
    if(arriving)weight*=ease(d,2.58,1.45)
  }else if(type==='prediction'){
    Z=lamp.z-.116-.476*ease(t,2.34,3.67)
    zoom=1.22*pulse(.085,hold,.85)
    lean=.084*pulse(.29,2.08,.54)
    kick=.028*pulse(1.77,2.29,.19)*(mild?.32:1)
    hush=.93*pulse(.16,hold,.6)
    if(arriving)weight*=ease(d,3.28,1.36)
  }
  return {atX,atY,Z,weight,lean,kick,zoom,lower,hush}
}

// One roll formula for positions, wheels and the moving patch on the carpet.
// The normalized fourth bank contains only the light from the picture hood.
const rollGL=`
    float pathTime=5.297*smoothstep(2.46,5.66,encounter);
    float smallTurn=clamp((pathTime-.09)/.227,0.,1.);
    float largeTurn=clamp((pathTime-1.967)/1.38,0.,1.);
    vec2 cartXY=vec2(gameBall.z*(.14*smallTurn*smallTurn+clamp(pathTime-.317,0.,1.65)+.85*largeTurn*(2.-largeTurn)),
      -1.68+min(.09,pathTime)+.14*smallTurn*(2.-smallTurn)+.85*largeTurn*largeTurn+max(0.,pathTime-3.347));`
export const surveyVS=`
  if(kind>=190&&kind<=204){
    // Reconstruct metre coordinates before applying camera travel. This
    // positions every mark, carpet seam and wall stain on the smaller sets.
    float stage=floor(uv.x*.25);
    uv.x-=stage*4.;
    float ratio=exp2(stage*3.);
    local=vec3((point.xy-gameBall.xy)*ratio,point.z*ratio-.852*(ratio-1.)*8./7.);
    float relay=encounter-(stage<.5?31.64:6.32);
    float extinction=smoothstep(.0,.062,relay)-.054*smoothstep(.067,.093,relay)*(1.-smoothstep(.094,.14,relay));
    L=energy*(1.-banks.w*extinction);
    if(kind==191)uv.x=stage;
    if(kind==202&&uv.y>2.){
      // A synchronous wall-clock second hand. Keep each tick very short
      // and use the same pin and second in all visible copies.
      float t=fract(seconds);
      float u=floor(seconds)-1.+smoothstep(0.,.062,t)+.086*exp(-16.*t)*sin(85.*t);
      float a=(mod(u,60.)+9.)*.104719755;
      mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
      vec2 pin=vec2(1.164*gameBall.z,2.152);
      P.xz+=(rot*(local.xz-pin)-(local.xz-pin))/ratio;
      N.xz=rot*norm.xz;
    }else if(kind>=202){
      ${rollGL}
      P.xy+=(cartXY-vec2(0.,-1.68))/ratio;
    }
  }`

export const surveyFS=`
  }else if(kind==190){
    // Woven yellow wall vinyl on a plaster backing. Vertical cuts repeat
    // on every model but the turn of each edge still catches real light.
    vec2 q=vec2(local.x+local.y,local.z);
    vec3 fibre=tex(patina,q*vec2(.51,.21));
    vec3 sheet=tex(wallpaper,vec2(q.x,-q.y)/1.94+vec2(.169,.117));
    float tooth=dot(sheet,vec3(.29,.55,.16));
    float height=local.z;
    float foot=exp(-height*4.2);
    float dust=soil*tex(patina,q*.13+.11).r*(.39+foot+smoothstep(2.09,2.77,height));
    float roll=abs(fract(q.x/.687+.002*fibre.g)-.5);
    c=max(vec3(.032),mix(sheet,vec3(tooth),.198)*vec3(1.09,1.022,.819)*(.97+1.57*(tooth-.674)));
    if(uv.y>1.5)c=vec3(.76,.696,.49)*(.86+.27*fibre.g);
    if(uv.y>2.5&&uv.y<3.5&&height<.92){
      vec2 grain=vec2(q.x*4.72,height*.35);
      c=vec3(.303,.151,.052)*(.77+.48*tex(patina,grain).g-.51*line(roll,.0023));
    }
    float broken=smoothstep(.12,.49,1.-tex(plaster,vec2(q.x*.159,1.-height*.362)).g);
    c=mix(c,vec3(.414,.337,.243)*(.72+.47*fibre.g),.74*abrasion*broken);
    c*=1.-vec3(.043,.061,.16)*upkeep.y-vec3(.57,.74,.85)*dust;
    c*=1.-.19*line(roll,.0019)-.058*exp(-roll*64.)+.13*(fibre.b-.5);
    c*=1.-.29*exp(-abs(height-.118)*15.)-.24*exp(-abs(height-2.74)*9.);
    highlight(reflect(-v,normalize(n+vec3(n.y,n.x,.7)*(.055*(fibre.g-.5)))),.21,.024);
  }else if(kind==191){
    vec2 q=local.xy;
    vec3 broadloom=tex(carpet,q.yx*.57+vec2(.122,.583));
    vec3 hair=tex(carpet,q*.244);
    vec3 grit=tex(patina,q*.56);
    float track=tex(wear,.35*q).g;
    float stripe=q.x*.416667-.29+.002*grit.b;
    float stain=soil*tex(patina,q*.113+.163).r;
    c=max(vec3(.031),broadloom*vec3(.621,.587,.485)*(1.+.82*(broadloom.g-.493)+1.08*(hair.r-.59)));
    c*=1.+.139*(grit.b-.5)+.172*(grit.g-.5)+.17*abrasion*(track-.49);
    c*=1.+.077*(step(.5,fract(.5*stripe+.25))-.5)*v.y-.14*line(abs(fract(stripe)-.5),.00158);
    c+=.072*sqr(1.-facing)*vec3(1.,.945,.84);
    if(uv.y>2.5){
      bool tile=uv.y>3.5;
      vec2 cell=tile?q/.3048:vec2(q.x/.113,q.y/1.26+hash(vec2(floor(q.x/.113),.26)));
      float age=hash(floor(cell));
      vec2 g=tex(patina,q*(tile?vec2(1.4):vec2(3.8,.282))).gb;
      vec2 lip=min(fract(cell),1.-fract(cell))*(tile?vec2(.3048):vec2(.113,1.26));
      c=(tile?vec3(.431,.412,.322):vec3(.32,.196,.091))*(.51+.381*g.x+.315*g.y+.223*age);
      c*=1.-.44*line(min(lip.x,lip.y),.0018);
      highlight(reflect(-v,n),.131+.073*abrasion,.13+.074*sqr(1.-facing));
    }
    c*=1.-stain*vec3(.569,.615,.673)-vec3(.34,.394,.43)*muck;
    if(uv.x>.5&&uv.x<2.5){
      ${rollGL}
      vec2 d=q-cartXY;
      vec2 glider=vec2(abs(d.x)-.24,d.y+.15);
      float toe=min(length(glider),length(d-vec2(.0,.28)));
      c*=1.-.49*exp(-5.4*dot(d,d))-.46*exp(-84.*toe*toe);
    }
  }else if(kind==192){
    vec2 q=abs(n.z)>.65?local.xy:vec2(local.x+local.y,local.z);
    vec3 fibre=tex(patina,q*vec2(.372,4.17)+.37);
    vec3 pore=tex(patina,q*vec2(.514,12.57)+.122*fibre.g);
    float grain=.31*fibre.g+.318*pore.b+.253*fibre.b+.32*pore.g;
    c=vec3(.39+.97*grain)*(1.-.34*soil*fibre.r);
    highlight(reflect(-v,n),.15+.134*abrasion,.057+.117*sqr(1.-facing));
  }else if(kind==193||kind==194||kind==195||kind==202||kind==203){
    bool steel=kind==194||kind==203;
    bool matte=kind==195||kind==202;
    vec2 q=abs(n.z)>.7?local.xy:vec2(local.x+local.y,local.z);
    vec3 grain=tex(patina,q*(steel?vec2(.74,7.39):vec2(2.5)));
    vec3 fine=tex(patina,q*.381+.27);
    c=vec3(.89+.182*grain.g+.128*(fine.g-.34)-.38*soil*fine.r);
    vec3 bump=normalize(n+vec3(n.y,n.x,.74)*(.079*(grain.g-.51)));
    float rough=(steel?.084:matte?.253:.153)+.076*abrasion;
    float gloss=(steel?.255:matte?.029:.073)*(1.+1.47*sqr(1.-facing));
    highlight(reflect(-v,bump),rough,gloss);
    if(steel)spec+=vec3(.076,.067,.046)*(.42+.57*grain.b)*(1.-facing)*smoothstep(.03,.24,L.g);
    if(kind>=202){
      vec3 d=local-vec3(.047,-1.908,1.318);
      float on=smoothstep(1.32,1.35,encounter)*(1.-smoothstep(6.85,6.912,encounter));
      spec+=vec3(.117,.003,.001)*on*exp(-106.*dot(d,d));
    }
  }else if(kind==196){
    vec2 q=local.xy/vec2(1.2,.6)+.5;
    vec2 lip=min(fract(q),1.-fract(q))*vec2(1.2,.6);
    float cut=edge(lip);
    float panel=hash(floor(q));
    vec3 fibre=tex(ceiling,local.xy/1.2);
    c=fibre*(.84+1.24*(fibre.g-.746))*(.857+.227*panel+.121*(finish.g-.5));
    c*=1.-.61*exp(-abs(cut-.011)*115.)-.16*line(cut-.017,.0034);
    c+=.094*line(cut-.006,.005);
    c*=1.-vec3(.267,.426,.591)*finish.r-.18*upkeep.y;
  }else if(kind==197){
    // Wired safety glass. The two diagonal wires are embedded under
    // a slightly buckled face with a second, weaker reflected image.
    vec2 q=vec2(local.x+local.y,local.z);
    vec3 fibre=tex(patina,q*2.7);
    vec2 grid=abs(fract(vec2(q.x+q.y,q.x-q.y)*41.)-.5);
    c=vec3(.72+.43*fibre.b-.46*line(edge(grid),.026));
    vec3 bent=normalize(n+vec3(n.y,n.x,.34)*(.09*(fibre.g-.491)));
    highlight(reflect(-v,bent),.072,.409);
    spec+=vec3(.036,.039,.037)*(.67+2.6*sqr(1.-facing));
  }else if(kind==198||kind==200){
    vec2 q=vec2(local.x+local.y,local.z);
    vec3 paper=tex(patina,q*.729+.061);
    c=vec3(.911+.113*paper.g+.086*(paper.b-.5)-.23*soil*paper.r);
    if(kind==200){
      // A folded diazo print. Registration grid, trimming lines, a blank
      // revision column. The plan above it comes from the actual walls.
      vec2 mm=abs(fract(uv*vec2(32.,20.))-.5);
      float seam=abs(fract(uv.x*4.)-.5);
      float lip=edge(.5-box);
      c*=1.-.117*line(edge(mm),.022)-.51*line(lip-.031,.0016)-.31*line(lip-.039,.0009);
      c*=1.-.112*exp(-seam*59.)+.065*line(seam-.015,.005);
      c*=1.-.49*line(uv.x-.804,.0014)*smoothstep(.04,.044,lip);
    }
    highlight(reflect(-v,n),.34,.011);
  }else if(kind==199){
    vec3 q=tex(diffuser,uv);
    float end=1.-.66*exp(-(.5-box.x)*22.);
    float rib=abs(fract(uv.x*137.)-.5);
    c=mix(vec3(.46,.416,.338),vec3(.8,.844,.77),end);
    c*=(.61+.426*q.g+.129*line(rib-.16,.058))*(1.-.17*soil*finish.r);
    c*=1.-.38*exp(-(.5-box.y)*14.)-.164*exp(-(.5-box.x)*27.);
  }else if(kind==201){
    vec3 lens=tex(diffuser,uv);
    c=(.21+3.46*pow(lens,vec3(3.04)))*(1.-.3*soil*finish.r);
    c*=1.-.24*line(edge(.5-box)-.018,.011);
  }else if(kind==204){
    float on=smoothstep(1.32,1.35,encounter)*(1.-smoothstep(6.85,6.912,encounter));
    c=vec3(1.);
    irradiance=mix(vec3(.116,.004,.002),vec3(9.7,.094,.026),on);
    highlight(reflect(-v,n),.137,.016);`


const pi=Math.PI,up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
const plus=(a,b)=>a.map((v,k)=>v+b[k]),minus=(a,b)=>a.map((v,k)=>v-b[k])
const times=(a,s)=>a.map(v=>v*s)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=v=>times(v,1/(Math.hypot(...v)||1))
const white=[1,1,1],milk=[.764,.721,.623],paper=[.824,.801,.693]
const ink=[.032,.073,.084],dark=[.026,.023,.019],iron=[.148,.142,.126],alloy=[.36,.346,.308]
const rubber=[.041,.039,.037],darkOak=[.112,.055,.022],oak=[.364,.177,.056],wood=[.568,.357,.161]
const brass=[.524,.313,.087],red=[.436,.043,.019],draftBlue=[.038,.117,.141]
const on=(a,bank=0)=>[...a,bank]
const palette={yellow:1,auto:1,paint:2,wood:3,tile:4}

export function buildSurvey(room,api){
  const c=room.custom,p=room.profile
  const {U,V,sign,out,tableW,tableD,shell,passage,rail,paint,tint}=c
  const style=palette[p.material]||1
  const level=2**(2.6*(p.lighting-.5))
  const veneer=paint<.53?oak:[.275,.141,.064]
  const trim=tint<.61?[.22,.164,.087]:[.228,.191,.111]
  const maple=[.671,.468,.263]
  const finish=paint<.37?[.356,.372,.315]:paint<.77?[.459,.428,.341]:[.295,.321,.299]
  const chairPaint=tint>.42?[.288,.057,.032]:[.189,.068,.035]
  let stage=0,s=1,z0=0,ox=0,oy=0,co=1,si=0
  const turn=([x,y,z])=>[x*co+y*si,y*co-x*si,z]
  const pos=(x,y,z)=>[ox+x*co+y*si,oy+y*co-x*si,z]
  const world=([x,y,z])=>[c.c+s*x,cy+s*y,z0+s*z]
  function place(x,y,a,fn){
    const C=co,S=si,X=ox,Y=oy
    ox+=C*x+S*y;oy+=C*y-S*x
    co=C*Math.cos(a)-S*Math.sin(a);si=C*Math.sin(a)+S*Math.cos(a)
    fn()
    co=C;si=S;ox=X;oy=Y
  }
  // Sample the large room in the coordinates of the drawing. A miniature
  // has both that field and the spill from above the real workbench.
  // Caching a directional probe for small fittings avoids tracing every
  // recessed screw head all the way to every troffer.
  let probe
  const probes=new Map()
  function incident(x,y,z,n,floor=false){
    const q=api.light(c.c+x,cy+y,z,n,floor)
    const lx=sign*X-x
    const a=lx-clamp(lx,-.69,.69),b=V-.23-y,h=c.lamp.z-z
    const dd=a*a+b*b+h*h,ir=1/Math.sqrt(dd+.023)
    const normal=(a*n[0]+b*n[1]+h*n[2])*ir
    const down=Math.max(0,h*ir)
    let added=level*(.155+.71*Math.max(0,normal))*(.36+.98*down)/(.246+1.53*dd)
    added*=ease(y,V-3.85,V-2.7)*ease(z,2.77,2.49)
    const occlusion=n[2]>.6?1:1-.37*Math.exp(-10*z)
    const bank=added/(q[1]+added)
    return [(q[0]+added*1.068)*occlusion,(q[1]+added)*occlusion,(q[2]+added*.903)*occlusion,bank]
  }
  function nearby(x,y,z,fn){
    const prev=probe,[u,v,h]=pos(x,y,z)
    const id=Math.round(u*5)*131072+Math.round(v*5)*256+Math.round(h*7)
    probe=probes.get(id)
    if(!probe){
      probe=[]
      const q=probe
      for(let j=0;j<3;j++)for(const d of [-1,1]){
        const n=[0,0,0];n[j]=d
        // This probe is inside its own slab. Floor shadows still use the
        // full proxies. Avoid hiding all six directions inside the cabinet.
        if(j!==2)n[2]=.00001
        q.push(incident(u,v,h,n))
      }
      probes.set(id,q)
    }
    fn()
    probe=prev
  }
  function sample(p,n,m,col){
    if(col.length===4){
      const l=col.slice(0,3)
      if(col[3])l.banks=[0,0,0,col[3]]
      return l
    }
    let raw
    if(probe){
      const x=probe[n[0]>0?1:0],y=probe[n[1]>0?3:2],z=probe[n[2]>0?5:4]
      const a=n[0]*n[0],b=n[1]*n[1],d=n[2]*n[2]
      raw=[a*x[0]+b*y[0]+d*z[0],a*x[1]+b*y[1]+d*z[1],a*x[2]+b*y[2]+d*z[2],a*x[3]+b*y[3]+d*z[3]]
    }else raw=incident(p[0],p[1],p[2],n,m===191)
    let [R,G,A,bank]=raw
    if(stage){
      const ambient=level*(.067+.086*Math.max(0,n[2]))
      const gain=.87
      R=R*gain+ambient;G=G*gain+.955*ambient;A=A*gain+.776*ambient
      bank*=gain*raw[1]/G
    }
    const l=[R*col[0],G*col[1],A*col[2]]
    if(bank>.0019)l.banks=[0,0,0,bank]
    return l
  }
  const vid=(q,n,m,u,v,col)=>{
    const a=pos(...q),b=turn(n)
    return api.vert(world(a),b,m,stage*4+u,m===190||m===191?style:v,sample(a,b,m,col))
  }
  function patch(o,a,b,n,m,col,step=20){
    const w=Math.max(1,Math.ceil(Math.hypot(...a)/step)),h=Math.max(1,Math.ceil(Math.hypot(...b)/step))
    for(let i=0;i<=h;i++)for(let j=0;j<=w;j++){
      const u=j/w,v=i/h
      const k=vid([o[0]+u*a[0]+v*b[0],o[1]+u*a[1]+v*b[1],o[2]+u*a[2]+v*b[2]],n,m,u,v,col)
      if(i&&j)api.quad(k-w-2,k-w-1,k-1,k)
    }
  }
  const panel=(x,y,z,w,h,m,col,pitch=20)=>patch([x-w/2,y,z-h/2],[w,0,0],[0,0,h],front,m,col,pitch)
  const flat=(x,y,z,w,d,m,col,pitch=20)=>patch([x-w/2,y-d/2,z],[w,0,0],[0,d,0],up,m,col,pitch)
  // Six faces with a bevel if the projected edge is still resolvable.
  // Normals go all the way from one tangent to the next around each corner.
  function box(x,y,z,w,d,h,m,col,pitch=20,r=0){
    const a=x-w/2,b=y-d/2,k=z-h/2
    if(r*s<.00048){
      const u=[w,0,0],v=[0,d,0],f=[0,0,h]
      patch([a,b,k],u,f,front,m,col,pitch)
      patch([a,b+d,k],u,f,[0,1,0],m,col,pitch)
      patch([a,b,k],v,f,[-1,0,0],m,col,pitch)
      patch([a+w,b,k],v,f,[1,0,0],m,col,pitch)
      patch([a,b,k+h],u,v,up,m,col,pitch)
      if(k>.00001)patch([a,b,k],u,v,down,m,col,pitch)
      return
    }
    r=Math.min(r,w*.46,d*.46,h*.46)
    const half=[w/2,d/2,h/2],center=[x,y,z]
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const U=(i+1)%3,V=(i+2)%3
      for(let b=0;b<4;b++)for(let a=0;a<4;a++){
        const q=[0,0,0],n=[0,0,0]
        q[i]=side*(half[i]-r);n[i]=side
        q[U]=(a<2?-1:1)*(half[U]-r);q[V]=(b<2?-1:1)*(half[V]-r)
        n[U]=a===0?-1:a===3?1:0;n[V]=b===0?-1:b===3?1:0
        const norm=unit(n)
        const p=plus(plus(q,center),times(norm,r))
        const j=vid(p,norm,m,a/3,b/3,col)
        if(a&&b)api.quad(j-5,j-4,j-1,j)
      }
    }
  }
  function bar(a,b,r,m,col,sides=8,caps=false){
    const axis=unit(minus(b,a))
    const R=unit(cross(Math.abs(axis[2])>.94?[0,1,0]:up,axis)),S=cross(axis,R)
    for(let k=0;k<=sides;k++){
      const f=k/sides,t=f*2*pi,n=plus(times(R,Math.cos(t)),times(S,Math.sin(t)))
      vid(plus(a,times(n,r)),n,m,f,0,col)
      const j=vid(plus(b,times(n,r)),n,m,f,1,col)
      if(k)api.quad(j-3,j-2,j-1,j)
    }
    if(!caps)return
    for(const dir of [-1,1]){
      const base=dir===1?b:a,n=times(axis,dir)
      for(let i=0;i<sides/2;i++){
        const ang=2*pi*(i+.5)/sides
        for(const v of [-1,1]){
          const u=Math.cos(ang),w=Math.sin(ang)*v
          const j=vid(plus(plus(base,times(R,r*u)),times(S,r*w)),n,m,u*.5+.5,w*.5+.5,col)
          if(i&&v===1)api.quad(j-3,j-2,j-1,j)
        }
      }
    }
  }
  function contact(x,y,z,w,d,pad,opacity,vertical=false){
    if(stage>1||s*(w+d)<.003)return
    const W=w+2*pad,D=d+2*pad
    const o=vertical?pos(x-W/2,y-.0014,z-D/2):pos(x-W/2,y-D/2,z+.0014)
    api.face(world(o),times(turn([W,0,0]),s),times(turn(vertical?[0,0,D]:[0,D,0]),s),
      turn(vertical?front:up),15,20,[-pad/W,pad/D,opacity])
  }
  function text(str,x,y,z,size,color,width,font='regular',tracking=.071,top=false){
    if(size*s<.00256||stage>1)return
    const n=turn(top?up:front),h=turn(top?[0,1,0]:up)
    const ink=sample(pos(x,y,z),n,198,color)
    const darkPrint=ink.banks?times(ink,1-.58*ink.banks[3]):ink
    api.letter(str,world(pos(x,y,z)),n,size*s,darkPrint,width*s,{font,tracking,up:h,emissive:true})
  }
  function screw(x,y,z,r,m=194,col=alloy){
    if(r*s<.00068)return
    bar([x,y,z],[x,y-r*.38,z],r,m,col,8,true)
    if(r*s>.0022)panel(x,y-r*.403,z,r*1.34,r*.271,m,dark)
  }


  function glass(x,y,z,w,h){
    if(stage>=2)return
    api.face(world(pos(x-w/2,y,z-h/2)),times(turn([w,0,0]),s),[0,0,s*h],turn(front),
      71,20,[1,1,1])
  }

  // A coving profile has a rolled toe that stands proud of the carpet, a
  // dark rubber face and a polished rounded bead along the top.
  function mould(w,points,m,col,pitch){
    for(let i=1;i<points.length;i++){
      const [a,z]=points[i-1],[b,h]=points[i]
      // Cut both ends on the mitre. The bead meets its return at the
      // outer edge of each corner, including on the little wall stubs.
      const count=Math.ceil(w/pitch),n=unit([0,z-h,a-b])
      for(let j=0;j<=count;j++){
        const t=j/count
        vid([(t-.5)*(w+2*a),-a,z],n,m,t,0,col)
        const k=vid([(t-.5)*(w+2*b),-b,h],n,m,t,1,col)
        if(j)api.quad(k-3,k-2,k-1,k)
      }
    }
  }
  function walls(parts){
    const step=[.303,.412,.81,3.8][stage]
    for(const [x,y,R,F,z,Z] of parts){
      if(stage&&z>0&&y<0)continue
      const u=R-x,v=F-y,h=Z-z
      if(stage)flat(x+u/2,y+v/2,Z,u,v,198,wood,1.3)
      if(z)patch([x,y,z],[u,0,0],[0,v,0],down,190,white,step)
      for(const [a,b,t,w] of [[x+u/2,y,0,u],[x+u/2,F,pi,u],[x,y+v/2,pi/2,v],[R,y+v/2,-pi/2,v]]){
        if(!stage&&t===0&&b<=-cy+.0001||!stage&&t===pi&&b>=cy-.0001)continue
        const nx=-Math.sin(t),ny=-Math.cos(t)
        const edge=a+.009*nx,end=b+.009*ny
        const blocked=parts.some(([l,k,r,d,base,top])=>edge>=l&&edge<=r&&end>=k&&end<=d&&
          base<=z&&top>=Z&&(t===0||t===pi?a-w/2>=l&&a+w/2<=r:b-w/2>=k&&b+w/2<=d))
        if(blocked)continue
        place(a,b,t,()=>{
          const near=stage<2&&t===0&&Math.abs(b-V)<.01&&Math.abs(a-X*sign)<3.54
          const pitch=near?step*.47:step
          panel(0,0,z+h*.5,w,h,190,white,pitch)
          if(z||stage===3)return
          const toe=stage<2?[[.036,.0008],[.034,.005],[.016,.013],[.012,.024],[.012,.112],[.015,.116],[.011,.123],[0,.124]]:
            [[.014,.001],[.014,.119],[0,.122]]
          mould(w,toe,195,trim,pitch*2.35)
          if(stage<2){
            mould(w,[[0,H-.046],[.022,H-.035],[.027,H-.014],[.027,H]],193,milk,pitch*2.5)
            if(rail||style===3)mould(w,[[0,.858],[.029,.86],[.032,.878],[.029,.929],[.023,.938],[0,.939]],
              192,veneer,pitch*1.95)
          }
        })
      }
    }
  }
  function floor(x,y,R,F){
    const w=R-x,d=F-y
    const pitch=[.146,.23,.521,1.5][stage]
    flat(x+w/2,y+d/2,0,w,d,191,white,pitch)
    if(stage)return
    patch([x,y,H],[w,0,0],[0,d,0],down,196,white,.257)
    for(let i=Math.ceil(x/1.2-.5);(i+.5)*1.2<R;i++){
      const u=(i+.5)*1.2
      patch([u-.011,y,H-.005],[.022,0,0],[0,d,0],down,193,milk,.57)
    }
    for(let i=Math.ceil(y/.6-.5);(i+.5)*.6<F;i++){
      const v=(i+.5)*.6
      patch([x,v-.011,H-.0053],[w,0,0],[0,.022,0],down,193,milk,.57)
    }
  }
  function canopy(){
    if(stage>0)return
    for(const [x,y,e,tone,_,vent] of c.fixtures){
      nearby(x,y,H-.02,()=>{
        box(x,y,H-.016,1.185,.584,.029,193,milk)
        if(vent){
          patch([x-.54,y-.228,H-.033],[1.08,0,0],[0,.456,0],down,195,dark)
          for(let k=0;k<14;k++)
            patch([x-.53,y-.22+.032*k,H-.042],[1.06,0,0],[0,.015,-.013],[0,-.655,-.756],193,milk)
          for(const d of [-.54,-.27,0,.27,.54])box(x+d,y,H-.046,.012,.47,.02,193,milk)
        }else{
          const source=e?on(times([1.13,1.041,tone],e*level)):times(milk,.38)
          patch([x-.563,y-.258,H-.035],[1.126,0,0],[0,.516,0],down,201,source)
          for(const k of [-1,1]){
            box(x,y+k*.268,H-.038,1.172,.019,.016,193,milk)
            box(x+k*.572,y,H-.038,.02,.536,.016,193,milk)
            for(const l of [-1,1])box(x+k*.426,y+l*.267,H-.047,.049,.024,.01,194,alloy)
          }
        }
      })
    }
  }


  function plinth(){
    const w=tableW,d=tableD,u=w/2,v=d/2
    contact(0,0,0,w-.17,d-.17,.32,.28)
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=a*(u-.133),y=b*(v-.133)
      contact(x,y,0,.088,.088,.112,.53)
      nearby(x,y,.37,()=>{
        box(x,y,.393,.061,.061,.695,193,finish,20,.0037)
        if(stage>=2)return
        box(x,y,.026,.076,.076,.05,195,rubber,20,.006)
        box(x,y,.054,.064,.064,.008,194,alloy)
        box(x,y,.684,.068,.068,.061,193,finish)
        screw(x,y-.035,.679,.0082)
        screw(x,y-.032,.229,.0057)
      })
    }
    for(const a of [-1,1]){
      box(a*(u-.133),0,.682,.041,d-.326,.069,193,finish,.28)
      box(0,a*(v-.133),.682,w-.326,.041,.069,193,finish,.28)
      if(stage<2)box(a*(u-.133),0,.228,.041,d-.326,.041,193,finish,.34)
    }
    if(stage<2){
      box(0,v-.133,.228,w-.326,.041,.041,193,finish,.34)
      box(0,0,.748,w-.062,d-.062,.072,192,darkOak,.282)
      box(0,0,.777,w-.032,d-.032,.023,192,veneer,.28)
    }
    // The full-size surface carries a model on a removable lino tray.
    // The space inside the mitre is the actual floor of the next scale.
    box(0,0,B-.036,w,d,.065,192,maple,stage?.62:.273)
    for(const a of [-1,1]){
      flat(a*(u-.022),0,B,.044,d,192,veneer,.24)
      flat(0,a*(v-.022),B,w-.088,.044,192,veneer,.24)
      if(stage>1)continue
      flat(a*(u-.035),0,B+.001,.0017,d-.071,194,brass,.36)
      flat(0,a*(v-.035),B+.001,w-.071,.0017,194,brass,.36)
      box(0,a*(v+.001),B-.061,w,.004,.004,192,darkOak,.26)
      box(a*(u+.001),0,B-.061,.004,d,.004,192,darkOak,.26)
      for(const b of [-1,1]){
        box(a*(u-.031),b*(v+.0019),B-.036,.064,.006,.062,194,brass)
        box(a*(u+.002),b*(v-.031),B-.036,.006,.064,.062,194,brass)
        if(b<0)screw(a*(u-.038),-v-.005,B-.038,.004)
      }
    }
    if(stage>1)return
    nearby(0,-v,B,()=>{
      panel(0,-v-.0028,B-.029,w-.16,.039,194,brass)
      const n=Math.floor((u-.109)*100)
      for(let j=-n;j<=n;j++){
        if(stage&&j%5)continue
        const h=j%10===0?.016:j%5===0?.011:.005
        panel(j*.01,-v-.0037,B-.011-h*.5,.0013,h,193,dark)
        if(!stage&&j%10===0)text(String(j+n-n%10),j*.01,-v-.0042,B-.037,.0096,dark,.03)
      }
    })
    if(p.clutter>.22){
      const h=.271
      const shelf=d*.52
      for(const b of [-1,1]){
        const y=.085+b*(shelf/2-.046)
        box(0,y,.215,w-.25,.048,.036,193,finish,.351)
        for(const a of [-1,1]){
          const x=a*(u-.14)
          box(x,y,.213,.071,.087,.042,193,finish)
          if(!stage)screw(x,y-.044,.211,.005)
        }
      }
      box(0,.085,.25,w-.26,shelf,.034,192,oak,.334)
      box(0,.085-shelf/2-.002,.241,w-.26,.006,.014,192,darkOak,.332)
      for(let j=0;j<Math.ceil(p.clutter*5);j++){
        const y=.085+(j-2)*.129
        contact(0,y,h-.004,.728,.069,.068,.54)
        nearby(0,y,h+.044,()=>{
          bar([-.417,y,h+.042],[.445,y,h+.042],.046,198,paper,12,true)
          for(const a of [-.268,.294])bar([a,y,h+.042],[a+.018,y,h+.042],.0478,195,trim)
          bar([.4455,y,h+.042],[.446,y,h+.042],.026,198,darkOak,8,true)
        })
      }
    }
  }

  function trolley(){
    // A three-wheel slider carries a shoulder camera, not an operator.
    // The axle offsets correspond to the three contacts in surveyFS.
    place(0,start,0,()=>nearby(0,0,.89,()=>{
      for(const [x,y] of [[-.24,-.15],[.24,-.15],[0,.28]]){
        bar([x-.026,y,.053],[x+.026,y,.053],.053,202,rubber,10,true)
        bar([x-.03,y,.053],[x+.03,y,.053],.028,203,iron,8,true)
        box(x,y,.113,.077,.068,.044,203,alloy)
        bar([x,y,.12],[0,0,.12],.022,202,iron,6)
        bar([x,y,.13],[x*.5,y*.5,.59],.015,203,alloy,8)
        bar([x*.57,y*.57,.53],[x*.081,y*.081,1.116],.021,202,rubber,8)
        bar([x*.57,y*.57,.53],[x*.55,y*.55,.57],.025,203,iron,8)
        bar([x*.66,y*.66,.45],[0,0,.341],.009,203,iron,6)
      }
      bar([0,0,.29],[0,0,1.11],.016,202,iron)
      bar([0,0,1.039],[0,0,1.122],.067,202,rubber,12,true)
      box(0,.014,1.136,.129,.229,.039,203,iron,20,.008)
      bar([-.061,-.012,1.108],[-.117,-.208,1.036],.009,203,iron)
      bar([-.101,-.162,1.054],[-.151,-.307,1.001],.018,202,rubber,8,true)
      box(0,-.013,1.247,.182,.382,.181,202,[.057,.058,.056],20,.015)
      box(0,-.215,1.246,.143,.029,.114,202,rubber,20,.004)
      box(.101,-.029,1.228,.035,.23,.115,202,iron,20,.013)
      box(-.102,-.059,1.25,.04,.206,.118,202,rubber,20,.005)
      for(const y of [-.138,.061])box(0,y,1.366,.05,.024,.067,202,dark)
      box(0,-.039,1.391,.052,.223,.022,202,rubber,20,.008)
      bar([0,.146,1.248],[0,.294,1.248],.064,202,dark,14,true)
      for(let i=0;i<5;i++)bar([0,.187+i*.017,1.248],[0,.192+i*.017,1.248],.067,203,iron,12)
      bar([0,.269,1.248],[0,.329,1.248],.086,202,rubber,12,true)
      bar([-.046,-.158,1.292],[-.046,-.257,1.292],.039,202,rubber,10,true)
      bar([-.046,-.251,1.292],[-.046,-.296,1.292],.046,202,dark,10,true)
      box(.047,-.209,1.317,.077,.027,.049,202,iron)
      box(.047,-.225,1.318,.067,.01,.031,204,white,20,.003)
    }))
  }


  // Drawn in the vertical plane. Every party wall, return, pier and cabinet
  // is traced from this seed's survey, including the table on the carpet.
  function drawing(){
    const ink=[.032,.073,.084],blue=[.097,.178,.204],pencil=[.185,.238,.223]
    const height=1.467,y=-.146
    const width=1.55,h=.973
    const step=stage?.19:.075
    contact(0,y+.004,height,width,h,.018,.48,true)
    panel(0,y,height,width,h,200,paper,step)
    const k=.0618,origin=-.143
    const line=(i,j,a,b,w,col,z=-.1476)=>{
      const dx=a-i,dz=b-j
      const f=.5*w/Math.hypot(dx,dz),u=-f*dz,v=f*dx
      patch([i-u,z,j-v],[dx,0,dz],[2*u,0,2*v],front,198,col)
    }
    const rect=(x,z,u,v,w,col)=>{
      for(const b of [-1,1]){
        line(x-u*.5,z+v*.5*b,x+u*.5,z+v*.5*b,w,col)
        line(x+u*.5*b,z-v*.5,x+u*.5*b,z+v*.5,w,col)
      }
    }
    const span=(x,u,w,d,col)=>panel(origin+(x+w/2)*k,y-.0013,height+(u+d/2)*k,w*k,d*k,198,col)
    for(const [x,u,R,F,z] of shell)if(!z)span(x,u,R-x,F-u,ink)
    rect(origin,height,tableW*k,tableD*k,.0032,blue)
    if(stage>=2)return
    if(c.rack){
      const {x,y,w}=c.rack
      rect(origin+k*x,height+k*y,k*w,.892*k,.0021,blue)
    }
    for(const q of [...c.cases,...c.desks]){
      const {x,y,a,width=.0}=q
      const w=(width||1.73)/2,d=width?.317:.44
      const point=(u,v)=>[origin+k*(x+Math.cos(a)*u+Math.sin(a)*v),
        height+k*(y+Math.cos(a)*v-Math.sin(a)*u)]
      const nodes=[point(w,d),point(w,-d),point(-w,-d),point(-w,d)]
      for(let j=0;j<4;j++)line(...nodes[j],...nodes[(j+1)%4],.0018,blue)
      if(!width)rect(origin+k*q.chair[0],height+k*q.chair[1],.028,.028,.0019,pencil)
    }
    // Dimension chains, centre marks and a small clue in carmine pencil.
    const u=k*U,v=k*V
    const L=origin-u,R=origin+u,b=height-v,t=height+v
    line(L,b-.026,R,b-.026,.0014,blue)
    line(L-.028,b,L-.028,t,.0014,blue)
    for(const x of [L,origin-k*c.gate,origin+k*c.gate,R]){
      line(x,b-.042,x,b-.003,.0014,blue)
      line(x-.006,b-.032,x+.006,b-.02,.0018,blue)
    }
    for(const z of [b,height-k*2.7,height+k*2.7,t]){
      line(L-.044,z,L-.004,z,.0014,blue)
      line(L-.034,z-.006,L-.022,z+.006,.0018,blue)
    }
    for(const a of [-1,1]){
      const x=origin+a*.5*tableW*k,z=height+a*.5*tableD*k
      line(x,z-.012,x,z+.012,.0013,blue)
    }
    for(let i=0;i<15;i++){
      const x=origin+k*sign*X,z=height+k*stop
      const a=i/15*2*pi,e=(i+1)/15*2*pi
      line(x+.024*Math.cos(a),z+.025*Math.sin(a),x+.024*Math.cos(e),z+.025*Math.sin(e),.0025,red,-.149)
    }
    for(const [x,z] of [[0,start],[sign*X,stop]]){
      const a=origin+k*x,h=height+k*z
      line(a-.011,h,a+.011,h,.002,red,-.149);line(a,h-.011,a,h+.011,.002,red,-.149)
    }
    text(String(Math.round(U*2000)),origin,-.15,b-.013,.012,ink,.073)
    const header=.604
    text(c.drawing,header,-.15,1.797,.084,ink,.198,'bold')
    text('OFFICE SURVEY',header,-.15,1.874,.018,ink,.201,'bold')
    text('GROUND FLOOR',header,-.15,1.695,.013,ink,.202)
    text('DETAIL PLAN  01',header,-.15,1.652,.013,ink,.202)
    text('MARCH 1996',header,-.15,1.567,.014,ink,.196)
    text('REV  '+c.revision,header,-.15,1.414,.027,ink,.196,'bold')
    text('AS BUILT',header,-.15,1.149,.021,red,.164,'bold')
    text('ARCHITECTS',header,-.15,1.071,.011,ink,.169,'regular',.17)
    text('DO NOT SCALE',header,-.15,1.276,.011,ink,.176,'regular',.086)
    text('FROM THIS DRAWING',header,-.15,1.253,.011,ink,.176,'regular',.086)
    for(const z of [1.907,1.733,1.609,1.534,1.478,1.367,1.303,1.234,1.111,1.033])
      line(.469,z,.714,z,.0019,blue)
    rect(header,1.149,.184,.053,.0025,red)
    line(-.666,1.67,-.666,1.872,.0024,ink)
    line(-.68,1.813,-.666,1.872,.005,ink)
    line(-.653,1.813,-.666,1.872,.0018,ink)
    text('N',-.666,-.15,1.892,.015,ink,.027)
    if(stage)return
    for(let i=0;i<5;i++){
      line(.475,1.326+i*.028,.543,1.326+i*.028,.0013,pencil)
      line(.648,1.326+i*.028,.71,1.326+i*.028,.0013,pencil)
    }
    for(let i=0;i<12;i++){
      const z=1.108+i*.007
      line(-.69,z,-.661-.007*Math.sin(i*3),z,.0019,pencil)
    }
    for(let i=0;i<16;i++){
      const x=L+(R-L)*i/16
      line(x,t+.018,x+(R-L)/32,t+.018,.0014,pencil)
    }
  }
  function chart(){
    place(sign*X,V,0,()=>{
      const y=-.114,w=1.956,h=1.302,z=1.473
      contact(0,0,z,w,h,.132,.57,true)
      box(0,y/2-.012,z,w,-y-.024,h,193,iron,stage?.36:.119)
      panel(0,y-.006,z,w-.058,h-.058,198,[.348,.179,.063],stage?.22:.083)
      for(const k of [-1,1]){
        box(k*(w/2-.023),y-.029,z,.046,.078,h,192,veneer,.133)
        box(k*(w/2-.046),y-.031,z,.012,.057,h-.081,194,brass,.135)
        box(0,y-.029,z+k*(h/2-.023),w-.092,.078,.046,192,veneer,.18)
        box(0,y-.031,z+k*(h/2-.047),w-.091,.056,.009,194,brass,.165)
      }
      drawing()
      if(stage<2){
        for(const k of [-1,1]){
          panel(k*.814,-.131,1.403,.124,.687,198,[.647,.668,.612],.118)
          for(const j of [-1,1]){
            screw(k*.745,-.151,1.467+j*.452,.009,193,j>0?red:milk)
            screw(k*(w/2-.022),-.183,z+j*(h/2-.067),.006)
          }
          for(let i=0;i<15;i++)panel(k*.82,-.135,1.72-i*.043,.073,.0023,198,draftBlue)
        }
        // A turned-down lower corner fixes the sheet to the board.
        patch([.645,-.149,.982],[.102,0,0],[0,-.013,.028],[0,-.907,-.422],198,milk)
        box(0,-.204,.822,1.738,.109,.024,192,veneer,.134)
        for(const k of [-1,1]){
          box(.67*k,-.152,2.172,.104,.218,.048,193,iron)
          box(.67*k,-.079,2.21,.074,.061,.16,193,iron)
        }
      }
      // A wall-mounted fluorescent hood, independent of the troffers.
      glass(0,-.179,z,w-.114,h-.115)
      const zL=c.lamp.z
      box(0,-.078,zL+.017,1.658,.129,.137,193,iron,.17)
      box(0,-.148,zL+.082,1.779,.242,.043,193,milk,.14)
      box(0,-.109,zL-.067,1.717,.187,.024,194,alloy,.137)
      const lit=on(times([2.664,2.741,2.417],level),.972)
      panel(0,-.216,zL,1.648,.103,199,lit)
      patch([-.824,-.216,zL-.0515],[1.648,0,0],[0,.128,-.021],[0,-.162,-.987],199,lit)
      if(stage>=2)return
      box(0,-.227,zL+.055,1.714,.064,.013,194,alloy,.134)
      for(const k of [-1,1]){
        box(.839*k,-.145,zL+.006,.044,.21,.157,193,milk,.16,.006)
        screw(.839*k,-.251,zL+.01,.006)
      }
      bar([.69,-.042,zL+.107],[.69,-.042,H],.012,193,finish)
      for(const z of [2.431,2.715])box(.69,-.028,z,.056,.063,.022,193,alloy)
    })
  }


  function door(x,y,a,name){
    place(x,y,a,()=>{
      const blue=paint>.56?[.172,.237,.226]:[.252,.268,.197]
      contact(0,0,1.103,1.148,2.206,.119,.61,true)
      box(0,-.071,1.087,1.048,.079,2.174,195,dark,.316)
      box(0,-.112,1.084,.968,.046,2.112,193,blue,.253)
      for(const d of [-1,1]){
        box(d*.521,-.102,1.086,.072,.097,2.172,193,milk,.331)
        if(stage<2)box(d*.531,-.154,1.122,.013,.012,2.07,193,finish,.39)
      }
      box(0,-.102,2.21,1.115,.097,.076,193,milk,.286)
      box(-.09,-.141,1.538,.493,.027,.668,193,finish,.288)
      panel(-.09,-.158,1.538,.434,.613,197,[.076,.096,.083],.251)
      panel(0,-.137,.141,.931,.187,194,iron,.386)
      if(stage>=2)return
      box(.344,-.159,1.046,.077,.049,.245,194,alloy)
      bar([.344,-.172,1.083],[.344,-.235,1.083],.017,194,alloy)
      bar([.195,-.224,1.083],[.359,-.224,1.083],.014,194,brass,10,true)
      screw(.344,-.186,1.146,.004)
      screw(.344,-.186,.944,.004)
      for(let j=0;j<3;j++)
        bar([-.491,-.147,.291+.762*j],[-.491,-.147,.383+.762*j],.012,194,alloy,8,true)
      box(-.179,-.181,2.051,.229,.091,.088,193,finish,20,.009)
      bar([-.212,-.206,2.084],[-.025,-.278,2.201],.011,194,iron)
      bar([-.025,-.278,2.201],[.104,-.139,2.223],.011,194,iron)
      box(-.071,-.145,1.092,.43,.031,.13,193,dark)
      text(name,-.071,-.164,1.092,.048,milk,.354,'bold',.091)
      for(const k of [-1,1])screw(-.071+.192*k,-.161,1.092,.0038)
    })
  }
  function clock(){
    place(sign*1.164,V,0,()=>{
      const z=2.152
      contact(0,0,z,.398,.398,.103,.58,true)
      box(0,-.052,z,.398,.103,.398,195,[.054,.036,.023],20,.024)
      box(0,-.098,z,.369,.024,.369,194,brass,20,.009)
      box(0,-.109,z,.357,.014,.357,193,[.262,.232,.168])
      bar([0,-.116,z],[0,-.124,z],.174,194,iron,32,true)
      bar([0,-.124,z],[0,-.128,z],.169,198,milk,32,true)
      if(stage>=2)return
      for(let i=0;i<60;i++){
        const a=i/60*2*pi,h=i%5!==0?.004:.018
        if(stage&&i%5)continue
        const part=r=>[r*Math.sin(a),-.13,z+r*Math.cos(a)]
        bar(part(.158-h),part(.158),i%5?.0018:.0038,193,dark,4)
        if(i%5===0)text(String(i?i/5:12),.122*Math.sin(a),-.133,z+.122*Math.cos(a),.019,dark,.03,'regular',0)
      }
      for(const [a,d,w,u] of [[5.47,.081,.0082,-.137],[1.466,.135,.0048,-.143]])
        bar([-.016*Math.sin(a),u,z-.016*Math.cos(a)],[d*Math.sin(a),u,z+d*Math.cos(a)],w,193,dark,6,true)
      // The spindle and two counterweights sit under a real transparent
      // pane. Only the red hand has the clock bit in its second UV.
      for(const [from,to,h] of [[-.042,.147,.0022],[-.046,-.024,.0052]]){
        let j
        for(const r of [from,to])for(const x of [-h,h])j=vid([x,-.15,z+r],front,202,0,4,red)
        api.quad(j-3,j-2,j-1,j)
      }
      bar([0,-.129,z],[0,-.157,z],.011,194,brass,10,true)
      screw(0,-.157,z,.005,193,dark)
      for(const a of [-1,1])for(const b of [-1,1])screw(.165*a,-.118,z+.165*b,.004,194,brass)
      for(const a of [-1,1]){
        box(.181*a,-.136,z,.012,.057,.374,194,brass)
        box(0,-.136,z+.181*a,.352,.057,.012,194,brass)
      }
      glass(0,-.162,z,.35,.35)
    })
  }
  function screen(x,y,a){
    // Borrowed light through wired glazing over the steel filing drawers.
    place(x,y,a,()=>{
      const z=1.914
      contact(0,0,z,3.83,1.027,.1,.51,true)
      box(0,-.039,z,3.83,.078,1.027,195,rubber,.361)
      for(const j of [-1,0,1]){
        panel(j*1.232,-.083,z,1.205,.958,197,[.171,.211,.176],.31)
        if(stage<2)for(let k=0;k<19;k++){
          const d=.427-.0469*k
          patch([j*1.232-.599,-.103,z+d],[1.198,0,0],[0,.025,.0364],[0,-.824,.566],
            193,k%2?times(iron,1.26):finish)
        }
      }
      for(let k=0;k<4;k++)box((k-1.5)*1.233,-.098,z,.052,.082,1.005,193,milk,.381)
      for(const d of [-1,1])box(0,-.091,z+.489*d,3.833,.104,.057,193,milk,.34)
      if(stage>=2)return
      box(0,-.124,z-.521,3.966,.20,.044,192,veneer,.328)
      for(let k=0;k<6;k++){
        const a=(k-2.5)*.622
        bar([a,-.112,z-.458],[a,-.112,z+.459],.0058,193,iron,4)
      }
      bar([-1.72,-.155,z+.463],[-1.72,-.155,z-.637],.0037,193,trim,5)
      bar([-1.72,-.155,z-.712],[-1.72,-.155,z-.634],.012,193,darkOak,8,true)
    })
  }
  function entry(){
    const t=-V-D
    contact(0,t,2.59,1.972,.202,.04,.55,true)
    box(0,t-.021,2.591,1.964,.042,.192,193,iron,.22)
    panel(0,t-.044,2.591,1.934,.167,193,[.125,.144,.123],.23)
    text('DRAWING OFFICE',-.172,t-.047,2.591,.092,milk,1.351,'regular',.084)
    panel(.552,t-.046,2.591,.003,.136,193,milk)
    text(c.drawing,.746,t-.047,2.591,.098,milk,.255,'bold')
    for(const d of [-1,1]){
      screw(.933*d,t-.047,2.592,.006)
      box(d*(c.gate-.01),t+.061,1.235,.067,.258,2.47,192,veneer,.382)
      box(d*(c.gate+.034),t-.059,1.236,.091,.036,2.471,192,veneer,.379)
    }
  }
  function jamb(){
    const a=out
    contact(a,V,2.311,2.382,.089,.073,.64,true)
    for(const d of [-1,1]){
      contact(a+d*1.104,V,1.159,.088,2.314,.056,.61,true)
      box(a+d*1.066,V+.068,1.142,.052,.208,2.284,193,finish,.271)
      box(a+d*1.111,V-.044,1.164,.106,.064,2.329,193,milk,.283)
      if(stage<2){
        box(a+d*1.075,V-.082,1.161,.019,.019,2.322,192,veneer,.289)
        box(a+d*1.142,V-.079,1.168,.021,.014,2.335,193,finish,.318)
        box(a+d*1.048,V+.019,1.13,.052,.034,2.26,193,milk,.296)
        box(a+d*1.113,V-.085,.087,.134,.027,.174,192,trim,.33)
      }
    }
    box(a,V-.052,2.314,2.329,.064,.108,193,milk,.24)
    box(a,V+.063,2.286,2.12,.189,.054,193,finish,.24)
    if(stage>=2)return
    box(a,V-.091,2.269,2.17,.019,.02,192,veneer,.26)
    box(a,V-.087,2.346,2.332,.021,.021,193,finish,.249)
    box(a,V+.078,.006,2.087,.147,.012,194,alloy,.23)
    for(let i=0;i<5;i++)flat(a,V+.025*i+.025,.013,2.065,.005,194,iron,.25)
    for(const d of [-1,1])screw(a+d*1.107,V-.085,2.307,.0057)
    const x=out+sign*1.351
    box(x,V-.049,1.017,.14,.041,.19,193,milk,20,.009)
    box(x,V-.076,1.017,.071,.023,.091,193,finish,20,.004)
    for(const d of [-1,1])screw(x,V-.071,1.017+d*.071,.0039)
  }



  function returnPassage(){
    const base=Number(c.drawing.slice(1))
    for(const j of [0,1]){
      if(!j&&p.complexity<.28)continue
      const side=j?sign:-sign
      const v=V+(j?5.33:2.41)
      // Some doors have exactly the same inventory number as the room
      // just left, even though neither one opens on the drawing office.
      const id=p.weirdness>.46?base:base+j+1
      door(out+side*c.reach,v,side*pi*.5,'B'+id)
      place(out+side*c.reach,v,side*pi*.5,()=>{
        box(.688,-.03,1.036,.115,.056,.182,193,milk,20,.009)
        box(.688,-.067,1.036,.052,.025,.072,193,finish)
        screw(.688,-.059,1.102,.0037)
        screw(.688,-.059,.97,.0037)
        panel(0,-.045,2.447,.533,.121,193,dark)
        text('SURVEY',0,-.047,2.447,.052,milk,.421,'regular',.14)
      })
    }
  }
  function planRack({x,y,w,h,cols,rows,tubes}){
    place(x,y,0,()=>{
      const u=w/2,d=.446
      contact(0,0,0,w-.066,.793,.147,.54)
      contact(0,0,0,w-.072,.788,.056,.63)
      box(0,.01,.063,w-.072,.788,.126,195,darkOak,.461)
      box(0,0,.255,w,.869,.316,192,veneer,.381)
      box(0,.396,.408+(h-.408)/2,w,.074,h-.408,195,dark,.579)
      box(0,0,h-.016,w+.019,.913,.032,192,oak,.357)
      for(const i of [-1,1])box(i*(u-.016),0,.41+(h-.41)/2,.032,.894,h-.41,192,veneer,.449)
      if(stage>1){
        panel(0,-d,h/2+.188,w-.063,h-.423,195,darkOak)
        return
      }
      const top=.427
      for(let j=0;j<rows;j++){
        const z=top+j*.188
        box(0,0,z-.009,w-.063,.892,.018,192,veneer,.418)
        panel(0,-d-.0008,z-.009,w-.061,.017,192,wood,.312)
      }
      for(let i=1;i<cols;i++){
        const u=(i-cols/2)*.238
        box(u,.003,.411+(h-.411)/2,.018,.879,h-.411,192,veneer,.412)
      }
      for(const [z,h] of [[.186,.142],[.342,.137]]){
        panel(0,-d-.003,z,w-.054,h,192,wood,.3)
        for(const offset of [-w*.31,w*.31]){
          box(offset,-d-.021,z,.154,.038,.03,194,brass)
          box(offset,-d-.043,z-.014,.151,.013,.046,194,trim)
          for(const j of [-1,1])screw(offset+.057*j,-d-.05,z-.009,.0034)
        }
        panel(0,-d-.005,z,.184,.078,194,brass)
        panel(0,-d-.007,z,.158,.055,198,paper)
        if(!stage)text(z<.2?'INDEX':'SHEETS',0,-d-.009,z,.019,dark,.145,'regular')
      }
      for(const {x,y,z,r,paper:t} of tubes){
        const shade=t>.71?[.647,.461,.219]:t<.22?[.474,.497,.428]:paper
        nearby(x,-.478,z,()=>{
          // The far end disappears into the unlit back of the cubby.
          bar([x,y,z],[x,.311,z],r,198,shade,stage?6:10,true)
          bar([x,y-.002,z],[x,y-.001,z],r*.713,195,darkOak,8,true)
          if(!stage){
            bar([x,y-.003,z],[x,y-.002,z],r*.58,195,dark,8,true)
            bar([x,y+.035,z],[x,y+.054,z],r+.0004,195,t>.61?trim:iron,8)
          }
        })
      }
    })
  }


  function flatFiles({x,y,a,rows,width:w,h,amount,stack}){
    place(x,y,a,()=>{
      const body=times(finish,.87+.201*amount)
      const side=times(body,.614)
      contact(0,0,0,w-.048,.578,.132,.52)
      contact(0,0,0,w-.047,.576,.043,.66)
      nearby(0,0,h*.54,()=>{
        box(0,.01,.063,w-.049,.566,.126,195,rubber)
        box(0,.019,h/2+.065,w,.574,h-.131,193,body)
      })
      if(stage>1){
        panel(0,-.269,h/2+.055,w-.039,h-.178,193,body)
        if(stage===2)for(let k=0;k<rows;k++)panel(0,-.276,.152+.113*k,w-.042,.012,195,rubber)
        return
      }
      box(0,.003,h-.018,w,.628,.036,193,body,.24,.003)
      panel(0,-.272,h*.5+.054,w-.021,h-.179,195,dark)
      for(const d of [-1,1]){
        box(d*(w/2-.014),-.267,h*.5+.047,.028,.098,h-.168,193,finish,.27)
        if(!stage)box(d*(w/2-.028),-.311,h*.5+.047,.003,.011,h-.18,194,alloy)
      }
      const open=amount>.57&&p.disorder>.36?Math.floor(amount*rows):null
      for(let k=0;k<rows;k++){
        const z=.183+.113*k
        const shift=k===open?.197*(amount-.32)*p.disorder:0
        const face=-.312-shift
        const shade=times(body,.883+.144*Math.sin(k*17+amount*39))
        nearby(0,face-.036,z,()=>{
          if(shift>.003){
            box(0,face+shift/2+.025,z-.042,w-.081,shift+.087,.021,193,side)
            for(const s of [-1,1])box(s*(w/2-.053),face+shift/2+.037,z,.021,shift+.066,.086,193,side)
            box(0,face+shift/2+.032,z-.011,w-.176,shift+.057,.063,198,paper)
            flat(0,face+shift/2+.031,z+.021,w-.244,.073,198,milk)
          }
          box(0,face+.015,z,w-.071,.03,.105,193,shade,2,stage?0:.0043)
          for(const d of [-1,1]){
            const u=d*w*.306
            panel(u,face-.002,z-.016,.137,.037,195,rubber)
            box(u,face-.021,z+.009,.148,.037,.018,194,alloy)
            if(!stage){
              box(u,face-.039,z-.001,.148,.012,.029,194,iron)
              for(const i of [-1,1])screw(u+.057*i,face-.046,z,.0027)
            }
          }
          panel(0,face-.006,z,.179,.048,194,brass)
          panel(0,face-.0078,z,.153,.032,198,paper)
          if(!stage)text(c.drawing+' / '+String(k+1).padStart(2,'0'),0,face-.01,z,.013,ink,.139,'regular',.078)
        })
      }
      let at=h
      for(let i=0;i<stack.length;i++){
        const [u,v,a,t,tint]=stack[i]
        const x=u+(amount-.5)*.298
        const file=tint>.42?paper:tint<.22?[.474,.355,.186]:[.412,.501,.414]
        place(x,v,a,()=>nearby(0,0,at,()=>{
          contact(0,0,at,.484,.345,.033,.45)
          box(0,0,at+t/2,.497,.347,t,198,file)
          if(!stage&&t>.016){
            box(-.244,0,at+t*.52,.012,.346,t+.002,195,trim)
            for(let k=1;k<t*96;k++)panel(0,-.1741,at+k*.009,.468,.0015,198,times(file,.64))
          }
          if(i===stack.length-1){
            flat(-.116,-.04,at+t+.0009,.137,.048,198,milk)
            flat(-.116,-.048,at+t+.0019,.112,.004,198,draftBlue)
          }
        }))
        at+=t
      }
    })
  }
  function rolledPlans(){
    bar([0,0,0],[0,0,.554],.186,193,finish,18)
    bar([0,0,.013],[0,0,.033],.191,195,iron,18)
    bar([0,0,.531],[0,0,.556],.193,194,alloy,18)
    bar([0,0,.435],[0,0,.459],.177,195,rubber,18,true)
    contact(0,0,0,.313,.313,.127,.53)
  }
  function rolls(n){
    // Each tube rests on the bottom and leans against the rolled steel
    // rim. Its radius determines the tilt. The ring cannot overlap even at
    // the highest density and the centre tube still clears all its neighbours.
    nearby(0,0,.247,rolledPlans)
    const metal=.183
    for(let i=0;i<n;i++){
      const a=i*2*pi/Math.min(6,n)+1.42*paint
      const r=.034+.008*(.5+.5*Math.sin(i*42.13+tint))
      const inner=i===6
      const b=inner?0:.102
      const h=.808+.332*(.5+.5*Math.cos(tint+i*7.9))
      const lean=inner?0:(metal-r-b-.003)/.556
      const offset=z=>[(b+lean*z)*Math.cos(a),(b+lean*z)*Math.sin(a),z]
      nearby(...offset(.81),()=>{
        const stock=i%4===0?[.68,.594,.366]:paper
        bar(offset(.434),offset(h),r,198,stock,10,true)
        bar(offset(h-.24),offset(h-.221),r+.002,195,i%3===0?red:trim,9)
        bar(offset(h),offset(h+.0017),r*.719,198,iron,10,true)
        if(!stage)bar(offset(h+.0017),offset(h+.002),r*.548,195,dark,10,true)
      })
    }
  }
  function taskLamp(enabled){
    const base=[-.698,.282,.866],a=[-.714,-.036,1.187],b=[-.431,.115,1.513]
    nearby(-.615,.18,1.176,()=>{
      bar([-.698,.282,.811],base,.107,193,iron,14,true)
      bar(base,a,.017,194,alloy)
      bar(a,b,.017,194,alloy)
      bar(b,[-.431,.115,1.433],.025,193,rubber,10)
      if(!stage){
        bar(plus(base,[.034,0,0]),plus(a,[.034,0,0]),.008,194,iron)
        bar(plus(a,[.031,0,0]),plus(b,[.031,0,0]),.008,194,iron)
        for(const v of [a,b])bar(plus(v,[-.039,0,0]),plus(v,[.049,0,0]),.028,193,dark,10,true)
        bar(plus(a,[0,.016,-.016]),[-.57,.183,1.212],.009,194,alloy)
      }
      const m=enabled?finish:chairPaint
      const cone=(r,z,t)=>[-.431+r*Math.sin(t),.115+r*Math.cos(t),z]
      for(let i=0;i<=16;i++){
        const t=i*pi/8,n=[.723*Math.sin(t),.723*Math.cos(t),.691]
        vid(cone(.145,1.329,t),n,193,0,i/16,m)
        const j=vid(cone(.065,1.419,t),n,193,1,i/16,m)
        if(i)api.quad(j-3,j-2,j-1,j)
      }
      bar(cone(0,1.418,0),cone(0,1.469,0),.065,193,m,16,true)
      bar(cone(0,1.322,0),cone(0,1.338,0),.148,194,iron,16)
      const bulb=enabled?on(times([3.11,2.088,1.071],level)):milk
      bar(cone(0,1.32,0),cone(0,1.329,0),.137,198,bulb,16,true)
      bar(cone(0,1.285,0),cone(0,1.326,0),.031,198,bulb,10,true)
    })
  }


  function swivel(x,y,a){
    place(x,y,a,()=>{
      contact(0,0,0,.39,.39,.25,.29)
      nearby(0,0,.331,()=>{
        bar([0,0,.106],[0,0,.427],.032,194,alloy,10)
        bar([0,0,.104],[0,0,.316],.049,195,rubber)
        if(stage<=1){
          for(let i=0;i<5;i++){
            const t=i*pi*.4+.41,u=.295*Math.cos(t),v=.295*Math.sin(t)
            bar([0,0,.148],[u,v,.097],.024,193,iron,6)
            bar([u,v,.095],[u,v,.051],.024,194,alloy,6)
            bar([u-.024,v,.044],[u+.024,v,.044],.044,195,rubber,8,true)
            contact(u,v,0,.05,.058,.081,.63)
          }
          box(0,-.014,.413,.264,.259,.056,193,iron)
          bar([.109,-.049,.415],[.294,-.082,.377],.009,194,alloy)
          bar([.243,-.076,.388],[.296,-.082,.377],.022,195,rubber)
        }
        box(0,0,.457,.503,.447,.06,195,dark,20,.022)
        box(0,0,.492,.518,.461,.097,195,chairPaint,20,.038)
        box(0,-.152,.428,.071,.302,.044,193,iron)
        box(0,-.288,.593,.069,.034,.369,193,iron)
      })
      nearby(0,-.273,.803,()=>{
        // Bent plywood under a padded back. Both faces and the piping
        // follow its bow rather than ending at a pair of square corners.
        const n=stage<2?14:5
        const base=(u,v,b)=>[u*(.241-.018*v),-.251+u*u*.071-.038*v+b,.644+.336*v-.027*(2*v-1)*u**6]
        for(const [d,b] of [[-1,-.027],[1,.036]]){
          for(let i=0;i<=n;i++){
            const u=2*i/n-1,r=unit([-.45*u*d,d,.143*d])
            vid(base(u,0,b),r,195,i/n,0,chairPaint)
            const j=vid(base(u,1,b),r,195,i/n,1,chairPaint)
            if(i)api.quad(j-3,j-2,j-1,j)
          }
        }
        for(const v of [0,1])for(let i=0;i<=n;i++){
          const u=2*i/n-1,r=v?up:down
          vid(base(u,v,-.027),r,195,0,i/n,chairPaint)
          const j=vid(base(u,v,.036),r,195,1,i/n,chairPaint)
          if(i)api.quad(j-3,j-2,j-1,j)
        }
        for(const d of [-1,1]){
          const a=base(d,0,-.027)
          patch(a,[0,.063,0],minus(base(d,1,-.027),a),[d,0,0],195,chairPaint)
          if(stage<2){
            bar(a,base(d,1,-.027),.005,195,dark,4)
            screw(.066*d,-.305,.704,.009)
          }
        }
        if(stage<2)box(0,-.304,.706,.184,.023,.081,193,iron,20,.012)
      })
    })
  }
  function drawingBoard(){
    // Sloping desk surface, taped print, straightedge and parallel ruler.
    const A=[-.534,-.318,.847],R=[1.046,0,0],F=[0,.663,.262]
    const N=unit(cross(R,F)),point=(x,y,h)=>plus(plus(plus(A,times(R,x)),times(F,y)),times(N,h))
    const rect=(x,y,w,d,h,m,col)=>patch(point(x,y,h),times(R,w),times(F,d),N,m,col)
    patch(A,R,F,N,192,wood,.371)
    patch(A,R,times(N,-.039),front,192,veneer)
    patch(plus(A,F),R,times(N,-.039),[0,1,0],192,veneer)
    patch(point(0,0,-.039),R,F,times(N,-1),192,veneer)
    for(const i of [0,1]){
      patch(point(i,0,0),F,times(N,-.039),[i?1:-1,0,0],192,veneer)
      box(i?.435:-.435,.247,.926,.041,.045,.243,194,iron)
    }
    rect(.061,.055,.879,.861,.004,198,paper)
    if(stage>=2)return
    for(const j of [0,1]){
      rect(.092,.092+j*.786,.826,.004,.006,198,draftBlue)
      rect(.092+j*.819,.092,.002,.783,.006,198,draftBlue)
      for(const i of [0,1])rect(.041+i*.858,.073+j*.77,.053,.041,.009,198,maple)
    }
    for(const [x,y,w,d] of [[.183,.219,.306,.007],[.183,.219,.006,.492],[.183,.711,.319,.006],
      [.509,.395,.006,.319],[.549,.337,.254,.006],[.698,.335,.006,.343],[.753,.134,.004,.727]]){
      rect(x,y,w,d,.007,198,draftBlue)
    }
    rect(.008,.279,.985,.068,.015,194,alloy)
    rect(.009,.293,.983,.004,.017,194,iron)
    rect(.003,.166,.024,.293,.021,193,rubber)
    if(!stage)for(let i=0;i<27;i++)rect(.084+i*.031,.329,.0012,.017,.017,193,iron)
  }
  function desk({x,y,a,papers,chair,rolls:n,lit}){
    place(x,y,a,()=>{
      contact(0,0,0,1.541,.734,.294,.31)
      box(0,0,.777,1.754,.902,.066,192,veneer,.316)
      flat(0,0,.811,1.732,.88,193,milk,.268)
      box(0,.307,.606,1.413,.087,.231,193,finish,.361)
      for(const d of [-1,1]){
        const x=d*.717
        box(x,0,.697,.079,.721,.103,193,finish)
        for(const b of [-1,1]){
          const y=b*.313
          bar([x,y,.054],[x,y,.681],.03,193,finish)
          if(stage>1)continue
          bar([x,y,0],[x,y,.072],.042,195,rubber)
          bar([x,y,.069],[x,y,.128],.033,194,alloy)
          contact(x,y,0,.096,.096,.092,.58)
        }
        if(stage<2)bar([x,-.32,.22],[x,.32,.22],.017,194,iron)
      }
      if(stage<2){
        box(0,-.391,.711,1.337,.092,.076,193,finish,.27)
        for(const i of [-1,0,1]){
          const x=i*.434
          panel(x,-.439,.708,.422,.061,192,veneer)
          box(x,-.459,.711,.145,.036,.023,194,alloy)
        }
      }
      drawingBoard()
      if(stage>1)return
      taskLamp(lit)
      nearby(.686,-.184,.815,()=>{
        const x=.678,y=-.188
        contact(x,y,.811,.27,.39,.042,.41)
        box(x,y,.819,.278,.383,.016,195,draftBlue)
        for(let i=0;i<papers.length;i++){
          const [u,v,a,t]=papers[i]
          const z=.827+.00123*i
          place(x+u,y+v,a,()=>{
            flat(0,0,z+.0009,.201,.291,198,t>.25?paper:maple)
            if(i===papers.length-1){
              flat(-.031,.109,z+.002,.086,.01,198,draftBlue)
              for(let j=0;j<8;j++)flat(0,.067-j*.018,z+.002,.167,.0036,198,finish)
            }
          })
        }
      })
      nearby(.688,.183,.88,()=>{
        const y=.181
        contact(.68,y,.811,.188,.243,.058,.51)
        bar([.581,y,.811+.071],[.581,y,.811+.172],.043,193,milk,12,true)
        bar([.581,y,.811],[.581,y,.811+.071],.043,193,milk,12)
        bar([.581,y,.981],[.581,y,.984],.037,195,rubber,12,true)
        for(let i=0;i<5;i++){
          const t=i*1.257,h=1.038+.043*Math.sin(i+paint)
          const x=.581+.011*Math.cos(t),v=y+.011*Math.sin(t)
          bar([x,v,.982],[x+.027*Math.cos(t),v+.021*Math.sin(t),h],.006,193,i%2?red:oak,6,true)
        }
        for(let i=0;i<2;i++){
          const x=.701+.094*i
          bar([x,y-.171,.854],[x,y+.211,.854],.043,198,paper,12,true)
          bar([x,y-.173,.854],[x,y-.172,.854],.031,198,iron,10,true)
          bar([x,y+.065,.854],[x,y+.081,.854],.044,195,trim)
        }
      })
      if(p.clutter>.074)place(sign*1.147,.133,0,()=>rolls(n))
    })
    swivel(...chair)
  }


  for(stage=0;stage<4;stage++){
    s=1/8**stage;z0=basis(s)
    if(!stage){
      for(const [x,y,R,F] of c.floors)floor(x,y,R,F)
      walls(passage);entry();returnPassage()
    }
    const border=stage?D:0
    floor(-U-border,-V-border,U+border,V+border)
    walls(shell);canopy()
    jamb();chart();door(sign*.173,V,0,'RECORDS');clock()
    screen(U-.003,0,pi/2)
    if(U>4.9&&p.complexity>.56)screen(-U+.003,0,-pi/2)
    if(c.rack)planRack(c.rack)
    for(const q of c.cases)flatFiles(q)
    for(const q of c.desks)desk(q)
    if(stage<3)plinth()
    if(stage===1||stage===2)trolley()
  }
}

