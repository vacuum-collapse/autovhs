// Quarter-inch applied mouldings, mortise hardware and a room number cut
// into the lacquered brass plate. Coordinates in metres, depth toward lens.
const bark=[.082,.031,.013]
const brass=[.39,.222,.069],patina=[.19,.109,.042],wear=[.57,.356,.137],ink=[.009,.007,.006]
const front=[0,-1,0]
export function guestDoor(api,p,dressing){
  const {at,rot,shade,panel,bar}=dressing
  const oak=p.finish??[.18,.065,.028],honey=oak.map(v=>v*1.45)
  const kick=p.kick??.145
  const side=rot(front)
  // Damp the light beneath the lock case and inscription. These local
  // coordinates span every rail, stile and recessed field of the leaf.
  const factor=v=>v.map(t=>t*.91)
  function flat(x,z,w,h,d,c,m=20){
    if(m!==210||w<.12||h<.087){
      panel([x-w*.5,-d,z],[w,0,0],[0,0,h],front,c,m)
      return
    }
    const cols=Math.ceil(w/.167),rows=Math.ceil(h/.167)
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const u=x+w*(i/cols-.5),q=z+h*j/rows
      const position=at(u,-d,q),l=api.light(...position,side)
      const close=Math.min(u+.504,.504-u,q,2.139-q)
      const ao=.99-.37*Math.exp(-Math.max(.0,close)*23)
      const tint=c.map((v,k)=>v*ao*(.048+l[k]))
      tint.banks=l.banks
      const id=api.vert(position,side,m,u+.5,q+2,tint)
      if(i&&j)api.quad(id-rows-2,id-rows-1,id-1,id)
    }
  }
  function strip(x,z,u,v,d,width,c,m=20){
    const l=width/(2*Math.hypot(u-x,v-z))
    panel([x+(v-z)*l,-d,z-(u-x)*l],[u-x,0,v-z],[-2*(v-z)*l,0,2*(u-x)*l],front,c,m)
  }
  // Mitred trim, in a series of concentric rectangles. Each profile entry
  // is the inset and projection of the next edge, plus the finish to it.
  function frame(x,z,w,h,rings,m=210){
    const a=w/2,b=h/2
    for(let i=1;i<rings.length;i++){
      const [u,d]=rings[i-1],[v,e,c]=rings[i]
      for(let j=0;j<4;j++){
        const s=j===0||j===3?-1:1,t=j<2?-1:1
        const norm=j%2?[s*(e-d),u-v,0]:[0,u-v,t*(e-d)]
        const len=Math.hypot(...norm),n=norm.map(k=>k/len)
        const L=shade(c,n,m)
        for(const [k,l] of [[u,d],[v,e]])for(const f of [1,-1]){
          const X=x+s*(a-k)*(j%2?1:f),Z=z+t*(b-k)*(j%2?f:1)
          const id=api.vert(at(X,-l,Z),rot(n),m,(1-f)/2,(k-u)/Math.max(.0001,v-u),L)
          if(l===e&&k===v&&f===-1)api.quad(id-3,id-2,id-1,id)
        }
      }
    }
  }
  // Turned rosettes with bevels. A tiny centre disc closes the axial cap.
  function boss(x,z,profile,segs=14){
    for(let i=1;i<profile.length;i++){
      const [r,d]=profile[i-1],[R,D,c,m=211]=profile[i]
      const len=Math.hypot(d-D,r-R)
      for(let k=0;k<=segs;k++){
        const a=k*Math.PI*2/segs,u=Math.cos(a),v=Math.sin(a)
        const n=[u*(D-d)/len,(R-r)/len,v*(D-d)/len]
        const L=shade(c,n,m)
        for(const [f,h] of [[r,d],[R,D]]){
          const id=api.vert(at(x+u*f,-h,z+v*f),rot(n),m,k/segs,h,L)
          if(k&&f===R&&h===D)api.quad(id-3,id-2,id-1,id)
        }
      }
    }
  }
  function screw(x,z,d,angle){
    boss(x,z,[[.004,d],[.0036,d+.0016,patina],[0,d+.002,brass]],8)
    const u=.003*Math.cos(angle),v=.003*Math.sin(angle)
    strip(x-u,z-v,x+u,z+v,d+.0023,.0012,ink)
  }
  // Shadowed reveal. Keep a real sixteen-millimetre illuminated undercut
  // behind the leaf so only a low view sees the entire gap.
  flat(0,0,1.173,2.214,.073,ink)
  if(p.ajar)api.face(at(-.498,-.091,.002),rot([.996,0,0]),rot([0,0,.016]),rot(front),96,2,[1.26,.69,.21])
  const base=p.ajar?.018:.007
  panel([-.504,-.094,base],[1.008,0,0],[0,.021,0],[0,0,-1],bark,210)
  flat(0,base,1.008,2.143-base,.094,oak,210)
  // Recessed jambs and the rebated architrave return onto the wall.
  for(const s of [-1,1]){
    panel([s*.504,-.094,base],[0,.021,0],[0,0,2.143-base],[s,0,0],bark,210)
    for(const [x,w,d,c,m] of [[.512,.008,.102,patina,211],[.525,.016,.105,bark,210],[.554,.05,.113,oak,210],[.583,.008,.102,honey,210]]){
      flat(s*x,0,w,2.15,d,c,m)
      for(const k of [-1,1])panel([s*x+k*w/2,-d,0],[0,d,0],[0,0,2.15],[k,0,0],bark,210)
    }
  }
  dressing.block(0,-.061,2.15,1.18,.122,.075,oak,210)
  flat(0,2.157,1.18,.005,.123,patina,211)
  flat(0,2.209,1.18,.008,.123,honey,210)
  dressing.block(0,-.058,2.223,1.222,.116,.014,bark,210)
  dressing.block(0,-.059,2.237,1.244,.118,.008,honey,210)
  // One panel each side of the lock rail, with a dark line where the
  // varnish has collected under the bead.
  const panels=p.inset===1?[[.393,.285],[.729,.293],[1.594,.876]]:
    p.inset===2?[[1.605,.593]]:p.inset===3?[[.538,.565],[1.226,.128],[1.68,.632]]:[[.529,.562],[1.594,.876]]
  for(const [z,h] of panels){
    frame(0,z,.796,h,[[0,.0944],[.005,.096,bark],[.013,.11,honey],[.019,.111,oak],
      [.025,.102,bark],[.031,.102,bark],[.043,.108,honey]])
    flat(0,z-h/2+.043,.71,h-.086,.108,factor(honey),210)
  }
  // Kick plate with fine scratches close to suitcase height.
  flat(0,.039,.99,kick,.096,patina,211)
  flat(0,.034+kick,.99,.004,.0964,brass,211)
  for(let i=0;i<17;i++){
    const x=.29*Math.sin(i*31.7),z=.052+.39*kick*(1+Math.cos(i*17.1))
    strip(x,z,x+.018+.023*(1+Math.cos(i*2.7)),z+.009*Math.sin(i),.097,.0017,i%3?brass:bark)
  }
  for(const z of [.248,1.034,1.883]){
    bar([-.506,-.098,z],[-.506,-.098,z+.113],.009,patina,211)
    for(const dz of [0,.061,.11])bar([-.506,-.098,z+dz],[-.506,-.098,z+dz+.004],.01,brass,211)
  }
  // Mortise lock with worn escutcheon, card slot, emergency key cylinder.
  const x=.393
  frame(x,1.015,.113,.276,[[0,.094],[.002,.139,bark],[.007,.144,wear],[.009,.144,patina]],211)
  flat(x,.886,.095,.258,.144,brass,211)
  flat(x,1.045,.076,.078,.145,ink)
  flat(x,1.052,.07,.057,.146,[.043,.032,.024])
  flat(x,1.081,.061,.012,.147,ink)
  flat(x,1.078,.061,.003,.147,wear,211)
  flat(x-.016,1.061,.012,.006,.147,[.148,.005,.002])
  for(const i of [-1,1])for(const j of [-1,1])screw(x+.037*i,1.015+.118*j,.144,i+j*.64)
  boss(x,.931,[[.021,.144],[.02,.15,patina],[.017,.152,brass],[.013,.152,ink,20],[0,.153,wear]])
  strip(x,.936,x,.925,.1535,.004,ink)
  strip(x-.004,.936,x+.003,.936,.1536,.002,ink)
  boss(.396,.996,[[.038,.144],[.037,.148,patina],[.032,.152,brass],[.022,.152,bark,20],[.021,.16,wear]])
  bar([.396,-.135,.996],[.396,-.225,.996],.024,brass,211,16)
  bar([.217,-.225,.996],[.409,-.225,.996],.017,brass,53,16)
  for(const u of [.22,.406]){
    bar([u-.003,-.225,.996],[u+.003,-.225,.996],.0176,wear,53,12)
    panel([u<.3?.217:.409,-.237,.984],[0,.024,0],[0,0,.024],[u<.3?-1:1,0,0],patina,53)
  }
  // Peephole with blue-black glass and a stepped cup.
  boss(0,1.475,[[.022,.108],[.023,.113,bark,20],[.02,.118,brass],[.013,.118,wear],
    [.012,.115,ink,20],[0,.116,[.008,.016,.024],32]],18)
  // Blackened engraving. A thin exposed edge runs along the cut.
  const z=1.758
  const number=String(p.number??111).padStart(3,'0')
  const ext=(number.length-3)*.067
  frame(0,z,.302+ext,.129,[[0,.108],[.002,.118,bark],[.007,.123,wear],[.01,.123,patina],
    [.012,.124,brass],[.014,.1245,bark]],211)
  flat(0,z-.0505,.274+ext,.101,.1245,brass,211)
  for(const k of [-1,1])screw(k*(.12+ext*.5),z,.1245,k*.88)
  // The cut has a glint on the lower shoulder and dark waxed lettering.
  // Leave the secondary inscription slightly inset to avoid a white keyline.
  const options={font:'serif',tracking:.09}
  api.letter(number,at(.0006,-.1251,z-.00135),side,.0656,wear,.191+ext,options)
  api.letter(number,at(0,-.1256,z),side,.066,ink,.191+ext,options)
}
