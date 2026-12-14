import {postKit} from './post-kit.js'
import {printUV} from './printing.js'
const {unit,cross,sub,up,front,tint,paper,sides,brass,red,ink,tau}=postKit
const cotton=[.73,.659,.471],jute=[.531,.409,.248],slate=[.192,.22,.205]
const string=[.492,.384,.251]
const fillRings=[
  [0,.643],[.017,.844],[.041,.962],[.076,.995],[.102,.928],[.127,.983],
  [.157,.964],[.204,.989],[.273,.951],[.367,1],[.476,.977],[.554,.972],
  [.619,.959],[.682,.885],[.742,.739],[.781,.583],[.816,.421],[.835,.298],
  [.85,.196],[.86,.148],[.873,.164],[.894,.283],[.928,.384],[.966,.463],
  [.977,.487],[.982,.473],[.98,.431],[.956,.352],[.904,.135],[.889,.025]]
const openRings=[
  [0,.59],[.035,.85],[.081,.925],[.137,1],[.219,.944],[.325,.918],
  [.427,.956],[.563,.91],[.668,.887],[.773,.862],[.863,.922],[.933,.973],
  [.971,.988],[1,1],[.992,.931],[.913,.887],[.774,.788],[.633,.56],[.58,.04]]
const pinchRow=19,cuffRow=13
const bend=(n,k)=>Math.sign(n)*Math.abs(n)**k
// Blend the six cached irradiance directions for the uninterrupted
// curved normals. The cheaper major-axis lookup suits flat hardware.
function canvasLight(colour,c,n,q,a){
  const [x,y,z]=n,X=x*x,Y=y*y,Z=z*z
  const h=colour(c,[Math.sign(x)||1,0,0],q,a)
  const k=colour(c,[0,Math.sign(y)||-1,0],q,a)
  const b=colour(c,[0,0,Math.sign(z)||1],q,a)
  return [X*h[0]+Y*k[0]+Z*b[0],X*h[1]+Y*k[1]+Z*b[1],X*h[2]+Y*k[2]+Z*b[2]]
}
export function mailSack(t,r,x,y,z,w,d,h,open=false,stock=0,detail=true,filled=false){
  // The face of each sack flattens against the floor or its neighbours.
  // Narrow travelling folds converge on a tie, wider pleats hang from
  // four points of a rigid receiving hoop. UV follows the same rings.
  const rings=open?openRings:fillRings,n=detail?32:16
  const p=tau*r(),q=tau*r(),lean=(r()-.5)*.136,warp=(r()-.5)*.124
  const fx=Math.cos(p),fy=Math.sin(p)
  const fabric=[cotton,jute,slate,[.538,.557,.509]][stock]
  const stencil='postSack'+(stock===0||stock===3?1:0)
  const {api,pt,dir,colour,rod}=t
  const loop=[],mailLine=z+h*.741
  for(let i=0;i<rings.length;i++){
    const [f,size]=rings[i],points=[]
    for(let j=0;j<n;j++){
      const a=tau*j/n
      const crease=Math.sin(6*a+p+f*3.1+.77*Math.sin(9*f+a))
      const gather=Math.cos(11*a+q+Math.sin(7*f+a)*.76)
      const ridge=.051*crease+(.018+.09*f**3)*gather
      const base=.046*Math.sin(3*a+q+f*4)+.048*Math.sin(4*a+p-f*2.7)
      const loaded=open?1-f:f
      const twist=.067*Math.sin(q+f*5)*Math.sin(f*Math.PI)
      const exponent=open?.81-.482*f**5:f>.815?.937:.657
      const drape=.5-.5*Math.cos(a*4+q+f*2.67)
      const pleat=.5+.5*Math.sin(29*f+3*a+q)
      const crush=open?.129*loaded*drape:.114*(1-f)**2*drape*pleat
      const pull=1+Math.min(.026,ridge+base)-crush
      const radius=size*pull
      const flare=open?0:Math.min(1,Math.max(0,(f-.871)/.105))
      const line=.57*Math.cos(a+p)+.23*Math.sin(3*a+q)
      const rise=open?-.087*(.5+.5*Math.cos(a*4))*f**4+.012*crease*f:
        (.015*Math.sin(3*a+p)+.013*Math.sin(5*a+q))*f*f+.008*crease*f+
        .018*line*Math.sin(7*f)*Math.min(1,9*f)+.032*flare*line
      const s=bend(Math.cos(a+twist),exponent),v=bend(Math.sin(a+twist),exponent)
      // The tie pulls the cloth into a narrow, diagonally folded cuff.
      // Its lip bends over towards the centre of mass of the upper fold.
      const flatten=.612*flare*(s*fx+v*fy)
      const ox=w*radius*(s-fx*flatten)+lean*loaded**4+.029*flare*fx
      const oy=d*radius*(v-fy*flatten)+warp*loaded**4+.029*flare*fy
      const X=x+Math.min(w*1.018,Math.max(-w*1.018,ox))
      const Y=y+Math.min(d*1.018,Math.max(-d*1.018,oy))
      const Z=open&&filled&&i===16?mailLine:z+h*f+rise
      const shade=(.923+.154*crease+.106*gather-.69*crush)*
        (open?i>cuffRow?.216:.984:i>=26?.226:i===pinchRow?.41:i===0?.493:1)
      points.push({v:[X,Y,Z],shade})
    }
    loop.push(points)
  }
  for(let i=0;i<loop.length;i++)for(let j=0;j<=n;j++){
    const row=loop[i],k=j%n
    const {v,shade}=row[k]
    const du=sub(row[(k+1)%n].v,row[(k+n-1)%n].v)
    const dv=sub(loop[Math.min(loop.length-1,i+1)][k].v,loop[Math.max(0,i-1)][k].v)
    const normal=unit(cross(du,dv))
    const [u,s]=printUV(stencil,j/n,1-rings[i][0])
    const id=api.vert(pt(v),dir(normal),838,u,s,canvasLight(colour,fabric,normal,v,shade))
    if(i&&j)api.quad(id-n-2,id-n-1,id-1,id)
  }
  if(detail)for(const j of [0,n>>1]){
    for(let i=2;i<=(open?cuffRow:pinchRow);i++)rod(loop[i-1][j].v,loop[i][j].v,.0039,tint(fabric,.71),843,4)
  }
  if(open){
    // Leave the lip open. Staff clip bags by the four webbing loops.
    for(let k=0;k<4;k++){
      const i=n/8+n*k/4,v=loop[cuffRow][i].v
      const anchor=[x+Math.sign(v[0]-x)*w*.921,y+Math.sign(v[1]-y)*d*.925,z+h+.036]
      const a=loop[cuffRow][i-1].v,b=loop[cuffRow][i+1].v
      rod(a,anchor,.0076,fabric,843,5);rod(anchor,b,.0076,fabric,843,5)
      rod(anchor,[anchor[0],anchor[1],z+h+.069],.006,brass)
    }
    if(detail)for(let i=0;i<n;i++)rod(loop[cuffRow][i].v,loop[cuffRow][(i+1)%n].v,.005,clothEdge(fabric),843,4)
    t.shadow(x,y,0,w*2.55,d*2.77,.235,.47)
    if(filled){
      // The layer of compressed post takes the shape of the inner seam.
      // Use pairs of adjacent radial triangles, including at the join.
      const centre=[x,y,mailLine]
      const id=api.vert(pt(centre),up,841,.5,.5,colour(paper,up,centre,.58))
      const rim=loop[16].map(({v})=>api.vert(pt(v),up,841,.5+(v[0]-x)/(2*w),
        .5+(v[1]-y)/(2*d),colour(paper,up,v,.27)))
      for(let j=0;j<n;j+=2)api.quad(rim[j],rim[j+1],id,rim[(j+2)%n])
      return mailLine
    }
  }else{
    // One tightened cord, hanging lead seal and crumpled address tie.
    const wrap=loop[pinchRow],kn=wrap[n*3/4].v
    const cord=stock===1?[.451,.077,.046]:[.073,.17,.138]
    for(let j=0;j<n;j++)rod(wrap[j].v,wrap[(j+1)%n].v,.0095,cord,843,5)
    const knot=[kn[0]+.008,kn[1]-.016,kn[2]-.004]
    rod([kn[0]-.021,kn[1],kn[2]],knot,.0092,cord,843,6)
    rod([kn[0]+.017,kn[1],kn[2]],knot,.0083,cord,843,6)
    rod(knot,[kn[0]+.027,kn[1]-.052,kn[2]-.038],.0062,cord,843,6)
    rod(knot,[kn[0]-.024,kn[1]-.032,kn[2]-.063],.0053,cord,843,6)
    const loopEnd=[kn[0]+.018,kn[1]-.069,kn[2]-.033]
    rod(kn,[kn[0]+.052,kn[1]-.077,kn[2]-.013],.0037,cord,843)
    rod([kn[0]+.052,kn[1]-.077,kn[2]-.013],loopEnd,.0037,cord,843)
    rod(loopEnd,kn,.0033,cord,843)
    t.cap(loopEnd,front,.011,brass)
    const tagY=loopEnd[1]
    const u=.010*(r()-.5),drop=.112,spread=.071
    const a=[loopEnd[0]-spread*.5,tagY-.003,loopEnd[2]+.011],b=[a[0]+spread,tagY-.003,a[2]-u]
    const c=[a[0]+u,tagY-.126,a[2]-drop],e=[b[0]+u,c[1]+.014,b[2]-drop]
    t.quad(a,b,c,e,unit([0,-drop,.126]),[1,1,1],600,.93,'postTie'+(stock%4))
    t.shadow(x,y,z,w*2.2,d*2.19,.374)
  }
}
function clothEdge(c){return tint(c,.57)}

const packageStock=[[.451,.268,.122],[.337,.189,.078],[.579,.392,.218],[.463,.35,.231]]
// A slipped parcel may turn while all four corners still bear on the
// parcel below. The support rectangle is expressed in the parent's
// own axes, including when a whole tower came off a skewed barrow.
export function parcelSeat(parent,w,d,turn,side,back){
  if(!(w>0&&d>0&&w<=parent.w&&d<=parent.d))return null
  let x=0,y=0
  for(let i=0;i<8;i++){
    const c=Math.abs(Math.cos(turn)),s=Math.abs(Math.sin(turn))
    x=parent.w-(c*w+s*d)
    y=parent.d-(s*w+c*d)
    if(x>=0&&y>=0)break
    turn=i===6?0:turn*.61
  }
  const u=x*(side-.5),v=y*(back-.5)
  const c=Math.cos(parent.a),s=Math.sin(parent.a)
  return {x:parent.x+c*u-s*v,y:parent.y+s*u+c*v,w,d,a:parent.a+turn}
}
export function packet(t,r,x,y,z,w,d,h,full=true,mark=-1){
  const skin=packageStock[Math.floor(r()*packageStock.length)]
  const {face,block,shadow,label,sheet}=t
  const top=z+h,a=x-w*.5,b=y-d*.5
  const tape=tint(skin,.62+.29*r())
  block(x,y,z,w,d,h,skin,842,full?.006:0,16)
  shadow(x,y,z,w+.037,d+.034,.286,.136)
  const width=Math.min(.049,w*.185)
  face([x-width*.5,b,top+.001],[width,0,0],[0,d,0],up,tape,843)
  face([x-width*.5,b-.001,z+.007],[width,0,0],[0,0,h-.01],front,tape,843)
  const k=mark<0?Math.floor(r()*8):mark
  const size=Math.min(.154,w*.76,d*1.14)
  sheet('postEnv'+k,x+.04*w,y-.06*d,top+.0025,size,size*.625,(r()-.5)*.24)
  if(!full){
    const l=Math.min(.097,w*.43,h*1.35)
    if(k%3)label('postCase'+(k%2?0:2),x-.214*w,b-.002,z+h*.601,l,l*.394,600,1,.038*(k-3))
    else label('postOrder',x+w*.225,b-.002,z+h*.478,l*.72,l*.592,600,.933,-.071)
  }
  if(full){
    for(const s of sides){
      const cross=[a+(s<0?.132:.868)*w,b-.003,z]
      face(cross,[.005,0,0],[0,0,h+.003],front,string,843)
      face([cross[0],b,top+.003],[.005,0,0],[0,d,0],up,string,843)
      const q=[x+s*(w*.5+.002),y,z+h*.5]
      const width=Math.min(.158,d*.79,h*1.76)
      t.print('postCase'+(k%3),q,[0,s*width,0],[0,0,-width*.4],[s,0,0])
    }
    const l=Math.min(.134,w*.52,h*1.39)
    label(k%2?'postOrder':'postLabel',x+.19*w,b-.002,z+h*.534,l,l*.67,600,1,.041)
    for(const s of sides){
      const X=s<0?a:a+w
      for(const line of [0,1]){
        const end=line?z+.014:top-.014
        t.rod([X,y,z+h*.5],[X,y+(line?.43:-.43)*d,end],.0018,tint(skin,.57),842,4)
      }
    }
  }
}

export function letterPile(t,r,x,y,z,w,d,h,disorder,detail=0,stock=0,compact=false,limits=null){
  // A tied bundle stays square, loose letters divide into slipping
  // sheaves. Project all four corners into the usable bay before
  // allowing a leaf to slip. It can slide to a divider, never through it.
  const {face,sheet,shadow}=t
  function settle(a,b,angle,width,depth){
    if(!limits)return [a,b,angle]
    // Allow the tied band's 1 mm overhang at the leading edge.
    const half=limits[0]-.0014,near=limits[1]+.0014,far=limits[2]-.0014
    let u,v
    for(let i=0;i<5;i++){
      const co=Math.cos(angle),si=Math.abs(Math.sin(angle))
      u=.5*(co*width+si*depth)
      v=.5*(si*width+co*depth)
      if(u<=half&&2*v<=far-near)break
      angle=i===3?0:angle*.667
    }
    return [Math.max(x-half+u,Math.min(x+half-u,a)),Math.max(near+v,Math.min(far-v,b)),angle]
  }
  const tied=h>.026&&r()<.21+.068*detail
  const layers=compact||tied||h<.026?1:h>.054&&detail&&disorder>.35?3:r()<.342+.29*disorder?2:1
  const initial=(r()-.5)*(.051+.193*disorder)
  const step=h/layers,leaf=detail&&h<.004?2:detail
  const casts=!compact&&(detail||r()<.44)
  let ox=x,oy=y,angle=initial,width=w,depth=d
  for(let k=0;k<layers;k++){
    const edge=tint([paper,[.741,.689,.583],[.642,.681,.666],[.764,.611,.403]][(stock+k)%4],.782+.227*r())
    if(k){
      const f=.002+.012*disorder
      ox+=(r()-.5)*f*2;oy+=(r()-.5)*f*2
      angle=initial+(r()-.5)*(.056+.173*disorder)
      width=w*(.894+.099*r());depth=d*(.917+.076*r())
    }
    ;[ox,oy,angle]=settle(ox,oy,angle,width,depth)
    if(!k&&casts)shadow(ox,oy,z,w+.034,d+.036,detail?.453:.291,.141)
    const co=Math.cos(angle),si=Math.sin(angle)
    const p=(u,v,h)=>[ox+co*u-si*v,oy+si*u+co*v,h]
    const right=[co*width,si*width,0],back=[-si*depth,co*depth,0]
    const a=width*.5,b=depth*.5
    const base=z+k*step,top=base+step
    if(h>.003){
      face(p(-a,-b,base),right,[0,0,step],[si,-co,0],edge,841)
      for(const s of sides)face(p(s*a,-b,base),back,[0,0,step],[s*co,s*si,0],edge,841)
    }
    sheet('postEnv'+(stock+layers-k-1)%8,ox,oy,top+.00042,width,depth,angle)
    if(tied){
      const c=r()<.5?red:[.616,.468,.258],size=.005+.005*r()
      const X=(r()-.4)*.52*width
      face(p(X,-b-.001,base),[co*size,si*size,0],[0,0,step+.002],[si,-co,0],c,843)
      face(p(X,-b,top+.0016),[co*size,si*size,0],back,up,c,843)
      if(detail)face(p(-a,-size*.5,top+.0023),right,[-si*size,co*size,0],up,c,843)
    }
  }
  if(tied)return
  for(let i=0;i<leaf;i++){
    const off=(r()-.5)*(.009+disorder*.027)
    const yaw=angle+(r()-.5)*(.068+disorder*.461)
    const [a,b,turn]=settle(ox+off,oy-off,yaw,width,depth)
    sheet('postEnv'+Math.floor(r()*8),a,b,z+h+.0011*(1+i),width,depth,turn)
  }
}
