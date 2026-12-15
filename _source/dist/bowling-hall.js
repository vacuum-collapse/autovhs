// The old equipment remains full size in each bank. Rotate its own
// backplates, restraints, score text, rollers and service openings with
// the pin room. The wall survey and light positions stay in world axes.
import {venue} from './venue.js'
import {alleyPoint,alleyPair} from './bowling-plan.js'
import {clubFixtures} from './bowling-club.js'

const {abs,min}=Math
const front=[-1,0,0],down=[0,0,-1],up=[0,0,1],pair=[-1,1]
const white=[.667,.632,.517],navy=[.023,.056,.073],steel=[.238,.254,.271]
const black=[.009,.012,.013],gold=[.862,.419,.039],red=[.534,.051,.026]
const shades=[[red,[.041,.184,.187]],[[.016,.192,.174],[.512,.051,.028]],
  [[.267,.083,.029],[.037,.154,.215]],[[.096,.048,.157],[.071,.223,.241]]]

function equipment(room,api,b){
  const {sign}=room.custom
  const {dx,dy}=b
  const o=([u,v,z])=>[...alleyPoint(b,u,v),z]
  const normal=([u,v,z])=>[dx*u-dy*v,dy*u+dx*v,z]
  const kit=venue(room,{...api,vert:(p,n,m,u,v,c)=>{
    if(m===905)u+=2*b.angle
    if(m===591||m===592){
      const scale=m===592&&b.gutter!=null?2:1
      u=scale*dx*sign;v=scale*dy
    }
    return api.vert(p,n,m,u,v,c)
  }})
  const P=p=>kit.p(o(p)),N=n=>kit.p(normal(n))
  // Guard rails have their own axis for the sweep. The pins and cradle
  // only travel in Z and so take the usual pinsetter clock unchanged.
  function guard(x,y,z,w,d,h,color){
    const a=[x,y,z+.5*h],half=[w*.5,d*.5,h*.5]
    for(let axis=0;axis<3;axis++)for(const s of pair){
      const n=[0,0,0],u=(axis+1)%3,v=(axis+2)%3
      n[axis]=s
      for(const j of pair)for(const k of pair){
        const p=a.slice()
        p[axis]+=s*half[axis];p[u]+=j*half[u];p[v]+=k*half[v]
        const id=api.vert(P(p),N(n),590,dx*sign,dy,color)
        if(j>0&&k>0)api.quad(id-3,id-2,id-1,id)
      }
    }
  }
  return {sign,p:P,
    block:(x,y,z,w,d,h,c,m,r)=>{
      if(m===903&&b.angle)return guard(x,y,z,w,d,h,c)
      kit.block(...alleyPoint(b,x,y),z,dy?d:w,dy?w:d,h,c,m,r)
    },
    panel:(a,u,v,n,...rest)=>kit.panel(o(a),normal(u),normal(v),normal(n),...rest),
    label:(text,x,y,z,n,...rest)=>kit.label(text,...o([x,y,z]),normal(n),...rest),
    rod:(a,c,...rest)=>kit.rod(o(a),o(c),...rest),
    lathe:(x,y,z,...rest)=>kit.lathe(...o([x,y,z]),...rest)
  }
}

function installDeck(g,b,color,second,tenpins){
  const {block,panel,label,rod}=g
  for(let j=0;j<b.n;j++)for(const s of pair){
    const y=alleyPair(b,j)+.825*s
    const id=b.first+2*j+(s===b.dir?1:0)
    const trim=b.trim.find(a=>a.y===y)
    const retreat=trim?.short?18.29-trim.depth:0
    const end=19.538-retreat
    tenpins(g,y,y===b.live,retreat)
    block(end+.123,y,0,.179,1.644,2.913,black)
    block(end-1.118,y,1.064,1.362,1.643,1.827,color)
    block(end-1.788,y,1.108,.068,1.638,1.583,second)
    block(end-1.831,y,1.114,.073,1.641,.129,navy)
    block(end-1.842,y,1.227,.055,1.641,.194,gold)
    block(end-1.837,y,2.324,.043,1.641,.077,white)
    for(const d of pair){
      block(end-1.821,y+d*.786,1.082,.117,.046,1.654,steel)
      block(end-1.829,y+d*.649,2.49,.019,.261,.086,[.817,.078,.021])
      for(let k=0;k<3;k++)block(end-1.853,y+d*(.551+.083*k),2.498,.015,.026,.063,white)
    }
    if(b.fixture===2)for(let k=0;k<4;k++){
      const z=1.566+k*.136
      block(end-1.834,y-.661,z,.031,.198,.033,gold)
      block(end-1.834,y+.661,z,.031,.198,.033,gold)
    }
    label(String(id),end-1.849,y,1.871,front,.528,white,.984,{emissive:true})
    block(end-1.458,y,1.021,.39,1.316,.043,[1.42,1.291,1.074])
    const len=trim&&!trim.short?trim.depth+.164:end
    for(const k of pair){
      block(.5*len,y+k*.684,.001,len,.281,.009,navy)
      block(.5*len,y+k*.798,.01,len,.051,.061,steel)
      block(.5*len,y+k*.558,.01,len,.016,.018,steel)
    }
    block(0,y,.001,.083,1.639,.006,navy)
    for(let k=-3;k<=3;k++){
      const x=4.47-.219*abs(k),v=y+k*.135
      rod([x-.073,v,.006],[x+.063,v,.006],.011,navy,20,5)
      for(const d of pair)rod([x+.068,v,.006],[x+.021,v+.028*d,.006],.009,navy,20,5)
      block(-1.19,v,.001,.023,.023,.003,navy)
    }
    // A spare mask can lead into another row only a few metres away.
    // Other lanes run into a brick pier. These can never be live lanes.
    if(trim&&!trim.short){
      block(trim.depth,y,0,.724,1.628,2.985,steel)
      panel([trim.depth-.364,y-.814,.011],[0,1.628,0],[0,0,2.961],front,[.452,.41,.348],20,.381)
      for(const h of [.39,1.63,1.76])block(trim.depth-.367,y,h,.032,1.633,.079,color)
      // Retain both the number and the red pin lamps in the blocked lane.
      block(trim.depth-.39,y,1.831,.105,.904,.582,navy)
      label(String(id),trim.depth-.447,y,2.131,front,.344,white,.683,{emissive:true})
      for(let i=-2;i<=2;i++)block(trim.depth-.389,y+i*.138,.979,.056,.075,.087,[.968,.032,.005])
    }
  }
}

function receipt(g,y,c){
  const {block,panel,label}=g
  block(-5.14,y,.021,.332,.291,.761,navy,20,.036)
  block(-5.143,y,.73,.375,.314,.155,c,20,.024)
  block(-5.166,y,.876,.052,.213,.013,black)
  block(-5.306,y,.789,.07,.218,.029,white)
  panel([-5.167,y-.097,.887],[0,.194,0],[0,0,.023],front,[.887,.868,.671],593,.01)
  label('COPY',-5.311,y,.689,front,.035,white,.164)
}
function partition(g,b){
  const {block,label}=g
  for(const {v,solid,begin,finish,count} of b.screens){
    const w=finish-begin,centre=(begin+finish)*.5
    block(centre,v,solid?2.614:.818,w,.225,.057,steel)
    block(centre,v,solid?2.684:2.284,w,.214,.047,navy)
    block(begin-.023,v,.008,.046,.263,2.756,navy)
    for(const y of pair)block(begin-.053,v+y*.088,.118,.029,.037,2.404,steel)
    if(!solid){
      for(let j=0;j<=count;j++)
        block(begin+.097+(w-.195)*j/count,v,.795,.124,.233,1.603,steel)
    }
    const number=b.first+Math.round((v*b.dir+b.w)*2/3.3)
    block(begin-.071,v,1.546,.028,.222,.316,black)
    label(String(number),begin-.092,v,1.69,front,.11,white,.203,{emissive:true})
  }
}

// The far monitor is visible from the return flank. Give it a tube
// enclosure, a vent and a power lead emerging from the hanging mast.
function monitorBack(g,y){
  const {block,rod}=g
  block(-3.663,y,2.092,.133,.891,.437,navy,20,.037)
  block(-3.581,y,2.175,.036,.574,.271,black)
  for(let j=-7;j<=7;j++)block(-3.554,y+j*.034,2.199,.022,.013,.202,steel)
  block(-3.682,y-.573,2.376,.038,.122,.094,white)
  rod([-3.657,y+.261,2.522],[-3.724,y+.341,2.796],.015,black)
  rod([-3.724,y+.341,2.796],[-4.122,y+.389,2.961],.015,black)
  rod([-4.122,y+.389,2.961],[-4.094,y+.389,3.702],.014,black)
}
function bankLights(g,b,title,color){
  const {block,panel,label,rod}=g
  const w=b.w*2
  const a=b.beam
  // The lowered lid starts behind the illuminated fascia. No plate,
  // tube or ceiling rail may pass in front of the illuminated letters.
  const lip=a+.154
  panel([lip,-b.w,2.978],[19.782-lip,0,0],[0,w,0],down,[.53,.516,.444],20,.956)
  for(let j=0;j<b.n;j++){
    const y=alleyPair(b,j)
    for(const u of [-6.631,-2.492,2.915,8.11,14,18.41]){
      const h=u>0?2.826:3.26
      if(u<0)for(const k of pair)
        rod([u+.796*k,y,h+.073],[u+.796*k,y,3.714],.013,steel)
      block(u,y,h,2.003,.365,.092,steel)
      for(const t of pair)block(u,y+t*.092,h-.025,1.927,.067,.023,[2.02,1.984,1.71])
    }
  }
  block(a,0,2.51,.316,w,1.174,color)
  for(const z of [2.568,2.73,3.28])block(a-.174,0,z,.045,w-.063,.054,gold)
  label(title,a-.207,0,3.016,front,min(.313,w*.046),white,min(w-.52,8.441),{font:'serif',emissive:true})
  if(w>11.212)for(const k of pair)for(let i=0;i<3;i++){
    const y=k*(.5*w-.47-.29*i)
    rod([a-.207,y,2.79],[a-.207,y-k*.273,3.22],.037,white)
  }
  for(let v=-b.w;v<=b.w+.014;v+=.825){
    block((19.782+lip)*.5,v,2.938,19.782-lip,.026,.038,steel)
    block((-9.102+a-.158)*.5,v,3.613,9.102+a-.158,.041,.092,steel)
  }
}

function chairs(g,seat,y,color,second){
  const {block,lathe,rod}=g
  const u=-8.612
  block(u,y,.26,.136,2.631,.121,steel)
  for(const s of pair)block(u,y+s*.891,.002,.68,.131,.26,navy)
  for(let j=0;j<seat.slot;j++){
    const v=y+(j+.5-seat.slot*.5)*.54,col=j%2?color:second
    block(u,v,.371,.581,.512,.105,col,20,.047)
    block(u-.23,v,.426,.121,.512,.439,col,20,.057)
    block(u+.064,v,.478,.341,.417,.016,navy)
    for(const side of pair)block(u-.237,v+side*.188,.811,.141,.019,.019,steel)
  }
  if(!seat.booth)return
  block(-10.156,y,.001,.417,.528,.743,steel)
  block(-10.156,y,.741,.961,2.203,.061,white,20,.027)
  if(seat.cup){
    lathe(-10.051,y-.402,.805,[[.036,0],[.051,.15],[0,.152]],red)
    rod([-10.051,y-.402,.951],[-10.024,y-.391,1.054],.004,white)
    block(-10.241,y+.319,.806,.224,.342,.006,[.636,.658,.591])
    for(let i=0;i<5;i++)block(-10.27+i*.027,y+.319,.812,.002,.288,.001,steel)
  }
}

export function fitAlley(room,api,g,tools){
  const {tenpins,returnRack,laneOiler}=tools
  const c=room.custom,q=c.club
  const colors=shades[(c.theme+room.profile.edition)%shades.length]
  const name=['NORTH   STAR','ASTOR   BOWL','RIVERSIDE   TENPIN','PARK   LANES'][room.profile.edition]
  const panels=venue(room,{...api,vert:(p,n,m,u,v,c)=>api.vert(p,n,m,m===908?-q.carpet:u,v,c)})
  clubFixtures(room,panels,colors)
  if(c.oiler)laneOiler(g,c.oiler.y)
  for(const [index,b] of q.banks.entries()){
    const [color,second]=index?[colors[1],colors[0]]:colors
    const kit=equipment(room,api,b)
    const oiled=c.oiler&&b.angle===0&&abs(c.oiler.y-b.y)<b.w
    kit.panel([-5.46,-b.w,0],[25.304,0,0],[0,2*b.w,0],up,[.769,.581,.324],oiled?909:592,.483)
    installDeck(kit,b,color,second,tenpins)
    partition(kit,b)
    bankLights(kit,b,index?'LEAGUE   BOWL':name,color)
    for(let j=0;j<b.n;j++){
      const y=alleyPair(b,j)
      const cue=j===0&&b.house?0:b.display&&j===b.n-1?6:1
      returnRack(kit,y,cue,color,api.rand)
      monitorBack(kit,y)
      if(b.paper===j)receipt(kit,y+.423,color)
    }
    if(b.gutter!=null){
      const ball=Array.from({length:15},(_,i)=>[.108*Math.sin(i*Math.PI/14),-.108*Math.cos(i*Math.PI/14)])
      kit.lathe(17.362,b.gutter,.111,ball,[.897,.248,.052],591,24)
    }
    for(const seat of b.seats)chairs(kit,seat,alleyPair(b,seat.j),color,second)
  }
}
