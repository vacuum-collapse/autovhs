import {portableProjector,screenDress} from './cinema-projector.js'
import {printedSurface,looseForm,worktop,pedestal,register,bulletin} from './forms.js'
import {officeStation,unpluggedJack} from './office.js'
// Three occupied-looking suites. The entry and exit doors are real discontinuities
// in the partitions. Handedness reflects the whole plan, including the props.
const up=[0,0,1],front=[0,-1,0],back=[0,1,0],pi=Math.PI
const alloy=[.23,.233,.21],black=[.036,.032,.028],ink=[.079,.077,.068]
const cream=[.64,.591,.465],paper=[.83,.8,.68],walnut=[.27,.13,.057]
const ochre=[.48,.308,.085],ruby=[.39,.039,.012]
const multiply=(a,b)=>a.map((v,i)=>v*(Array.isArray(b)?b[i]:b))
export function planPlace({kind,id,seed,security=false,extension=false,entry,sign,r,ri,wall,pillar,node,aim,depth,H,W,props}){
  const center=(r()-.5)*.88
  const X=u=>center+u*sign
  const stops=[],lights=[],practicals=[],seats=[],stations=[]
  const custom={center,sign,stops,lights,practicals,seats,stations,noAuto:true}
  const move=(u,y,R)=>node(X(u),y,R)
  const stop=(u,y,a,b,z,type)=>stops.push({x:X(u),y,atX:X(a),atY:b,z,type})
  const lamp=(u,y,e,k)=>lights.push([X(u),y,e,k||'light'])
  const object=(type,u,y,a=0)=>props.push({type,x:X(u),y,a:a*sign})
  function passage(y,u,span=1.94){
    const x=X(u),w=span/2
    wall(-W,y,x-w,y+.226)
    wall(x+w,y,W,y+.226)
    wall(x-w,y,x+w,y+.226,2.135,H)
  }
  const auditorium=kind==='assembly'
  const reverse=r()<.45
  const outbound=reverse?-1:1
  const first=auditorium?-5.91*outbound:reverse?7.06:-5.94
  // A short dogleg inside the vestibule breaks the view from the previous room.
  if(Math.abs(entry-X(first))>.44)node(entry,2.11,.82)
  move(first,2.11,.83)
  passage(4.04,first)
  lamp(first,3.54,.72)
  lamp((entry-center)*sign,1.58,.81)
  for(const u of [-8,-3.15,2.55,7.64])lamp(u,2.77,.38)
  if(security){
    // A window gives the operator a glimpse of the security desk from the
    // corridor. Both doors open onto that same corridor, on opposite sides
    // of the hatch. Look back at the second door from inside the room.
    const S=sign*outbound,loc=u=>center+u*S
    const here=(u,y,R)=>move(u*outbound,y,R)
    const partition=(a,y,b,Y,z,Z)=>wall(loc(a),y,loc(b),Y,z,Z)
    const asset=(type,u,y,a=0)=>object(type,u*outbound,y,a*outbound)
    const gate=u=>partition(u-.91,7.74,u+.91,7.96,2.14,H)
    const exitU=ri(2,5)*1.02,aisle=7.21
    custom.mirror=S
    custom.tapes=ri(0,5)
    custom.cctv={x:loc(3.19),y:8.57,z:2.39,lookX:loc(-.38),lookY:12.77,lookZ:1.04}
    partition(-5.4,7.74,-4.41,7.96)
    partition(-4.41,7.74,-1.49,7.96,0,1.014)
    partition(-4.41,7.74,-1.49,7.96,2.14,H)
    partition(-1.49,7.74,-.91,7.96)
    gate(0)
    partition(.91,7.74,3.23,7.96)
    gate(4.14)
    partition(5.05,7.74,5.45,7.96)
    for(const dir of [-1,1])partition(dir*5.22,7.96,dir*5.45,15.17)
    partition(-5.45,15.17,5.45,15.43)
    partition(-7.56,4.27,-7.76,15.43)
    partition(8.86,4.27,9.12,depth-.22)
    here(-5.91,5.97,.83)
    here(0,5.97,1.06)
    here(0,12.67,.12)
    stop(0,12.67,0,14.09,1.38,'surveillance')
    here(2.06,10.63,.22)
    stop(2.06*outbound,10.63,3.19*outbound,8.57,2.39,'camera')
    here(4.14,9.44,.78)
    here(4.14,5.96,.97)
    here(aisle,5.96,1.23)
    here(aisle,24.21,1.33)
    here(exitU,24.21,.86)
    here(exitU,26.91)
    passage(17.27,aisle*outbound,2.29)
    partition(5.77,17.51,5.99,22.64)
    partition(3.46,17.5,3.67,21.88)
    partition(.11,17.52,.38,23.27)
    asset('chair',-1.1,12.86,.52+r()*.29)
    // On a late visit the recording predates the chair being pulled out.
    // The operator passes the actual chair before seeing it at the desk.
    if(id>=20){
      const chair=props.at(-1)
      custom.tuckedChair=[chair.x,chair.y,loc(-.08)-chair.x,13.61-chair.y]
    }
    asset('desk',-3.04,8.51,pi)
    asset('files',-4.68,12.42,-pi/2)
    asset('files',-4.68,13.07,-pi/2)
    asset('boxes',-3.41,14.57,.14)
    asset('fan',3.83,13.88,.47)
    asset('cart',4.72,21.21,.12)
    asset('boxes',1.45,18.27,.05)
    asset('boxes',1.56,19.01,-.02)
    for(const [u,y,power] of [[-5.77,5.62,.62],[-1.95,6.14,.59],[4.62,5.62,.73],
      [7.03,7.47,.72],[-2.8,9.93,.7],[2.43,9.54,.56],[-1.62,12.84,.56],
      [3.91,13.69,.32],[7.25,12.61,.71],[7.11,15.31,.42],[7.04,19.48,.78],
      [4.23,20.72,.46],[7.16,22.72,.68],[2.73,23.78,.74],[exitU,26.82,.78]]){
      lamp(u*outbound,y,power)
    }
    lamp(.53,13.55,0,'dead')
    lamp(-3.9*outbound,13.92,0,'vent')
    practicals.push([loc(0),13.97,1.36,.129,.45,1.2,1.07,.3,.22],
      [loc(-3.04)+.43,8.39,1.032,.114,1.12,.93,.6])
    return {exit:loc(exitU),door:2.16,custom}
  }
  if(auditorium){
    const aisle=5.91*outbound,side=ri(0,1)?-1:1
    const direction=r()<.68?1:-1
    const exit=X(-outbound*(3.55+r()*1.34))
    const rows=ri(5,6),places=ri(5,6)
    // An unoccupied seat has been taken up to the front, facing the audience.
    for(let i=0;i<rows;i++)for(let j=0;j<places;j++)for(const p of [-1,1]){
      if(r()<.052&&i>0&&i<rows-1)continue
      const angle=(r()-.5)*(r()<.102?.95:.092)
      const u=p*(1.68+j*.607)+(r()-.5)*.054
      const y=9.68+i*5.42/(rows-1)+(r()-.5)*.128
      seats.push({u,y,a:angle,shade:r()})
    }
    const turn=direction===1?1.12:-1.12
    move(first,7.46,1.04)
    move(-1.64*outbound,7.46,.65)
    stop(-1.67*outbound,7.46,0,8.68,1.29,'projector')
    move(turn*.72,7.46,.55)
    move(turn*.72,10.08,1.22)
    move(.15*side,13.83)
    move(0,16.18,.24)
    stop(0,16.18,0,20.08,1.44,'screen')
    move(.07,17.1,.42)
    move(aisle,17.1,1.28)
    move(aisle,23.72,.95)
    node(exit,23.72,.93)
    node(exit,26.99)
    passage(20.25,aisle,2.08)
    for(const p of [-1,1]){
      wall(X(7.21*p),4.266,X(7.47*p),20.25)
      wall(X(2.17*p),21.57,X(2.38*p),22.28)
      wall(X(1.35*p),24.98,X(1.64*p),depth-.24)
      lamp(p*1.98,7.56,.54)
      lamp(p*4.85,12.76,.46)
      lamp(p*5.96,9.18,0,'vent')
      lamp(p*2.7,14.55,0,'dead')
      lamp(p*5.92,16.56,.31)
      lamp(p*3.57,23.59,.66)
    }
    object('chair',-2.27,18.75,pi-.16)
    object('files',3.24,21.03)
    object('boxes',-1.11,21.24)
    object('boxes',-4.1,21.11)
    aim(X(-2.27),18.75)
    lamp(aisle,19.41,.4)
    lamp(-2.2,18.87,.33)
    lamp(0,11.02,0,'dead')
    lamp(-4.2*outbound,26.31,.74)
    lamp(4.4*outbound,26.16,.5)
    practicals.push([X(0),19.69,1.51,.44,.63,.94,1.06,1.04,.81],
      [X(0),8.83,1.29,.047,1.22,1.03,.65,.14,.12])
    return {exit,door:2.28,custom}
  }
  // Facing pairs of cubicles, each bank separated by a cross aisle. The
  // ringing phone is stranded down a third, blind aisle between two banks.
  const into=reverse?1.14:.61,away=reverse?.61:1.14
  const escape=reverse?-5.94:7.06
  const exit=X(-outbound*(5.75-.61*r()))
  const crossY=9.53+(r()-.5)*.51,backY=19.9+(r()-.5)*.53
  move(first,crossY,1.03)
  custom.passBy=id>12&&r()<.63&&!extension
  if(custom.passBy){
    // Already followed this call once. Listen from the cross aisle.
    move(into,crossY)
    stop(into,crossY,.87,16.1,.94,'distant')
  }else{
    move(into,crossY,.65)
    move(into,10.45,.42)
    stop(into,10.45,.87,16.1,.942,'ring')
    move(into,14.98,.17)
    stop(into,14.98,.87,16.1,.94,'phone')
    move(away,15,.19)
    move(away,crossY,.72)
  }
  move(escape,crossY,.92)
  // Rarely turn down one short, empty bay on the way out. Select this
  // independently so an ordinary return keeps its old lighting and props.
  const call=Math.imul(seed+31*id,0x684d51f3)>>>0
  if(extension||id>12&&!custom.passBy&&call<0x6a000000){
    const row=reverse?-8.88:9.98,side=-outbound
    const centre=10.61+((call&16)?1.5:2.5)*1.998
    const y=centre-.173*side*sign,stand=row+1.328*side
    custom.extension={side:side*sign,row,centre}
    move(escape,y-.19,.76)
    move(stand,y,.109)
    stop(stand,y,row+.421*side,y,1.056,'extension')
    move(escape,y+.251,.77)
  }
  move(escape,backY,1.04)
  move(first,backY,1.06)
  move(first,23.45,1.06)
  move((exit-center)*sign,24.47,.61)
  node(exit,26.67)
  passage(25.38,(exit-center)*sign,2.04)
  wall(X(-.93),16.7,X(2.55),16.96)
  // High enough for a narrow opening to frame the red handset. The light
  // and message lens can be seen as soon as the operator turns the corner.
  const phone={type:'phone',x:X(.87),y:16.1,a:0,onHook:true}
  props.push(phone)
  custom.phone=phone
  practicals.push([phone.x,15.72,1.832,.26,1.19,.875,.62,.22,.11])
  lamp(.87,15.93,1.17)
  lamp(.87,11.25,0,'dead')
  for(const u of [-8.88,-2.43,4.19,9.98])for(const [a,n] of [[4.64,2],[10.61,4],[21.04,2]]){
    const side=-Math.sign(u)
    const count=n
    const size=n===4?1.998:1.814
    const height=1.55+r()*.265
    const fabric=ri(0,2)
    // The central banks face onto the phone aisle. The outer two rows
    // look across the perimeter walk towards the blank partition backs.
    for(let k=0;k<count;k++){
      const y=a+(k+.5)*size
      stations.push({u,y,side,height,size,fabric,last:k===count-1,
        screen:r()<.52,lit:r()<.18,empty:r()<.19,angle:(r()-.5)*.52,
        papers:ri(0,3),files:ri(1,6),shade:r()})
      if(custom.extension?.row===u&&Math.abs(custom.extension.centre-y)<.001)
        Object.assign(stations.at(-1),{lit:true,screen:true,empty:true,extension:true})
    }
    lamp(u,a+1.53,.61+r()*.3)
    if(n===4){const alive=r()>.36;lamp(u,a+5.73,alive?.87:0,alive?'light':'vent')}
  }
  for(const [u,y] of [[-5.8,6.11],[-5.8,14.18],[-5.8,19.96],[7.09,9.23],[7.09,17.26],[-5.82,23.67],[-5.52*outbound,27.7],[-2.3,9.56],[2.28,19.81],[3.47,26.7]]){
    lamp(u,y,.54+r()*.48)
  }
  for(const u of [-4.33,6.26]){
    lamp(u,13.54,0,'vent')
    lamp(u,22.64,0,'dead')
  }
  object('copier',.83,17.78,pi)
  object('boxes',-.54,17.62)
  object('files',2.08,17.61,pi)
  object('files',.28,5.23)
  object('files',1.11,5.2)
  object('boxes',.6,6.28)
  object('copier',.69,23.13)
  object('desk',3.45*outbound,26.23,pi)
  aim(X(.83),17.78)
  return {exit,door:2.24,custom}
}

// All materials below use the same direct and reflected light probes as
// the adjoining room. A local frame lets the worker turn whole desks,
// their contents and the corresponding floor shadows in one operation.
function stationFrame(api,x,y,a=0){
  const co=Math.cos(a),si=Math.sin(a)
  const n=([u,v,w])=>[u*co+v*si,v*co-u*si,w]
  const at=(u,v,w)=>[x+u*co+v*si,y+v*co-u*si,w]
  const d=api.light(x,y,.91,up),e=api.light(x,y,1.31,n(front))
  const L=d.map((q,i)=>.54*q+.39*e[i]+.024)
  if(d.banks)L.banks=d.banks.map((v,i)=>(.54*d[1]*v+.39*e[1]*e.banks[i])/L[1])
  function dye(c,m,k=1){
    if(m===21||m===51||m===50)return c
    const l=multiply(multiply(c,L),k)
    if(m>=429)l.banks=L.banks
    return l
  }
  function block(u,v,z,w,h,b,col,m=20,fine=false){
    // Dimensions are width, depth, then height from the base.
    if(fine){
      api.rounded([u,v,z+b*.5],[w*.5,h*.5,b*.5],Math.min(.019,b*.25),q=>at(...q),n,m,
        (normal,p)=>dye(col,m,.83+.27*normal[2]-.1*normal[1]))
    }else{
      const p=at(u-w*.5,v-h*.5,z),q=at(u+w*.5,v+h*.5,z+b)
      api.box(Math.min(p[0],q[0]),Math.min(p[1],q[1]),z,Math.max(p[0],q[0]),Math.max(p[1],q[1]),z+b,m,9,dye(col,m))
    }
  }
  function rod(a,b,w,c=alloy,m=20,k=7){
    api.tube(at(...a),at(...b),w,m,dye(c,m),k)
  }
  function face(p,u,v,norm,c,m=20){
    api.face(at(...p),n(u),n(v),n(norm),m,12,dye(c,m))
  }
  function shadow(u,v,w,d,h=.003){
    face([u-w*.5,v-d*.5,h],[w,0,0],[0,d,0],up,ink,15)
  }
  const print=printedSurface(api,at,n,dye)
  const page=(u,v,z,a,c,form)=>looseForm(print,u,v,z,a,c,form)
  return {at,block,rod,face,shadow,page,print}
}

// Thin pressed plywood, vinyl inserts, chrome supports and rubber shoes.
// Chairs in the distant rows share their manufacturing profile with the
// office seats. The reversed arrangement at the front uses the hero chair.
function stackSeat(api,x,y,a,col,shade){
  const {block,rod,face,shadow}=stationFrame(api,x,y,a)
  const pad=multiply(col,.82+.37*shade)
  shadow(0,0,.81,.82)
  block(0,0,.389,.476,.444,.066,pad,30,true)
  block(0,-.232,.572,.466,.051,.285,pad,30,true)
  for(const s of [-1,1]){
    rod([s*.186,-.177,.397],[s*.188,-.263,.822],.0116,cream,11,7)
    for(const b of [-1,1]){
      const foot=[s*.227,b*.234,.002]
      rod(foot,[s*.192,b*.164,.406],.012,cream,11)
      rod(foot,[s*.224,b*.226,.048],.0151,black,12)
      shadow(foot[0],foot[1],.165,.17)
    }
    rod([s*.193,-.17,.392],[s*.193,.176,.392],.012,ink)
    rod([s*.151,-.201,.73],[s*.151,-.27,.73],.0068,cream,11)
  }
  face([-.119,-.258,.627],[.093,0,0],[0,0,.028],front,multiply(cream,.57))
}

function portableCart(api,x,y,side){
  const {block,rod,shadow,page}=stationFrame(api,x,y)
  const chrome=[.67,.66,.59]
  shadow(0,0,1.21,.99)
  for(const s of [-1,1])for(const k of [-1,1]){
    block(s*.291,k*.21,.083,.032,.031,1.007,alloy,40)
    rod([s*.29-.019,k*.213,.05],[s*.29+.019,k*.213,.05],.046,ink,12,10)
    block(s*.29,k*.213,.067,.054,.044,.036,chrome,40)
    shadow(s*.29,k*.213,.206,.205)
    for(const z of [.163,.568,1.057])rod([s*.29,k*.199,z],[s*.29,k*.23,z],.0054,chrome,11,8)
  }
  for(const z of [.132,.536,1.028]){
    block(0,0,z,.628,.471,.046,ink,40,true)
    block(0,-.235,z+.039,.622,.007,.011,alloy)
  }
  portableProjector(api,x,y,side)
  for(let i=0;i<3;i++)page(-.127+.022*i,-.023,.181+.002*i,.26*i)
  let last=[-.144*side,-.171,1.116]
  for(let i=1;i<=21;i++){
    const t=i/21,c=[(-.144-.232*t-.069*Math.sin(t*5.77))*side,-.171-.109*Math.sin(pi*t),1.116-1.11*t]
    rod(last,c,.0058,ink,12);last=c
  }
  for(let i=1;i<=18;i++){
    const t=i/18,c=[(-.341-.113*t-.054*Math.sin(7.7*t))*side,-.171+.587*t,.0063]
    rod(last,c,.0058,ink,12);last=c
  }
  block(-.485*side,last[1],.002,.137,.116,.005,alloy,43)
  block(-.495*side,last[1],.008,.065,.052,.033,black)
  shadow(-.482*side,last[1],.244,.228)
}

// The cloth hangs clear of the wall. A folded masking curtain at each
// side catches the reflected light, with metal pole, end caps and drawcord.
function projectorWall(api,x){
  const {face,block,rod}=stationFrame(api,x,20.08)
  block(0,.032,.386,2.788,.047,2.114,black,20)
  face([-1.28,0,.48],[2.56,0,0],[0,0,1.92],front,[1,1,1],50)
  block(0,.04,2.496,2.94,.131,.104,alloy,40,true)
  rod([-1.421,.028,.388],[1.421,.028,.388],.021,ink,40,12)
  rod([1.51,.032,2.56],[1.51,.032,.63],.0024,cream)
  block(1.51,.032,.566,.023,.022,.069,ink,40)
  screenDress(api,x,20.08)
}

function cubicle(api,x,q,sign,profile,level){
  const {u,y,side,height:h,size,fabric,last,screen,lit,empty,angle,papers,files,shade}=q
  const a=-side*sign*pi/2
  const frame=stationFrame(api,x,y,a)
  const {at,block,shadow,page}=frame
  const textile=[[.307,.294,.209],[.206,.307,.292],[.29,.237,.219]][fabric]
  const felt=multiply(textile,.86+.18*shade)
  const w=size-.012
  block(0,0,.058,w,.064,h-.079,felt,30)
  block(0,0,0,w,.079,.077,ink,40)
  block(0,0,h-.031,w,.078,.031,alloy,40)
  shadow(0,0,w*1.34,.174)
  // One shared acoustic divider between neighbours, and end trims.
  for(const edge of last?[-1,1]:[-1]){
    const b=-Math.sin(a)*edge*size*.5
    block(b,-.742,.074,.061,1.428,h-.105,felt,30)
    block(b,-.742,.028,.069,1.43,.059,alloy,40)
    block(b,-.742,h-.028,.076,1.459,.034,alloy,40)
    block(b,-1.453,.029,.074,.043,h-.036,alloy,40)
    block(b,-.001,.014,.077,.081,h-.019,alloy,40)
    shadow(b,-.75,.302,1.65)
  }
  worktop(frame,w)
  block(.51,-.359,.041,.378,.548,.656,alloy,40)
  block(-.71,-.395,.007,.044,.548,.685,ink,40)
  shadow(.449,-.362,.96,1.19)
  shadow(-.55,-.39,1.07,1.08)
  pedestal(frame)
  if(!empty){
    const C=at(-.048,-1.047-.053*shade,0)
    stackSeat(api,C[0],C[1],a+angle,[.128,.158,.131],shade)
  }
  if(screen){
    const [sx,sy]=at(-.173,-.454,.732)
    officeStation(api,sx,sy,.732,a,{lit,level,age:profile.age,shade,
      disorder:profile.disorder,extension:q.extension})
  }
  const clutter=profile.clutter??.5,disorder=profile.disorder??.48
  const spread=disorder*1.32
  const count=Math.floor(papers*Math.min(1,clutter*3.1)+.46)
  for(let i=0;i<count;i++){
    const u=screen?.449:.201
    page(u+i*.043*spread,-.479+.032*i*spread,.7329+i*.0008,(angle+.163*i)*spread,
      undefined,q.extension&&i===count-1?0:undefined)
  }
  if(!screen||shade>.4){
    const stocked=Math.floor(files*Math.min(1,clutter*3.1)+.46)
    register(frame,stocked,shade,disorder)
  }
  if((shade>.32&&clutter>.087)||q.extension)bulletin(frame,shade,disorder,q.extension)
}

// The glass has its own normals and image UVs. Four cold sets flank
// one powered CRT so there is only one possible source of the picture.
function securityRack(api,room){
  const {center,cctv,tapes}=room.custom
  const {at,block,rod,page,shadow}=stationFrame(api,center,14.09)
  const enamel=[.136,.135,.117],charcoal=[.055,.058,.052]
  shadow(0,.27,4.2,1.94)
  for(const s of [-1,1]){
    block(1.33*s,.25,0,.425,.77,.033,ink,40)
    block(1.33*s,.23,.012,.458,.82,.735,walnut,29,true)
    block(1.33*s,-.185,.043,.402,.022,.67,black,12)
    for(let i=0;i<3;i++){
      const z=.049+.22*i
      block(1.33*s,-.201,z,.39,.021,.206,walnut,29)
      block(1.33*s,-.221,z+.137,.117,.021,.016,alloy,43)
    }
  }
  block(0,.526,.18,2.29,.061,.55,walnut,29)
  block(0,.124,.737,3.21,1.059,.063,walnut,29,true)
  block(0,.124,.798,3.208,1.051,.012,cream,44)
  block(0,-.405,.78,3.19,.01,.006,alloy,43)
  block(0,.258,.81,2.28,.523,.065,charcoal,40,true)
  // VCR with a tape sitting in the mouth of the loading mechanism.
  block(0,.235,.875,.734,.45,.124,ink,40,true)
  block(-.135,-.001,.907,.338,.031,.067,black,12)
  block(-.135,-.023,.918,.301,.103,.038,charcoal,40)
  block(-.135,-.076,.923,.241,.002,.025,paper)
  for(let i=0;i<6;i++)block(.131+i*.037,-.004,.893,.027,.02,.018,alloy,40)
  block(.228,.004,.942,.178,.017,.041,black,12)
  block(.267,-.006,.951,.057,.003,.012,[2.78,.061,.015],21)
  for(let i=0;i<4;i++)block(.159+.019*i,-.005,.955,.011,.004,.006,[.11,1.13,.77],21)
  function monitor(x,z,w,h,live){
    const W=w+2*h*.126,H=h*1.41
    const base=z-h*.814
    block(x,.231,base,W,.442,H,enamel,40,true)
    block(x,.035,base+.008,W-.008,.095,H-.016,live?cream:ink,33,true)
    block(x,-.013,z-h*.549,w+h*.106,.018,h*1.1,black,12,true)
    const dark=api.light(center+x,14.058,z,front).map((q,i)=>q*[.023,.041,.046][i])
    const steps=live?28:12
    for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
      const u=i*2/steps-1,v=j*2/steps-1,q=Math.max(Math.abs(u),Math.abs(v))
      const k=q/Math.max(.0001,(u**10+v**10)**.1),a=k*u,b=k*v
      const glass=-.023-h*(.081-.042*a*a-.034*b*b)
      const idx=api.vert(at(x+a*w*.5,glass,z+b*h*.5),[.13*a,-1,.136*b],
        live?27:32,.5+.5*a,.5+.5*b,live?[.68,1.2,1.02]:dark)
      if(i&&j)api.quad(idx-steps-2,idx-steps-1,idx-1,idx)
    }
    block(x,-.015,base+h*.065,w,.016,h*.154,ink,40)
    for(let i=0;i<3;i++){
      const a=x+w*(.17+.083*i)
      rod([a,-.012,base+h*.141],[a,-.041,base+h*.141],h*.049,alloy,43,14)
      block(a,-.042,base+h*.14,.005,.006,h*.031,paper)
    }
    for(let i=0;i<(live?15:8);i++)block(x-w*.444+i*.014,-.025,base+h*.104,.005,.009,h*.077,black,12)
    block(x+w*.444,-.026,base+h*.127,.013,.007,.01,live?[.13,1.63,.37]:black,live?21:12)
  }
  monitor(0,1.396,.648,.487,true)
  for(const s of [-1,1]){
    for(let j=0;j<2;j++)monitor(s*.695,1.093+j*.39,.359,.268,false)
    block(s*.695,.251,1.252,.467,.509,.014,alloy,40)
    for(let i=0;i<2;i++)block(s*.695+.191*(2*i-1),.259,1.251,.037,.365,.019,black,12)
    // Each set has a small piece of cream channel tape on its upper corner.
    for(const z of [1.209,1.599])block(s*.695-.124,-.023,z+.022,.057,.002,.013,paper)
    rod([s*.551,.431,1.461],[s*.549,.593,1.405],.011,black,12)
    rod([s*.549,.593,1.405],[s*.559,.69,.041],.011,black,12)
  }
  // Selector matrix and the remains of the last shift's log.
  block(.254,-.241,.811,.542,.212,.042,ink,40,true)
  for(let i=0;i<11;i++)for(let j=0;j<3;j++)
    block(.041+i*.043,-.313+j*.051,.853,.034,.036,.014,
      i===10?ruby:i===tapes&&j===2?[.06,1.45,.7]:cream,i===tapes&&j===2?21:33)
  page(-.293,-.218,.812,.14)
  rod([-.224,-.356,.818],[-.113,-.202,.818],.005,ruby)
  for(let i=0;i<7+tapes;i++){
    const u=-1.553+.035*i
    block(u,.165,.81,.034,.134,.211,ink,40)
    block(u,.097,.833,.027,.004,.155,i===tapes?ochre:paper)
    for(let j=0;j<2;j++)block(u,.094,.917+j*.056,.015,.003,.004,alloy)
  }
  // The feed uses the optical axis of this camera beside the second door.
  mountedCamera(api,cctv)
}

function mountedCamera(api,q){
  const F=[q.lookX-q.x,q.lookY-q.y,q.lookZ-q.z]
  const unit=v=>multiply(v,1/Math.hypot(...v))
  const f=unit(F),r=unit([f[1],-f[0],0]),u=[r[1]*f[2],-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]
  const dir=([a,b,c])=>r.map((v,i)=>a*v+b*f[i]+c*u[i])
  const p=v=>dir(v).map((value,i)=>value+[q.x,q.y,q.z][i])
  const shade=api.light(q.x,q.y,q.z,up).map(k=>.19+.83*k)
  const wire=multiply(ink,shade),body=multiply(cream,shade)
  // Turn the stepped alloy collar and inset objective around the optical
  // axis. The lens sits behind the front rim, clear of the CCTV viewpoint.
  function ring(a,b,c,m){
    for(let i=0;i<=24;i++){
      const t=2*pi*i/24,x=Math.cos(t),z=Math.sin(t)
      const normal=dir(unit([x*(b[1]-a[1]),a[0]-b[0],z*(b[1]-a[1])]))
      for(const [j,[radius,depth]] of [a,b].entries()){
        const k=api.vert(p([radius*x,depth,radius*z]),normal,m,i/24,j,c)
        if(i&&j)api.quad(k-3,k-2,k-1,k)
      }
    }
  }
  const block=(center,size,c,m=40)=>api.rounded(center,multiply(size,.5),.008,p,dir,m,n=>multiply(c,.86+.22*dir(n)[2]))
  block([0,-.279,0],[.231,.319,.184],body,33)
  block([0,-.133,0],[.218,.043,.17],wire)
  block([0,-.241,.098],[.254,.408,.021],body)
  for(const side of [-1,1])for(let i=0;i<9;i++)
    block([side*.116,-.293-i*.014,.031],[.003,.006,.064],wire,12)
  const steel=multiply(alloy,shade),glass=[.018,.034,.067]
  ring([.071,-.129],[.071,-.077],wire,40)
  ring([.071,-.077],[.075,-.061],steel,43)
  ring([.075,-.061],[.063,-.059],steel,43)
  ring([.063,-.059],[.063,-.026],wire,12)
  ring([.063,-.026],[.068,-.016],wire,40)
  ring([.068,-.016],[.053,-.016],wire,40)
  ring([.053,-.016],[.048,-.043],wire,12)
  ring([.048,-.043],[.022,-.033],glass,32)
  ring([.022,-.033],[0,-.031],multiply(glass,.29),32)
  api.face(p([.072,-.108,.039]),multiply(r,.017),multiply(u,.013),f,21,1,[3.4,.046,.023])
  const mount=p([0,-.294,.096]),plate=[mount[0],mount[1],2.722]
  api.tube(mount,plate,.025,43,body,12)
  api.tube(plate,[...plate.slice(0,2),2.759],.103,40,body,16)
  const tail=p([0,-.426,.009])
  let last=tail
  for(let i=1;i<=12;i++){
    const t=i/12
    const end=[tail[0]+t*(plate[0]-tail[0]+.072),tail[1]+(plate[1]-tail[1])*t-.14*Math.sin(pi*t),tail[2]+(plate[2]-tail[2])*t-.15*Math.sin(pi*t)]
    api.tube(last,end,.008,12,wire,6)
    last=end
  }
}

// The same cream spine labels recur in the corridor. Only the exposed
// end of a packed run needs a side panel. Each tape is 21 cm tall.
function tapeArchive(api,room){
  const {center,mirror,tapes}=room.custom
  const bone=[.596,.574,.441]
  for(const [x,y] of [[5.47,9.37],[5.47,10.64],[5.47,13.13],[5.47,14.4],[6.01,18.48],[6.01,19.75]]){
    const {block,face,shadow}=stationFrame(api,center+mirror*(x+.152),y,-mirror*pi*.5)
    shadow(0,0,1.64,.8)
    block(0,.134,.016,1.216,.025,2.184,ink,40)
    for(const s of [-1,1]){
      block(s*.6,0,.001,.038,.303,2.209,alloy,40)
      block(s*.6,-.157,.006,.029,.018,2.209,cream,40)
    }
    for(let i=0;i<8;i++){
      const z=.089+i*.294
      block(0,0,z,1.183,.318,.03,alloy,40)
      block(.42,-.16,z+.002,.17,.004,.024,paper)
      if(i===7)break
      const n=(tapes+i+Math.round(y*8))%7
      for(let j=0;j<25;j++){
        if(n===4&&j>=17||n===6&&j<13)continue
        const u=(j-12)*.045,frontY=-.109-.009*Math.sin(j*39+y+i),h=z+.03
        face([u-.021,frontY,h],[.042,0,0],[0,0,.214],front,j===3&&n===2?ochre:ink,40)
        face([u-.014,frontY-.001,h+.017],[.028,0,0],[0,0,.178],front,(n+j)%8?bone:paper)
        face([u-.014,frontY-.002,h+.144],[.028,0,0],[0,0,.019],front,n%2?ruby:alloy)
        face([u-.021,frontY,h+.214],[.042,0,0],[0,.128,0],up,ink)
        if(j===0||j===24||n===4&&j===16||n===6&&j===13){
          const side=j<1||j===13?-1:1
          face([u+side*.021,frontY,h],[0,.128,0],[0,0,.214],[side,0,0],ink)
        }
      }
    }
  }
}

function securityBooth(api,room){
  const {center,mirror}=room.custom
  const X=u=>center+mirror*u
  const hatch=stationFrame(api,X(-2.95),7.85)
  for(const u of [-1.46,0,1.46])hatch.block(u,0,1.008,.055,.28,1.146,alloy,40)
  hatch.block(0,0,.974,3.08,.405,.085,walnut,29,true)
  hatch.block(0,0,2.107,3.028,.273,.074,ink,40)
  for(let i=0;i<5;i++){
    const z=2.066-i*.043
    hatch.block(0,-.066,z,2.89,.145,.018,cream,40)
  }
  for(const u of [0,4.14]){
    const trim=stationFrame(api,X(u),7.85)
    for(const s of [-1,1])trim.block(s*.91,0,.002,.081,.271,2.147,alloy,40)
    trim.block(0,0,2.087,1.901,.271,.077,alloy,40)
    trim.block(0,0,.001,1.766,.294,.009,alloy,43)
  }
  securityRack(api,room)
  tapeArchive(api,room)
}

// Spend the keycap and drive-bay geometry on the desks visible from
// the actual walk. The dividers screen out views from adjacent bays.
function stationDetail(room){
  const {center,sign,stations}=room.custom
  const rank=[]
  for(const q of stations)if(q.screen){
    const side=q.side*sign,x=center+q.u*sign+side*.454,y=q.y-.173*side
    let best=Infinity
    for(let i=1;i<room.path.length;i++){
      const a=room.path[i-1],b=room.path[i],dx=b.x-a.x,dy=b.y-a.y
      const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy+.000001)))
      const d=(a.x+t*dx-x)*side,u=Math.abs(a.y+t*dy-y)
      if(d<.38||u>(q.size*.5-.147)*Math.max(1,d))continue
      best=Math.min(best,Math.hypot(d,u)+.41*u-.51*q.lit-.13*q.empty)
    }
    rank.push({q,best:q.extension?-1:best})
  }
  rank.sort((a,b)=>a.best-b.best)
  return new Map(rank.map(({q,best},i)=>[q,best>9?0:i<3?2:i<9?1:0]))
}

export function buildPlace(room,api){
  if(room.custom.cctv)return securityBooth(api,room)
  const {center,sign,seats,stations,phone}=room.custom
  const X=u=>center+sign*u
  if(room.kind==='assembly'){
    projectorWall(api,center)
    portableCart(api,center,8.68,Math.sign(room.custom.stops[0].x-center))
    for(const seat of seats){
      const {u,y,a,shade}=seat
      stackSeat(api,X(u),y,a*sign,shade<.064?[.23,.139,.047]:[.294,.047,.021],shade)
    }
    const {page}=stationFrame(api,center,12.1)
    for(let j=0;j<5;j++)page(.36*Math.cos(j*2.9),j*.281,.003+j*.0006,j*.32)
  }else{
    const detail=stationDetail(room)
    for(const q of stations)cubicle(api,X(q.u),q,sign,room.profile,detail.get(q))
    const {shadow,page}=stationFrame(api,phone.x,phone.y)
    shadow(0,0,.96,.936)
    for(let i=0;i<3;i++)page(-.383-.163*i,-.232+.14*i,.003+i*.0007,.36*i,multiply(paper,.638))
    unpluggedJack(api,phone.x,phone.y)
  }
}
