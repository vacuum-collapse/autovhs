import {workshop} from './library-craft.js'

// Coordinates are measured from the finished wall at floor height. The
// audio source follows the earpiece on either style, including side walls.
export function phoneReceiver(x,y,z,nx,ny,type='shelf'){
  const [u,d,h]=type==='dial'?[.093,.165,1.392]:[-.138,.283,1.378]
  return {x:x+nx*d-ny*u,y:y+ny*d+nx*u,z:z+h}
}

// The two housings share the mould maker's handset and plated cable, but
// have different cradles, dials and footprints. No prebuilt mesh or image.
const {sin,cos,hypot,max,min,PI,atan2,exp}=Math
const black=[.013,.014,.014],coal=[.038,.039,.037],alloy=[.964,.951,.847]
const cream=[.688,.632,.524],paper=[.83,.819,.736],steel=[.518,.537,.542]
const gold=[.916,.323,.012],navy=[.024,.066,.148],red=[.592,.032,.053]
const both=[-1,1]
const regular={font:'regular'}
const top=[0,0,1]

// Elliptical sections carry the brow of the hook and both capsules.
// The outer edge rises slightly at the grip and flares at the mouth.
function handset(g,u,d,z,detail,old=false){
  const n=detail?16:10
  const rows=[
    [-.213,-.004,0,.001],[-.212,-.002,.021,.014],[-.209,.001,.027,.02],
    [-.201,.004,.031,.023],[-.184,.007,.033,.024],[-.157,.01,.03,.021],
    [-.146,.017,.024,.016],[-.134,.024,.019,.013],[-.118,.026,.016,.013],
    [-.079,.024,.016,.012],[-.057,.018,.018,.013],[-.043,.014,.022,.015],
    [-.032,.009,.029,.022],[-.013,.004,.033,.024],[.005,.002,.033,.024],
    [.018,.001,.031,.022],[.027,-.001,.028,.018],[.032,-.002,.023,.013],[.033,-.003,0,.001]]
  const hue=old?[.056,.045,.036]:[.038,.042,.044]
  // Build every section off the centre curve, with the cap normal taken
  // from the actual ring spacing. This keeps highlights off the seams.
  const key=g.lit([u,-d-.022,z],top,hue)
  for(let i=0;i<rows.length;i++){
    const [h,o,w,v]=rows[i],a=rows[max(i-1,0)],b=rows[min(i+1,rows.length-1)]
    for(let j=0;j<=n;j++){
      const t=2*PI*j/n,c=cos(t),s=sin(t),X=c*.71,Y=-s
      const Z=-(X*(b[2]-a[2])*c-Y*(b[1]-a[1]+(b[3]-a[3])*s))/(b[0]-a[0])
      const r=hypot(X,Y,Z),N=[X/r,Y/r,Z/r]
      const L=key.map(k=>k*max(.16,.67+.78*N[2]-.31*N[1]+(absRing(c)?.77:0)+.29*max(0,N[1])))
      const id=g.vertex([u+w*c,-d-o-v*s,z+h],N,20,j/n,i/rows.length,hue,1,L)
      if(i&&j)g.api.quad(id-n-2,id-n-1,id-1,id)
    }
  }
  function absRing(c){return c>.953||c<-.953}
  // The earpiece sits in a pressed steel fork. A hairline on the
  // moulding and an externally clamped boot reveal its wall thickness.
  for(const s of both){
    g.block(u+s*.029,-d+.011,z-.008,.009,.037,.046,steel,43,.002)
    g.block(u+s*.028,-d-.004,z-.021,.011,.014,.017,black,20)
  }
  const boot=[u,-d,z-.211]
  g.rod(boot,[u,-d-.002,z-.233],.0084,black,20,10)
  g.rod([u,-d-.001,z-.225],[u,-d-.002,z-.231],.0088,alloy,43,10)
  if(detail){
    g.rod([u-.016,-d-.022,z+.012],[u+.016,-d-.022,z+.012],.00078,coal,20,5)
    for(let k=0;k<4;k++)g.disc(u,-d-.032,z-.189+k*.006,.0017,black,20,6)
  }
  return [u,-d-.002,z-.232]
}

function cord(g,start,end,drop,side,detail){
  // Free span between the strain relief and the armoured tail. The
  // vertical tangents meet below the lower attachment, not at the jack.
  const curve=[],n=detail?29:19
  for(let j=0;j<=n;j++){
    const t=j/n,w=t*t*(3-2*t),s=sin(t*PI)
    curve.push([start[0]*(1-w)+end[0]*w+side*.022*sin(2*PI*t)*s,
      start[1]*(1-w)+end[1]*w-.057*s,
      start[2]*(1-w)+end[2]*w-drop*s])
  }
  g.pipe(curve,.0049,alloy,43,7)
  if(detail){
    for(let j=1;j<=6;j++){
      const a=curve[j],b=curve[j+1]
      g.rod(a,a.map((v,k)=>v+.077*(b[k]-v)),.00517,black,20,5)
    }
  }
}

function terminal(g,detail){
  const {block,card,disc,label,screw,rod}=g
  // The safe remains under the fascia. The taper above the liquid
  // crystal display brings the keys slightly forward of the apron.
  block(-.059,-.106,1.352,.365,.155,.596,black,20,.005)
  block(-.059,-.123,1.359,.351,.159,.581,alloy,43,.008)
  block(-.059,-.177,1.502,.327,.072,.287,steel,20,.005)
  block(-.059,-.205,1.536,.332,.024,.197,alloy,43,.006)
  g.surface([-.225,-.248,1.406],[.107,-.248,1.406],[-.225,-.216,1.445],[.107,-.216,1.445],
    [0,-.773,.634],43,alloy,1.1)
  for(const side of both){
    const x=-.059+side*.166
    g.surface([x,-.248,1.406],[x,-.211,1.406],[x,-.216,1.445],[x,-.211,1.445],[side,0,0],43,steel)
  }
  // Coin escutcheon and spring return. The slot, thumb lever and the
  // dark recess are distinct layers so the contact shadows read sideways.
  block(-.148,-.224,1.565,.082,.021,.088,steel,43,.004)
  card(-.148,-.2358,1.571,.061,.042,coal)
  block(-.148,-.239,1.577,.05,.009,.027,alloy,43,.0021)
  card(-.148,-.2441,1.579,.037,.006,black)
  block(-.148,-.239,1.533,.056,.017,.014,coal,20,.0019)
  block(-.148,-.25,1.534,.048,.009,.01,red,20,.002)
  label('COINS',-.148,-.219,1.623,.011,paper,.093)
  g.block(.061,-.224,1.564,.062,.015,.094,alloy,43,.004)
  disc(.061,-.233,1.587,.016,coal)
  disc(.061,-.2341,1.587,.012,steel,43)
  card(.061,-.2352,1.586,.003,.014,black)
  card(.061,-.233,1.546,.035,.01,black)
  // Hard paper tariff label under a slightly yellowed clear cover.
  card(-.036,-.2186,1.546,.112,.093,cream)
  for(const [text,h] of [['Accepted coins',1.572],['10p  20p  50p',1.546],['£1',1.522]])
    label(text,-.036,-.2198,h,.0106,navy,.1,regular)
  block(-.058,-.221,1.308,.337,.054,.204,black,20,.007)
  block(-.058,-.227,1.305,.329,.048,.195,cream,20,.004)
  card(-.058,-.252,1.383,.308,.038,coal)
  card(-.008,-.253,1.383,.179,.029,[.212,.315,.154],21,[.233,.338,.157])
  label('CREDIT   £0.00',-.008,-.254,1.383,.0132,black,.163,{tracking:.167})
  card(-.078,-.253,1.282,.036,.096,coal)
  card(-.078,-.254,1.289,.025,.076,navy)
  block(-.074,-.261,1.286,.012,.017,.069,black)
  label('CARD',-.078,-.254,1.348,.0081,black,.041)
  // Each key has a skirt, top and silk-screen. The fifth carries a
  // tactile dot. Use a single shared bevel only for near-field phones.
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const x=.023+(i-1)*.043,z=1.338-j*.032
    card(x,-.2527,z-.002,.038,.029,coal)
    block(x,-.258,z,.035,.013,.024,alloy,43,detail?.0021:0)
    label('123456789*0#'[j*3+i],x,-.2654,z,.015,black,.028)
    if(i===1&&j===1)disc(x+.012,-.266,z-.005,.0019,paper,20,7)
  }
  // The cupboard behind the coin flap sits just below the buttons.
  block(-.059,-.187,1.134,.329,.05,.135,steel,43,.006)
  card(.028,-.213,1.134,.116,.093,black)
  block(.028,-.22,1.143,.107,.013,.067,alloy,43,.003)
  block(.028,-.23,1.116,.105,.009,.009,steel,43)
  label('RETURN',.028,-.2276,1.146,.011,black,.09)
  card(-.147,-.2528,1.3,.081,.144,coal)
  card(-.147,-.2537,1.308,.068,.129,black)
  card(-.147,-.214,1.149,.074,.097,black)
  block(-.138,-.25,1.372,.084,.026,.068,black,20,.004)
  const boot=handset(g,-.138,.283,1.378,detail)
  const end=[-.184,-.146,1.05]
  rod(end,[-.184,-.146,1.068],.011,steel,43,9)
  cord(g,boot,end,.211,-1,detail)
  if(detail){
    for(const x of [-.213,.093]){
      for(const z of [1.451,1.626])screw(x,-.2187,z,.0048)
      for(const z of [1.077,1.187])screw(x,-.214,z,.0047)
    }
    disc(-.064,-.214,1.136,.012,alloy,43)
    card(-.064,-.215,1.136,.003,.017,black)
    // A redial stud and the recessed grille behind the spring-return.
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)
      disc(-.182+i*.009,-.254,1.308-.008*j,.0019,coal,20,5)
  }
}

function kiosk(g,detail,legend){
  const {block,card,disc,label,screw,rod}=g
  // Stainless liner behind a pair of projecting glazed acoustic wings.
  // Extruded U-sections carry the shelf and the low-voltage header.
  block(0,-.021,1.076,.842,.037,2.117,alloy,43)
  card(0,-.041,.411,.78,.724,steel,43)
  block(0,-.047,.062,.795,.03,.072,coal)
  block(0,-.237,.78,.851,.452,.042,alloy,43,.006)
  block(0,-.459,.768,.843,.012,.021,coal)
  block(0,-.133,.93,.825,.168,.248,steel,43)
  block(-.059,-.142,.937,.353,.197,.256,black,20,.003)
  disc(-.059,-.241,.992,.013,alloy,43,9)
  g.card(-.059,-.242,.992,.003,.016,black)
  block(0,-.286,2.121,.867,.564,.052,coal,20,.004)
  for(const s of both){
    const x=s*.417
    block(x,-.038,1.448,.031,.042,1.391,coal)
    block(x,-.553,1.465,.035,.038,1.325,coal,20,.003)
    block(x,-.302,.827,.035,.532,.035,coal,20,.003)
    block(x,-.302,1.961,.031,.534,.029,black)
    // Use the ordinary transparent pass, so the party wall still
    // receives shadows visible through the toughened glass.
    const wing=g.rel(x,0,0,-s*PI/2)
    wing.glaze(-s*.293,0,1.453,.484,1.216)
    if(detail){
      for(const z of [.85,1.934,2.09])screw(x,-.573,z,.0049)
      for(const z of [.127,.716])screw(.37*s,-.043,z,.006)
    }
    // Removable, folded sheet-metal shelf bracket.
    const b=s*.286
    g.surface([b,-.432,.758],[b,-.057,.758],[b,-.078,.536],[b,-.057,.536],[s,0,0],43,steel)
    rod([b,-.432,.758],[b,-.078,.536],.0058,steel,43,5)
    block(b,-.054,.635,.051,.022,.217,steel,43)
  }
  block(0,-.537,2.046,.825,.067,.139,coal)
  card(0,-.572,2.042,.787,.108,red,21,[.839,.038,.074])
  card(0,-.573,2.092,.787,.009,steel,21,[.023,.652,.263])
  label(legend||'Coins & Cards',-.035,-.574,2.038,.057,[2.32,2.03,1.65],.56,{font:'serif',emissive:true,tracking:.046})
  // Enamelled handset pictogram, drawn procedurally from short strokes.
  card(.319,-.5735,2.042,.087,.077,red,21,[2.01,1.926,1.698])
  badge(g,.319,-.575,2.042,.79,[.619,.014,.026],true)
  g.slab(0,-.31,2.092,.57,.143,alloy,21,1,null,[0,0,-1],[1.949,1.68,1.194])
  terminal(g,detail)
  // Two hinged information leaves. A yellowed tariff insert sits under
  // the clear faceplate. Set the type by cap height rather than pixels.
  block(.257,-.06,1.4,.225,.043,.461,black,20,.004)
  card(.257,-.083,1.401,.205,.44,paper)
  card(.257,-.0841,1.578,.199,.067,navy)
  label('Calls',.257,-.0853,1.58,.034,paper,.184)
  const guide=[['Local',1.512,'Minimum charge 10p','No dialling code'],['National',1.429,'Include area code','See tariff guide'],['Overseas',1.346,'Enquiries','International  153']]
  for(const [text,z,line1,line2] of guide){
    label(text,.228,-.085,z,.018,navy,.128)
    if(detail){
      label(line1,.254,-.085,z-.024,.0096,navy,.171,regular)
      label(line2,.254,-.085,z-.042,.0096,navy,.171,regular)
    }
    card(.257,-.084,z-.056,.172,.0014,steel)
  }
  card(.257,-.084,1.232,.196,.055,red)
  label('Operator  100',.257,-.085,1.231,.016,paper,.178)
  if(detail){
    g.glaze(.257,-.0858,1.401,.211,.442)
    for(const z of [1.223,1.578])g.block(.373,-.059,z,.017,.024,.048,steel,43)
    // Directory slot, pressed steel rim and small linen tabs.
    card(.255,-.219,.972,.193,.085,coal)
    block(.256,-.23,.936,.207,.027,.014,alloy,43,.0016)
    for(let i=0;i<3;i++){
      g.block(.258-i*.007,-.229-i*.019,.961+i*.001,.156,.018,.036,paper)
      card(.257-i*.007,-.239-i*.019,.962+i*.001,.139,.029,i===1?paper:navy)
    }
  }
}

function badge(g,x,y,z,k,color,lit=false){
  const ink=lit?color:g.lit([x,y,z],[0,-1,0],color)
  const p=(u,v)=>[x+u*k,y,z+v*k]
  const strip=(a,b,c,d)=>g.surface(p(...a),p(...b),p(...c),p(...d),[0,-1,0],lit?21:20,color,1,null,null,ink)
  strip([-.03,.016],[-.018,.024],[.021,-.035],[.028,-.02])
  strip([-.033,.019],[-.01,.036],[-.023,.005],[.002,.021])
  strip([.007,-.024],[.031,-.007],[.018,-.037],[.041,-.021])
}

function dialPhone(g,detail){
  // The reinforced face is bolted into a warm-coloured moulding.
  // Keep the 292 × 165 × 370 mm outline on the manufacturer's sheet.
  const {block,card,disc,label,screw,rod}=g
  const x=-.054
  block(0,-.012,1.3,.28,.02,.356,black)
  block(0,-.048,1.3,.292,.082,.37,gold,20,.012)
  for(const d of both){
    block(d*.139,-.111,1.3,.014,.108,.334,gold,20,.005)
    block(0,-.109,1.3+.176*d,.286,.112,.018,gold,20,.005)
  }
  block(.088,-.092,1.3,.095,.019,.324,[.129,.117,.091])
  block(.036,-.104,1.3,.011,.11,.342,gold,20,.004)
  block(x,-.089,1.306,.17,.022,.315,coal,20,.005)
  const satin=[.628,.588,.491]
  block(x,-.121,1.255,.165,.082,.228,satin,20,.004)
  card(x,-.163,1.255,.16,.218,alloy,43)
  g.surface([x-.0825,-.162,1.362],[x+.0825,-.162,1.362],[x-.0825,-.109,1.461],[x+.0825,-.109,1.461],
    [0,-.881,.472],20,cream)
  for(const d of both){
    const u=x+d*.0826
    g.surface([u,-.162,1.362],[u,-.109,1.362],[u,-.109,1.461],[u,-.109,1.461],[d,0,0],20,satin)
  }
  const N=[0,-.8816,.47195],up=[0,.47195,.8816]
  const at=(u,v,d)=>[x+u,-.162+.47195*v-.8816*d,1.362+.8816*v+.47195*d]
  function plate(u,v,d,w,h,color,material=20){
    g.surface(at(u-w/2,v-h/2,d),at(u+w/2,v-h/2,d),at(u-w/2,v+h/2,d),at(u+w/2,v+h/2,d),N,material,color)
  }
  plate(.041,.058,.001,.067,.071,black)
  plate(.041,.058,.0017,.062,.066,alloy,43)
  for(const u of [.028,.054])plate(u,.05,.0024,.0042,.035,black)
  label('2p   10p',...at(.041,.078,.0028),.0079,black,.056,{normal:N,top:up})
  for(const [i,t] of ['Please dial','before you','put money','in the box'].entries())
    label(t,...at(-.038,.081-i*.015,.0016),.0074,black,.074,{normal:N,top:up,font:'regular'})
  card(x,-.164,1.224,.161,.0038,black)
  disc(x,-.1644,1.187,.012,black)
  disc(x,-.165,1.187,.0095,alloy,43)
  card(x,-.1657,1.187,.0026,.012,black)
  card(x+.036,-.164,1.263,.059,.046,black)
  block(x+.036,-.169,1.271,.052,.009,.023,satin,20,.002)
  label('RETURN',x+.036,-.174,1.271,.0066,black,.045)
  label('TELEPHONE',x-.039,-.164,1.267,.0072,paper,.064)
  if(detail){
    for(const side of both)for(const z of [1.152,1.348])screw(x+side*.074,-.165,z,.0027)
  }
  // Dial inside the reveal, recessed finger holes and a plated stop arm.
  const center=.089,mid=1.301
  for(const [r,y,c] of [[.043,-.114,black],[.039,-.118,alloy],[.033,-.121,paper],[.019,-.123,steel],[.014,-.124,black]])
    disc(center,y,mid,r,c,c===alloy?43:20,detail?24:16)
  for(let j=0;j<10;j++){
    const t=PI*(.131+j*.161)
    const u=center+.026*cos(t),w=mid+.026*sin(t)
    disc(u,-.123,w,.0055,black,20,7)
  }
  rod([center+.02,-.131,mid-.023],[center+.042,-.13,mid-.006],.0032,steel,43,6)
  block(.093,-.126,1.384,.081,.036,.056,coal,20,.005)
  const boot=handset(g,.093,.165,1.392,detail,true)
  cord(g,boot,[.061,-.067,1.144],.188,1,detail)
  block(0,-.012,1.737,.21,.023,.297,coal,20,.003)
  card(0,-.024,1.737,.202,.289,paper)
  card(0,-.025,1.749,.186,.235,black)
  card(0,-.026,1.749,.178,.227,gold)
  label('Payphone',0,-.028,1.834,.022,black,.154,{tracking:.026})
  card(0,-.027,1.806,.178,.005,black)
  badge(g,-.006,-.028,1.72,1.82,black)
}

// [nx,ny] points into the room, perpendicular to a support of any angle.
// Farthest projection .574 m, maximum width .867 m, top 2.147 m.
export function publicPhone(api,x,y,z,nx,ny,{type='shelf',legend,detail=1}={}){
  const old=type==='dial'
  function light(p,n){
    const L=api.light(...p,n)
    if(old)return L.map(v=>v*1.166)
    const a=nx*(p[0]-x)+ny*(p[1]-y),b=ny*(p[0]-x)-nx*(p[1]-y)
    const ceiling=max(0,z+2.09-p[2])
    const c=.227*exp(-2.39*(ceiling*ceiling+b*b+(a-.353)**2))
      *max(0,.69+.71*n[2]+.4*(n[0]*nx+n[1]*ny))
    return [L[0]+c,L[1]+.917*c,L[2]+.751*c]
  }
  const g=workshop({},api,light,{nickel:alloy}).frame(x,y,z,atan2(-nx,-ny))
  if(old)dialPhone(g,detail)
  else kiosk(g,detail,legend)
  return phoneReceiver(x,y,z,nx,ny,type)
}
