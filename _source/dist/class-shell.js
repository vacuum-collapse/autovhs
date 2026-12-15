import {down,up,schoolFitting,steel,ink,seal,ivory,tone,dye,cream} from './class-fit.js'
import {wallPoint} from './class-catalogue.js'
import {outward} from './class-graph.js'

// Each strip ends on a real adjoining strip. The lit floor grid never
// bridges a closed room, or a hole left under an open threshold.
const floorColour={
  lino:[[.342,.355,.283],[.436,.354,.264],[.271,.321,.302],[.414,.389,.262]],
  tile:[[.441,.489,.414],[.559,.519,.41],[.414,.451,.463],[.518,.517,.433]],
  parquet:[[.271,.128,.052],[.343,.157,.056],[.294,.158,.083],[.384,.203,.093]]
}
function deck(api,c,x,y,X,Y,H,floor){
  const n=Math.ceil((X-x)/.264),k=Math.ceil((Y-y)/.264)
  let dyeFloor=floorColour[floor][c.style]
  if(floor==='lino'&&c.paint.lino){
    const {stock,reach}=c.paint.lino
    dyeFloor=dyeFloor.map((v,i)=>v+(stock[i]-v)*reach)
  }
  const m=floor==='tile'?642:floor==='parquet'?641:640
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const a=x+(X-x)*i/n,b=y+(Y-y)*j/k
    const L=api.light(a,b,0,up,true)
    const v=api.vert([a,b,0],up,m,a,b,dye(L,dyeFloor))
    if(i&&j)api.quad(v-n-2,v-n-1,v-1,v)
  }
  api.face([x,y,H],[X-x,0,0],[0,Y-y,0],down,2,.48)
}

// Profile edges are in the plane normal to the rail. Sample along a
// long skirting so a doorway or a dead lamp can break its highlight.
function run(f,a,b,profile,m,albedo,left=0,right=0){
  const {api}=f,n=Math.ceil((b-a)/1.07)
  for(let j=1;j<profile.length;j++){
    const [v,z,g]=profile[j-1],[V,Z]=profile[j]
    const len=Math.hypot(V-v,Z-z),no=f.axis([0,(Z-z)/len,(v-V)/len])
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*i/n,light=api.light(...f.to([u,.063,z+.018]),f.frontN)
      const C=dye(light,albedo,g)
      const slope=left+(right-left)*i/n
      const k=api.vert(f.to([u+slope*v,v,z]),no,m,i/n,0,C)
      api.vert(f.to([u+slope*V,V,Z]),no,m,i/n,1,C)
      if(i)api.quad(k-2,k-1,k,k+1)
    }
  }
}

function lining(f,lo,hi,z,Z,m,paint){
  const {api,frontN}=f
  const nu=Math.ceil((hi-lo)/.473),nv=Math.ceil((Z-z)/.456)
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const p=f.to([lo+(hi-lo)*i/nu,0,z+(Z-z)*j/nv])
    const L=api.light(...p,frontN),gain=p[2]<.01?.691:p[2]>2.725&&j===nv?.812:1
    const v=api.vert(p,frontN,m,i/nu,j/nv,dye(L,paint,gain))
    if(i&&j)api.quad(v-nu-2,v-nu-1,v-1,v)
  }
}
function panelling(f,scheme,lo,hi,H,gap=0,wet=false,publicSide=false,lintel=2.158,opening=null){
  const outside=opening&&publicSide?-1:1
  const h=wet?1.672:publicSide?scheme.dado||1.086:1.021
  function section(a,b){
    if(b-a<.0001)return
    lining(f,a,b,0,h,wet?642:644,wet?[.742,.739,.647]:publicSide?scheme.band:tone(scheme.band,1.22))
    const pane=opening?.window
    if(pane&&pane.lo>=a&&pane.hi<=b){
      lining(f,a,pane.lo,h,H,643,scheme.wall)
      lining(f,pane.hi,b,h,H,643,scheme.wall)
      lining(f,pane.lo,pane.hi,h,pane.z,643,scheme.wall)
      lining(f,pane.lo,pane.hi,pane.Z,H,643,scheme.wall)
    }else lining(f,a,b,h,H,643,scheme.wall)
    const trim=wet?[.162,.184,.166]:publicSide?scheme.trim:tone(scheme.trim,1.193)
    const l=a+(gap&&a>lo?.067:0),r=b-(gap&&b<hi?.067:0)
    const start=a===lo?outside:0,end=b===hi?-outside:0
    run(f,l,r,[[.032,.0009,.67],[.022,.008,.69],[.016,.031,.88],[.016,.111,1.46],[.006,.119,.66],[0,.119]],644,trim,start,end)
    if(wet)run(f,l,r,[[.012,h-.007,.966],[.012,h,1.41],[0,h+.004]],646,steel,start,end)
    else run(f,l,r,[[0,h-.039,.371],[.031,h-.033,.914],[.031,h+.013,1.36],[.024,h+.021,1.192],[0,h+.022]],644,trim,start,end)
  }
  if(!gap)section(lo,hi)
  else{
    section(lo,-gap)
    section(gap,hi)
    if(opening?.transom){
      lining(f,-gap,gap,lintel,2.273,643,scheme.wall)
      lining(f,-gap,gap,2.593,H,643,scheme.wall)
    }else lining(f,-gap,gap,lintel,H,643,scheme.wall)
  }
  run(f,lo,hi,[[0,H-.049,.472],[.024,H-.043,1.104],[.024,H]],644,tone(scheme.wall,.886),outside,-outside)
}

function endWall(api,W,y,n,center,scheme,H){
  const f=schoolFitting(api,{x:center,y,nx:0,ny:n})
  panelling(f,scheme,-W+center*n,W+center*n,H,1.215,false,true,2.27)
  for(const s of [-1,1]){
    f.block(s*1.215,-.077,0,.137,.258,2.304,644,scheme.trim)
    f.block(s*1.193,.052,.04,.021,.011,2.196,644,scheme.band)
  }
  f.block(0,-.077,2.216,2.566,.258,.108,644,scheme.trim)
  f.block(0,-.066,.001,2.354,.17,.008,646,steel)
}

// Flat steel trimmer and shuttering to one side of the light. The
// panes are wired, reeded glass. Clerestory cills sit above the doors.
function borrowedLight(api,b,index){
  const f=schoolFitting(api,wallPoint(b,index))
  const span=(index%2?b.Y-b.y:b.X-b.x)-.836
  const z=2.985,h=b.height-z-.218,n=Math.max(2,Math.floor(span/1.26)),step=span/n
  const rail=tone(cream,.554)
  f.front(0,.018,z,span,h,644,ink)
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*step
    f.face([u-step*.5+.039,.037,z+.036],[step-.078,0,0],[0,0,h-.079],[0,1,0],658,
      [.511,.667,.811],1.7)
    f.block(u,.07,z+h*.724,step,.042,.037,644,rail,0,true)
  }
  for(let i=0;i<=n;i++)f.block((i-n*.5)*step,.061,z,.056,.097,h,644,cream,0,true)
  f.block(0,.078,z-.043,span+.174,.153,.079,645,[.261,.167,.085])
  f.block(0,.063,z+h-.042,span+.067,.111,.063,644,cream)
}

function hanging(api,[x,y,z,energy,r,g,b],top){
  const f=schoolFitting(api,{x,y,nx:0,ny:-1},[.62,.608,.533])
  for(const s of [-1,1]){
    const u=s*.494
    f.rod([u,0,z+.081],[u,0,top],.0065,646,steel,5)
    f.block(u,0,top-.037,.127,.096,.037,644,cream)
  }
  f.block(0,0,z+.022,1.263,.268,.083,644,[.514,.502,.42])
  f.face([-.602,-.122,z+.021],[1.204,0,0],[0,.244,0],down,21,
    [.61*energy*r,.617*energy*g,.691*energy*b])
  for(const s of [-1,1]){
    f.block(s*.608,0,z-.019,.041,.242,.051,644,cream)
    const L=[2.19*r,2.17*g,2.31*b].map(t=>t*energy)
    f.rod([-.597,s*.077,z],[.597,s*.077,z],.017,21,L,8)
    f.block(0,.131*s,z-.014,1.239,.011,.036,644,ivory)
  }
}

function tallCeiling(api,b){
  const tall=b.use==='high'
  const f=schoolFitting(api,b.origin)
  const n=Math.ceil(b.d/2.77),length=b.w-.352
  for(let i=0;i<n;i++){
    const y=(i+.5)*(b.d-.352)/n
    f.block(0,y,b.height-.138,length,.181,.138,tall?644:645,tall?cream:[.213,.094,.031])
    f.block(0,y,b.height-.151,length,.141,.016,644,tall?[.424,.411,.351]:ink)
  }
  if(tall){
    borrowedLight(api,b,b.returnWall)
    borrowedLight(api,b,(b.returnWall+2)%4)
  }
}

export function teachingShell(room,api){
  const {custom:c,width:W,depth}=room,scheme=c.paint,H=c.campus?.publicHeight||2.76
  for(const h of c.halls){
    const l=h.p-h.width*.5,r=h.p+h.width*.5
    deck(api,c,...(h.axis?[l,h.lo,r,h.hi]:[h.lo,l,h.hi,r]),H,c.floor)
  }
  for(const id of c.visit){
    const b=c.blocks[id]
    deck(api,c,b.x,b.y,b.X,b.Y,b.height,b.floor)
    if(b.height>2.76)tallCeiling(api,b)
  }
  for(const b of c.blocks)if(b.court){
    for(const {face,x,y} of b.ports){
      const [nx,ny]=outward[face],v=face%2?y:x,d=nx||-ny
      const a=((face%2?b.y:b.x)-v)*d,r=((face%2?b.Y:b.X)-v)*d
      const lo=Math.min(a,r),hi=Math.max(a,r)
      const half=face===b.enter||face===b.leave?b.court.gap:0
      const hall=schoolFitting(api,{x,y,nx,ny})
      panelling(hall,scheme,lo,hi,H,half,false,true,b.court.top)
      const inner=schoolFitting(api,{x:x-.176*nx,y:y-.176*ny,nx:-nx,ny:-ny})
      panelling(inner,scheme,-hi+.176,-lo-.176,b.height,half,false,false,b.court.top)
      if(!half)continue
      for(const s of [-1,1]){
        hall.block(s*half,-.081,.001,.139,.253,b.court.top,645,scheme.trim)
        hall.block(s*(half-.013),.063,0,.023,.014,b.court.top,646,steel)
        hall.block(s*(half-.023),-.217,0,.055,.041,b.court.top,644,scheme.band)
      }
      hall.block(0,-.094,b.court.top-.057,half*2+.194,.247,.144,645,scheme.trim)
      hall.block(0,-.061,.001,half*2,.218,.005,646,steel)
    }
  }
  for(const panel of c.panels){
    const {lo,hi,open,visible,width,x,y,nx,ny,block}=panel
    const b=c.blocks[block]
    const f=schoolFitting(api,panel)
    panelling(f,scheme,lo,hi,H,visible?width*.5:0,false,true,2.158,panel)
    if(b.use==='closed')continue
    const inner=schoolFitting(api,{x:x-.176*nx,y:y-.176*ny,nx:-nx,ny:-ny})
    const reverse={transom:panel.transom}
    if(panel.window)reverse.window={...panel.window,lo:-panel.window.hi,hi:-panel.window.lo}
    panelling(inner,scheme,-hi+.176,-lo-.176,b.height,open?width*.5:0,b.use==='wash'||b.use==='cook',false,2.158,reverse)
  }
  for(const s of [-1,1]){
    const f=schoolFitting(api,{x:s*W,y:depth*.5,nx:-s,ny:0})
    panelling(f,scheme,-depth*.5,depth*.5,H,0,false,true)
  }
  endWall(api,W,.194,1,room.entry,scheme,H)
  endWall(api,W,depth-.194,-1,c.exit,scheme,H)
  for(const light of c.practicals){
    if(light[2]<2.8)continue
    const [x,y]=light
    const b=c.blocks.find(a=>x>a.x&&x<a.X&&y>a.y&&y<a.Y)
    if(!b?.court)hanging(api,light,b?.height||H)
  }
}
