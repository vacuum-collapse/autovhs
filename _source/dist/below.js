import {railShop} from './stairs.js'
// A single connected section. Two actual openings in the upper slab expose
// the machinery floor and a staircase rising back through the same slab.
const bottom=-3.36, first=17.02, last=23.94, run=6.92
export function belowFloor(y){
  return bottom + 3.36*Math.max(0,Math.min(1,(y-first)/run))
}
export function basement(room,api){
  const {face,box,tube}=api
  const origin=room.entry, underside=-.66, depth=room.depth||28.8
  const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],rear=[0,1,0]
  const rust=[.098,.041,.018], iron=[.028,.032,.031], ochre=[.34,.173,.027]
  const tile=[.17,.184,.128], wood=[.144,.077,.034], off=[.006,.009,.007]
  const x=n=>origin+n
  const p=(a,y,z)=>[x(a),y,z]
  const tint=(a,f)=>a.map(v=>v*f)
  const plate=(a,b,c,u,v,n,color,mat=20)=>face(p(a,b,c),u,v,n,mat,45,color)
  const solid=(a,b,c,d,e,f,color,m=20)=>box(x(a),b,c,x(d),e,f,m,45,color)
  const wire=(a,b,r,col=iron,m=20,n=9)=>tube(p(...a),p(...b),r,m,col,n)
  const amber=[2.5,.84,.098],aqua=[.9,1.81,1.54]
  let seed=(room.seed^Math.imul(room.id,350387))>>>0
  function r(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const flip=r()<.5?1:-1
  const hatch=1.86, stair=1.49, half=5.55
  const lo=Math.min(-12,-hatch+origin),hi=Math.max(12,hatch+origin)
  function floor(a,b,c,d){
    if(c>a&&d>b)face([a,b,0],[c-a,0,0],[0,d-b,0],up,1,.225)
  }
  floor(lo,0,hi,6.4)
  floor(lo,10.4,hi,first)
  floor(lo,last,hi,depth)
  for(const [a,b,w] of [[6.4,10.4,hatch],[first,last,stair]]){
    floor(lo,a,x(-w),b);floor(x(w),a,hi,b)
  }
  // Soffit and exposed concrete, with a dark carpet backing, broken
  // insulation and the bright metal lip visible all the way through the fall.
  function ceiling(a,b,c,d,glow=.22){
    if(c>a&&d>b)face(p(a,b,underside),[c-a,0,0],[0,d-b,0],down,2,.75,[glow*.63,glow*.81,glow*.72])
  }
  ceiling(-half,.14,half,6.4,.108)
  ceiling(-half,10.4,half,first,.274)
  for(const sign of [-1,1]){
    ceiling(sign<0?-half:hatch,6.4,sign<0?-hatch:half,10.4,.16)
    for(const [a,b,w] of [[6.4,10.4,hatch],[first,last,stair]]){
      const X=sign*w
      const color=sign===flip?[.172,.152,.113]:[.077,.072,.054]
      plate(X,a,underside,[0,b-a,0],[0,0,-underside],[-sign,0,0],color)
      for(const [z,d] of [[-.038,.036],[-.092,.014],[underside,.041]]){
        solid(X-.012,a,z,X+.012,b,z+d,iron)
      }
    }
  }
  for(const [y,n] of [[6.4,rear],[10.4,front],[first,rear]]){
    const w=y===first?stair:hatch
    plate(-w,y,underside,[w*2,0,0],[0,0,-underside],n,[.133,.118,.089])
    for(const [z,d] of [[-.04,.039],[-.084,.013],[underside,.056]]){
      solid(-w,y-.011,z,w,y+.011,z+d,iron)
    }
  }
  for(let i=0;i<38;i++){
    const s=i%2?1:-1,y=6.48+r()*3.77
    const a=s*hatch,b=a-s*r()*.172
    // Ends of rebars and torn reinforcing strips.
    wire([a,y,-.169],[b,y-.066,-.226-r()*.139],.009,rust)
    if(i%4===0){
      const length=r()*.22
      const v=[-s*.094,0,-.077-length]
      plate(a,y,-.041,[0,.06+r()*.117,0],v,[0,0,1],[.21,.163,.07],1)
    }
  }

  // A pair of broken rolling shutters leaves just a few centimetres of
  // floor at either side. The jambs close that gap, making the only
  // visible route a leap to the carpet on the other side.
  const zinc=[.206,.199,.171],yellowed=[.444,.252,.047],silver=[.38,.387,.348]
  for(const s of [-1,1]){
    const a=1.844*s
    for(const edgeY of [6.43,10.367]){
      solid(a-.117,edgeY-.085,-.062,a+.117,edgeY+.085,2.733,iron,40)
      solid(a-.081,edgeY-.097,-.031,a+.081,edgeY+.098,2.706,zinc,43)
      for(const side of [-1,1]){
        const v=edgeY+.101*side
        plate(a-.068,v,.048,[.136,0,0],[0,0,2.62],[0,side,0],tint(zinc,.73),40)
        plate(a-.053,v+.002*side,.087,[.106,0,0],[0,0,1.116],[0,side,0],yellowed,42)
        for(let i=0;i<5;i++){
          plate(a-.053,v+.003*side,.107+.219*i,[.106,0,.103],[0,0,.093],[0,side,0],tint(iron,.57),42)
        }
        for(const z of [.118,1.168,1.932,2.625]){
          wire([a,v,z],[a,v+side*.013,z],.017,iron,43,9)
          wire([a,v+side*.011,z],[a,v+side*.018,z],.009,silver,11,6)
        }
      }
      solid(a-.142,edgeY-.112,-.03,a+.142,edgeY+.112,.047,iron,40)
    }
    const beam=a+s*.011
    solid(beam-.083,6.53,2.53,beam+.083,10.26,2.742,tint(zinc,.48),40)
    for(const [b,z] of [[6.78,1.24],[10.14,.91]]){
      const X=1.925*s
      wire([X,b,z],[X-s*.124,b,z],.072,tint(iron,.74),40)
      wire([X-s*.124,b,z],[X-s*.135,b,z],.058,rust,42)
    }
  }
  // The projecting folded-metal lip is seen from inches away. Seams,
  // washers, dirt and the torn facing help the eye read the brief catch.
  for(const [y,s] of [[6.4,1],[10.4,-1]]){
    const Y=y+s*.022,N=[0,s,0]
    const patch=(u,h,w,d,z,col,m=40)=>plate(u,Y+s*d,h,[w,0,0],[0,0,z],N,col,m)
    for(let i=0;i<5;i++){
      const a=-hatch+i*hatch*.4,w=hatch*.4-.002
      const shade=tint(zinc,.86+r()*.28)
      patch(a,-.148,w,0,.145,tint(iron,.48))
      patch(a+.004,-.128,w-.008,.002,.112,shade)
      patch(a+.005,-.107,w-.01,.003,.027,tint(yellowed,.81+r()*.34),42)
      patch(a+.006,-.028,w-.012,.004,.014,tint(shade,1.265),43)
      const lipStart=y+(s<0?-.029:-.103)
      solid(a,lipStart,-.014,a+w,lipStart+.132,.006,tint(shade,1.27),40)
      const cap=y+(s<0?.041:-.078)
      plate(a,cap,.0067,[w,0,0],[0,.037,0],up,tint(yellowed,.92+.31*r()),42)
      for(const x of [a+.069,a+w-.069]){
        wire([x,Y,-.048],[x,Y+s*.005,-.048],.021,tint(iron,.64),40,16)
        wire([x,Y+s*.004,-.048],[x,Y+s*.012,-.048],.011,silver,43,6)
        wire([x,cap+.018,.006],[x,cap+.018,.011],.008,zinc,11,8)
      }
      for(let j=0;j<13;j++){
        const x=a+.023+(w-.096)*r(),h=-.102+r()*.018
        patch(x,h,.006+r()*.041,.0045,.003+.011*r(),tint(iron,r()+.73))
      }
      const xx=a+.014+r()*.56
      patch(xx,-.334,.038,-.007,.196,tint(rust,.91),42)
      wire([xx+.018,Y-s*.011,-.331],[xx+.019,Y-s*.023,-.418],.008,tint(iron,1.47),43,7)
    }
  }
  // A caged service light across the gap, at the end of one return.
  const s=-flip,X=1.858*s
  solid(X-.068,11.02,1.021,X+.068,11.322,1.541,tint(zinc,.52),40)
  const l=X-.083*s
  wire([l,11.171,1.101],[l,11.171,1.463],.084,tint(amber,.69),21,16)
  for(const z of [1.099,1.464]){
    wire([l,11.171,z-.027],[l,11.171,z+.027],.099,tint(iron,.87),40,18)
  }
  for(const z of [1.174,1.284,1.394]){
    for(let j=0;j<8;j++){
      const hoop=k=>[l-s*.104*Math.sin(k*Math.PI/8),11.171+.104*Math.cos(k*Math.PI/8),z]
      wire(hoop(j),hoop(j+1),.006,iron)
      if(j%2===0&&j)wire([...hoop(j).slice(0,2),1.103],[...hoop(j).slice(0,2),1.457],.006,iron)
    }
  }

  // The concrete checker fades away from the aperture. Different pools of
  // cold fluorescent and sodium light guide the eye toward the stairs.
  function luminance(a,y){
    return .262+1.31*Math.exp(-.32*(a*a+(y-8.52)**2))
      +.97*Math.exp(-.49*((a+flip*1.35)**2+(y-13)**2))
      +.72*Math.exp(-.27*(a*a+(y-16.71)**2))
      +.29*Math.exp(-.47*((a-flip*3.1)**2+(y-5.22)**2))
  }
  const span=first-.14
  const pitchX=2*half/22,pitchY=span/34
  for(let i=0;i<22;i++)for(let j=0;j<34;j++){
    const a=-half+i*pitchX,b=.14+j*pitchY
    const d=luminance(a+pitchX/2,b+pitchY/2)*(.91+.18*r())
    const wet=1-.43*Math.exp(-.42*((a+flip*2.35)**2+(b-9.83)**2))
    const color=tint([.375,.441,.362],d*wet)
    face(p(a,b,bottom),[pitchX,0,0],[0,pitchY,0],up,1,9,color)
    if(i%4===0||j%4===0){
      if(i%4===0)plate(a,b,bottom+.001,[.008,0,0],[0,pitchY,0],up,tint(iron,d))
      if(j%4===0)plate(a,b,bottom+.001,[pitchX,0,0],[0,.008,0],up,tint(iron,d))
    }
  }
  const backHeight=underside-bottom
  plate(-half,.14,bottom,[2*half,0,0],[0,0,backHeight],rear,[.075,.092,.075])
  for(const s of [-1,1]){
    const a=s<0?-half:stair
    plate(a,first,bottom,[half-stair,0,0],[0,0,backHeight],front,[.112,.117,.086])
    plate(a,first-.033,bottom,[half-stair,0,0],[0,0,.92],front,[.046,.072,.058])
    const X=s*half
    for(let i=0;i<14;i++){
      const b=.14+span*i/14,v=span/14,n=[-s,0,0]
      const c=luminance(s*3,b)*(.76+r()*.36)
      plate(X,b,bottom,[0,v,0],[0,0,backHeight],n,tint([.23,.281,.227],c))
      plate(X-s*.016,b,bottom,[0,v,0],[0,0,1.02],n,tint([.118,.209,.162],c))
    }
    for(const height of [.09,.93,1.04]){
      const delta=height===.09?.035:.016
      wire([X-s*.05,.2,bottom+height],[X-s*.05,first,bottom+height],delta,iron)
    }
    for(const b of [3.58,6.19,10.62,13.97,16.76]){
      const col=[.057,.069,.056]
      const cx=s*(2.73+(b===6.19?.26:0))
      solid(cx-.207,b-.18,bottom,cx+.207,b+.18,underside,col)
      solid(cx-.231,b-.209,bottom,cx+.231,b+.209,bottom+.163,iron)
      for(const z of [-2.32,-2.16]){
        solid(cx-.212,b-.188,z,cx+.212,b+.188,z+.061,ochre)
      }
    }
    // Long service lines with couplers and threaded rod hangers.
    for(let i=0;i<3;i++){
      const a=s*(2.12+.241*i),z=-1.24-.035*i
      const col=i===0?[.118,.054,.023]:i===1?[.138,.165,.141]:[.029,.058,.052]
      wire([a,.16,z],[a,first-.1,z],.081-i*.015,col,20,14)
      for(const b of [1.71,5.02,8.36,11.38,14.61]){
        wire([a,b,z],[a,b+.081,z],.104-i*.015,iron)
        if(i!==1)wire([a,b+.04,z],[a,b+.04,underside],.009,[.113,.133,.119])
        if(i===1)wire([a-.47,b+.04,z-.12],[a+.47,b+.04,z-.12],.021,iron)
      }
    }
  }
  for(const y of [2.44,5.36,11.09,14.78,16.69]){
    solid(-half,y-.098,-.974,half,y+.098,underside,[.058,.067,.06])
    plate(-half,y-.098,-.974,[2*half,0,0],[0,.196,0],down,[.029,.032,.028])
  }
  // Fluorescent trays, exposed tubes, and one empty set of tombstones.
  for(const [a,b,live] of [[-.91*flip,12.77,1],[1.44*flip,15.92,1],[.53,4.14,0]]){
    const z=-1.07
    for(const i of [-1,1]){
      wire([a+i*.48,b,underside],[a+i*.48,b,z],.006,iron)
      solid(a+i*.579-.034,b-.114,z-.059,a+i*.579+.034,b+.114,z+.08,iron)
    }
    solid(a-.64,b-.144,z,a+.64,b+.144,z+.073,iron)
    plate(a-.64,b-.144,z,[1.28,0,0],[0,.288,0],down,tint(tile,1.33))
    if(live)for(const d of [-.058,.058]){
      wire([a-.57,b+d,z-.046],[a+.57,b+d,z-.046],.024,aqua,21,10)
    }
  }
  // Electrical cabinets with recessed vents, an open fuse panel and a
  // diminishing row of tiny pilot lights. They flank the fallen camera.
  function cabinet(a,b,w,lit){
    const col=lit?[.142,.177,.133]:[.072,.081,.071]
    solid(a,b,bottom,a+w,b+.54,-1.34,col)
    solid(a,b-.012,bottom,a+w,b+.003,bottom+.168,iron)
    solid(a+.046,b-.024,-3.123,a+w-.046,b,-1.39,tint(col,.73))
    solid(a+.092,b-.036,-1.936,a+w-.092,b-.024,-1.497,iron)
    for(let i=0;i<7;i++){
      const h=-3.001+.049*i
      solid(a+.123,b-.052,h,a+w-.123,b-.023,h+.024,iron)
    }
    for(let i=0;i<3;i++){
      const cx=a+.17+i*(w-.34)/2
      solid(cx-.051,b-.055,-1.872,cx+.051,b-.036,-1.608,[.067,.064,.043])
      solid(cx-.031,b-.061,-1.855,cx+.031,b-.055,-1.779,off)
      solid(cx-.021,b-.067,-1.693,cx+.021,b-.058,-1.654,lit&&i===1?amber:[.116,.028,.011],lit&&i===1?21:20)
    }
    wire([a+w-.12,b-.079,-2.43],[a+w-.12,b-.079,-2.18],.016,[.38,.36,.33],11)
    for(const t of [.18,.43,.58])wire([a+t,b+.28,-1.34],[a+t,b+.28,underside],.024,iron)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const a=s*(2.09+i*.835)-.39
    cabinet(a,s===flip?12.09:15.04,.78,i===0||i===2)
  }
  // Cast-iron wheel and return pipe sit in the foreground at ankle height.
  const side=-flip*1.875
  wire([side,10.04,bottom],[side,10.04,-1.21],.081,rust,20,16)
  for(const z of [-3.23,-2.87,-2.64,-1.46]){
    wire([side,10.04,z],[side,10.04,z+.076],.108,iron)
  }
  wire([side,9.78,-2.54],[side,10.08,-2.54],.058,iron)
  const red=[.25,.025,.014]
  for(let i=0;i<20;i++){
    const wheel=j=>[side+.225*Math.cos(j*Math.PI/10),9.78,-2.54+.225*Math.sin(j*Math.PI/10)]
    wire(wheel(i),wheel(i+1),.018,red)
    if(i%5===0)wire([side,9.78,-2.54],wheel(i),.012,red)
  }
  // Leads sag over one corner of the broken slab and rest on the carpet.
  for(let j=0;j<3;j++){
    let lastPoint
    for(let i=0;i<=36;i++){
      const q=i/36,az=q*Math.PI*2+.31*j
      const a=flip*(1.85-.282*Math.sin(q*Math.PI)+.077*Math.sin(az*2)+j*.086)
      const point=[a,9.84+j*.081+q*.476,-.287-3.055*q]
      if(lastPoint)wire(lastPoint,point,.009+j*.002,iron)
      lastPoint=point
    }
    for(let i=0;i<=29;i++){
      const q=i/29
      const a=flip*(1.73+.541*Math.cos(9*q)+.07*j)
      const point=[a,10.27+q*2+.417*Math.sin(9*q)+j*.103,bottom+.015+j*.0017]
      wire(lastPoint,point,.01,iron);lastPoint=point
    }
  }
  // Torn sheets with printer rulings. Keep the centre landing clear.
  for(let i=0;i<23;i++){
    const a=(r()>.5?1:-1)*(.59+r()*1.41),b=6.44+r()*5.28
    const ag=r()*Math.PI*2,cs=Math.cos(ag),sn=Math.sin(ag)
    const h=bottom+.003+i*.00028
    const d=.39+.46*r(),paper=[d,d*.904,d*.67]
    const patch=(u,v,w,l,z,c)=>plate(a+u*cs-v*sn,b+u*sn+v*cs,h+z,[w*cs,w*sn,0],[-l*sn,l*cs,0],up,c)
    patch(0,0,.205,.28,0,paper)
    patch(.016,.038,.12,.021,.0005,tint(paper,.24))
    for(let line=0;line<7;line++)patch(.017,.094+.018*line,.081+r()*.083,.004,.0005,tint(paper,.32))
  }
  const drain=flip*1.165
  solid(drain-.19,10.53,bottom,drain+.19,10.96,bottom+.009,off)
  for(let j=0;j<=10;j++){
    const a=drain-.19+j*.038
    solid(a-.009,10.53,bottom+.011,a+.009,10.96,bottom+.024,[.12,.131,.107])
  }
  // The exposed second stairwell has no ceiling until the upper room.
  const shop=railShop(api,probe)
  const steps=20,dy=run/steps,dz=-bottom/steps
  for(let i=0;i<steps;i++){
    const y=first+i*dy,z=bottom+(i+1)*dz
    const c=.4+i/steps*.67,tread=tint([.512,.518,.373],c)
    const edge=tint([.232,.189,.122],c)
    plate(-stair,y,z,[2*stair,0,0],[0,dy,0],up,tread,1)
    plate(-stair,y,z-dz,[2*stair,0,0],[0,0,dz],front,edge)
    shop.nose(x(-stair+.002),x(stair-.002),y,z,1,42,tint(iron,c))
    plate(-stair,y+.014,z+.004,[2*stair,0,0],[0,.014,0],up,tint(ochre,c),42)
    if(i%4===0)for(const s of [-1,1]){
      const m=s*.99
      plate(m-.109,y-.005,z-.123,[.218,0,0],[0,0,.058],front,iron)
      plate(m-.093,y-.008,z-.103,[.186,0,0],[0,0,.017],front,amber,21)
    }
    for(const s of [-1,1]){
      const x0=s*stair
      plate(x0,y,bottom,[0,dy,0],[0,0,underside-bottom],[-s,0,0],tint([.168,.181,.144],c))
    }
  }
  // Old safety enamel on the rising flight fades into the light above.
  // The posts straddle the nosing line, with their feet on level treads.
  function probe(X,y,z){
    const t=Math.max(0,Math.min(1,(z-bottom)/(-bottom)))
    const d=(.37+.65*t)*(.875+.137*Math.cos(1.63*y+.65*(X-origin)))
    return [d,d*(1.07-.122*t),d*(1.03-.25*t)]
  }
  const yellow=[.53,.237,.035],jade=[.034,.093,.076]
  const foot=first-.311,head=last+.249,edge=stair+.113,corner=first-.118
  for(const s of [-1,1]){
    const a=1.316*s,X=x(a),outer=x(edge*s)
    // The lower stanchions return to the slab through sleeve anchors.
    shop.pipe(X,[[foot,bottom+.036],[foot,bottom+1,.144],[first,bottom+1,.13],
      [last,1,.119],[head,1,.11],[head,.036]],.027,yellow,14)
    shop.pipe(X,[[foot,bottom+.482],[first,bottom+.482,.09],[last,.482,.09],[head,.482]],.018,jade,10)
    for(const y of [foot,head]){
      const z=belowFloor(y),li=probe(X,y,z)
      shop.foot(X,y,z,li,true,.027)
      shop.turn(X,y,z,[[.048,.029],[.057,.032],[.074,.032],[.081,.027,.69]],li,null,12)
    }
    for(let i=0;i<steps;i+=3){
      const y=first+(i+.5)*dy,z=bottom+(i+1)*dz,h=belowFloor(y)+.482
      shop.upright(X,y,z,belowFloor(y)+.994,true,jade)
      shop.collar(X,y,h,jade)
      if(h>-.094)continue
      // Steel wall ties. Welded cleat, two exposed bolt heads and
      // a feathered contact shadow behind the wall plate.
      const wall=s*stair,flat=wall-s*.019,li=probe(X,y,h)
      plate(wall-s*.003,y-.146,h-.146,[0,.292,0],[0,0,.292],[-s,0,0],li,15)
      solid(Math.min(wall,flat),y-.066,h-.073,Math.max(wall,flat),y+.066,h+.073,
        li.map((v,k)=>v*jade[k]),42)
      wire([a,y,h],[flat,y,h],.016,tint(li,.67),43,8)
      for(const d of [-.043,.043]){
        const end=flat-s*.014
        wire([flat,y+d,h],[end,y+d,h],.011,li,43,6)
        solid(Math.min(end,end-s*.002),y+d-.007,h-.007,Math.max(end,end-s*.002),y+d+.007,h+.007,tint(li,.66),43)
      }
    }

    // The separate, higher railing frames the open shaft. Set it
    // back from the lip so each anchor plate bears on solid concrete.
    shop.pipe(outer,[[corner,.04],[corner,1.015,.145],[last,1.015,.145],[last,.04]],.026,jade)
    shop.pipe(outer,[[corner,.421],[last,.421]],.015,shop.ink,9)
    for(const y of [corner,last])shop.foot(outer,y,0,probe(outer,y,0),true,.026)
    for(let i=0;i<6;i++){
      const len=(last-corner)/6,y=corner+len*i
      if(i)shop.upright(outer,y,0,1.006,i>=3,jade)
      const li=probe(outer,y+len*.5,.07)
      solid(edge*s-.013,y,.021,edge*s+.013,y+len,.122,li.map((v,k)=>v*jade[k]),42)
      for(let j=1;j<=6;j++)shop.picket(outer,y+j*len/7,.106,1.005)
    }
  }
  const spanLight=probe(origin,corner,.87)
  for(const h of [.421,.872]){
    const col=h>.8?jade:shop.ink
    wire([-edge,corner,h],[edge,corner,h],h>.8?.026:.015,spanLight.map((v,k)=>v*col[k]),42,12)
  }
}
