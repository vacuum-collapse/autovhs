const teak=[.286,.103,.022],paint=[.486,.511,.478],vinyl=[.844,.763,.489],
  zinc=[.217,.264,.259],dark=[.019,.044,.036],green=[.027,.113,.103],
  red=[.512,.048,.009],orange=[.933,.109,.016]
const front=[0,-1,0],out=[1,0,0]

// A cork core with a canvas cover, reflective webbing at the four
// fastenings and a slack line running through the loops on the rim.
function lifeBuoy(g,x,y,z,s){
  const {p,vertex,quad,rod,stock}=g
  stock(x,y,z+.247,.147,.206,.211,zinc,40)
  for(const a of [-1,1])stock(x,y+a*.256,z-.263,.149,.062,.1,green)
  const n=40,k=8
  for(let i=0;i<n;i++){
    const ink=(i+1)%10<2?vinyl:orange
    for(let j=0;j<=k;j++){
      const b=j*2*Math.PI/k,r=.311+.077*Math.cos(b)
      for(const q of [i,i+1]){
        const a=q*2*Math.PI/n,c=Math.cos(a),d=Math.sin(a)
        const pt=p([x+s*(.061+.071*Math.sin(b)),y+c*r,z+d*r])
        const normal=p([s*Math.sin(b),c*Math.cos(b),d*Math.cos(b)])
        const m=vertex(pt,normal,20,q/n,j/k,ink)
        if(q>i&&j)quad(m-3,m-2,m-1,m)
      }
    }
  }
  const knot=i=>{
    const a=2*Math.PI*i/n,b=Math.sin(2*a)**2,r=.393+.068*b
    return [x+s*(.064+.019*b),y+r*Math.cos(a),z+r*Math.sin(a)-.039*b]
  }
  for(let i=0;i<n;i++){
    rod(knot(i),knot(i+1),.012,vinyl,20,5)
    if(i%10===0)rod(knot(i),[x+s*.131,y+.303*Math.cos(i*.15708),z+.303*Math.sin(i*.15708)],.019,vinyl,20,5)
  }
}

function scupper({stock,rod,shadow},y){
  shadow(6.498,y,0,.231,.313,.057,.69)
  stock(6.498,y,.003,.198,.294,.009,zinc,40)
  stock(6.498,y,.012,.162,.26,.004,dark)
  for(let i=0;i<5;i++)stock(6.498,y-.089+i*.044,.016,.169,.018,.009,zinc,40)
  rod([6.876,y,.108],[6.683,y,.016],.031,zinc,40,4)
}

export function fittings(g){
  const {stock,rod,label,shadow}=g
  // Keep the walk clear along the inboard edge of the rail.
  for(let i=0;i<14;i++){
    const y=48.544+1.336*i
    stock(6.921,y,.081,.075,.113,1.073,paint,40)
    stock(6.91,y,.123,.123,.158,.104,green)
    stock(6.916,y,1.056,.124,.151,.018,zinc,40)
    if(i<13){
      for(const z of [.331,.556,.79])rod([6.944,y,z],[6.944,y+1.337,z],.024,zinc,40,6)
      scupper(g,y+.445)
    }
    if(i%3===0){
      rod([6.834,y,.139],[6.914,y,.68],.031,paint)
      stock(6.889,y,1.073,.108,.073,.105,zinc,40)
    }
  }
  rod([6.916,48.41,1.117],[6.916,66.1,1.117],.068,teak,949,12)
  for(const z of [.092,.133])stock(6.885,57.18,z,.108,17.42,.041,paint)
  for(const y of [52.74,63.51])lifeBuoy(g,6.83,y,.684,-1)
  lifeBuoy(g,-.248,56.82,1.581,1)
  for(const x of [6.179,.787])stock(x,57.177,.002,.048,17.41,.002,vinyl)
  for(const y of [50.81,54.87,58.93,62.99]){
    shadow(1.218,y+.723,0,.188,.196,.183,.73)
    stock(1.213,y+.723,.004,.222,.228,.076,zinc,40)
    stock(1.213,y+.723,.071,.139,.151,.277,green)
    rod([1.213,y+.723,2.411],[1.827,y+.723,3.213],.036,paint)
    stock(1.823,y+.666,3.074,.133,4.119,.14,zinc,40)
    for(const z of [2.208,2.316,2.427])
      rod([-.152,y-.152,z],[-.152,y+.152,z],.012,zinc,40,5)
    rod([-.286,y,2.526],[-.286,y,3.232],.027,zinc,40,5)
  }
  for(const z of [2.73,2.889])rod([-.287,48.43,z],[-.287,65.944,z],.059,paint)
  for(const y of [51.23,54.01,57.99,60.87,64.14]){
    stock(-.343,y,2.621,.208,.081,.42,zinc,40)
    for(const z of [2.73,2.889])rod([-.287,y,z],[-.287,y+.114,z],.082,zinc)
  }
  // An outboard swan-neck work light and halyards on the signal mast.
  g.lathe(6.9,65.67,0,[[.184,.079],[.147,.291],[.078,.465]],green,40,12)
  rod([6.9,65.67,2.448],[5.977,65.67,3.106],.026,zinc,40,6)
  for(const x of [5.509,5.723])rod([x,65.67,3.106],[6.551,65.67,.716],.012,vinyl,20,4)
  stock(5.842,65.659,2.883,.483,.357,.203,green)
  stock(5.842,65.659,2.849,.419,.319,.047,[1.923,1.593,.95])
  // A recessed fire cabinet, large muster panel and routed conduit
  // break up the flat bulkhead of the aft return.
  stock(4.611,65.964,.39,1.032,.138,1.288,green)
  stock(4.611,65.879,.434,.958,.068,1.192,red)
  stock(4.611,65.833,.918,.701,.034,.581,dark)
  g.ring(4.611,65.793,1.211,.257,.142,front,[.67,.58,.399],20,18)
  g.disk(4.611,65.781,1.211,.073,front,red,20,10)
  label('FIRE   HOSE',4.611,65.833,.674,front,.097,vinyl,.788,{emissive:true})
  for(const x of [4.177,5.066])stock(x,65.812,.851,.046,.048,.237,zinc,40)
  for(const x of [4.131,4.319,5.004]){
    rod([x,65.921,1.66],[x,65.921,3.31],.033,zinc)
    stock(x,65.87,2.194,.126,.159,.178,zinc)
  }
  stock(5.856,65.952,1.054,.835,.122,1.072,paint)
  stock(5.856,65.876,1.112,.74,.053,.964,green)
  label('MUSTER',5.856,65.841,1.884,front,.106,vinyl,.637,{emissive:true})
  label('B',5.856,65.841,1.469,front,.438,vinyl,.442,{emissive:true})
  for(let i=0;i<6;i++)stock(1.98,65.887+.057*i,.023,2.318,.018,.003,zinc,40)
  for(const x of [.714,3.246]){
    stock(x,65.954,.004,.106,.192,2.328,zinc,40)
    for(let i=0;i<6;i++)stock(x,65.845,.424+.245*i,.071,.03,.106,vinyl)
    stock(x,65.91,2.279,.246,.199,.082,paint,40)
  }
  stock(1.981,65.937,2.184,2.436,.271,.065,zinc,40)
  stock(1.982,65.872,2.151,1.231,.117,.037,[2.69,2.026,1.191])
}

// At the port end, two dogged hatches and an inspection card remain
// visible through the turn to the companionway.
export function lobby(g,exit){
  const {stock,rod,disk,ring,block,label,shadow}=g
  for(const x of [-7.258,7.091]){
    const s=x>0?-1:1,axis=[s,0,0]
    stock(x,69.267,.106,.095,1.414,2.124,green)
    block(x+s*.061,69.267,.172,.142,1.291,1.991,paint,948,.063)
    const X=x+s*.157
    disk(X,69.267,1.675,.242,axis,zinc,40)
    disk(X+s*.014,69.267,1.675,.194,axis,dark)
    ring(X+s*.048,69.267,1.027,.182,.029,axis,red,20,16)
    for(const t of [-1,1]){
      rod([X+s*.048,69.14,1.027+t*.129],[X+s*.048,69.39,1.027-t*.129],.016,red,20,5)
      for(const h of [.46,1.38,1.923])stock(X,69.267+t*.632,h,.122,.16,.061,zinc,40)
    }
    shadow(x,69.267,0,.326,1.411,.116,.547)
  }
  for(const z of [2.328,2.453]){
    rod([-7.219,68.428,z],[.391,68.428,z],.039,zinc,40,7)
    for(let j=0;j<5;j++)rod([-6.93+j*1.52,68.428,z],[-6.84+j*1.52,68.428,z],.054,dark,40,6)
  }
  // General arrangement diagram. Put the key on the same side as the
  // access door so the directions are right for either handed layout.
  stock(.713,67.287,1.126,.153,1.238,.851,green)
  stock(.809,67.287,1.167,.052,1.177,.776,vinyl)
  for(const h of [1.341,1.54]){
    stock(.843,67.287,h,.024,.978,.127,zinc)
    for(let j=0;j<7;j++)stock(.859,66.882+j*.132,h+.019,.015,.11,.088,paint)
  }
  label('DECK   PLAN',.871,67.287,1.812,out,.089,dark,.892)
  for(const z of [.171,.934])stock(-3.311,68.339,z,7.771,.106,.065,zinc,40)
  for(const x of [exit-1.246,exit+1.246]){
    stock(x,72.966,.016,.108,.207,2.31,green)
    rod([x,72.852,.772],[x,72.852,1.528],.033,zinc,40,7)
  }
  const x=exit-1.842
  stock(x,72.945,.118,.661,.178,1.531,green)
  stock(x,72.857,.171,.596,.039,1.422,paint)
  label('CREW',x,72.826,1.312,front,.087,green,.51)
  for(let i=0;i<7;i++)stock(x,72.817,.369+.077*i,.482,.066,.028,zinc,40)
}
