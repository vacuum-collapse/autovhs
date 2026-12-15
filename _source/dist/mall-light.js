// Pale stone, oak veneer, oxide-coloured brass and powder-coated steel.
// Colour is stored in linear reflectance. The original slab remains under
// every refit, including the later yellow and oak finish overrides.
const {floor,min,max,abs,sqrt,exp}=Math
const clip=t=>max(0,min(1,t))
const smooth=t=>(t=clip(t),t*t*(3-2*t))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const themes=[
 [[.495,.379,.297],[.079,.161,.143],[.371,.153,.104],[.136,.211,.174],[.551,.349,.232]],
 [[.552,.457,.364],[.126,.165,.191],[.367,.122,.098],[.123,.067,.053],[.593,.408,.317]],
 [[.469,.393,.354],[.124,.142,.156],[.323,.184,.174],[.162,.097,.117],[.382,.274,.25]],
 [[.506,.417,.289],[.214,.196,.134],[.309,.149,.084],[.072,.152,.108],[.577,.357,.213]]
]
export function precinctPalette(room){
  const {age,material}=room.profile
  const [stone,slate,border,paint,granite]=themes[room.custom.styleIndex]
  const yellow=material==='yellow',wood=material==='wood'
  return {stone,slate,border,granite,paint,
    floorMat:wood?333:material==='paint'?321:320,
    floor:yellow?[.631,.523,.297]:wood?[.389,.231,.124]:stone,
    wall:yellow?[.682,.583,.21]:mix([.761,.748,.685],[.596,.534,.417],age),
    ceiling:mix([.736,.728,.665],[.584,.547,.463],age),
    pier:yellow?[.689,.556,.267]:mix([.719,.693,.587],granite,.237+.267*age),
    ivory:[.872,.83,.681],paper:[.859,.812,.717],porcelain:[.634,.659,.641],
    nickel:[.682,.689,.671],stainless:[.422,.427,.416],zinc:[.303,.314,.332],
    trim:[.447,.391,.316],brass:[.598,.399,.188],bronze:[.209,.151,.093],
    oak:[.385,.198,.078],cherry:[.204,.081,.039],walnut:[.121,.056,.031],
    ink:[.016,.019,.018],rubber:[.021,.021,.022],iron:[.046,.058,.063],
    burgundy:[.252,.039,.037],wine:[.158,.048,.045],navy:[.029,.073,.116],
    evergreen:[.044,.117,.086],white:[1,1,1],blush:[.708,.483,.395],
    opal:[.963,1.003,.967],honey:[1.143,.901,.584]}
}

// Integrate several broad strips of the north light. The deck, both
// flights and the end walls cast penumbrae into the arcade. This is
// independent of the little fittings under the overhanging galleries.
export function precinctLight(room){
  const c=room.custom,p=room.profile
  const {centerX:X,centerY:Y,upper,soffit,cap,voidWidth:W,wellStart:A,wellEnd:B,
    inStart,inEnd,outStart,outEnd,south,north,retail}=c
  const level=2**(1.47*(p.lighting-.5)),bounce=p.bounce??1
  const mean=c.roof?(c.roof.reduce((a,b)=>a+b)-c.roof[0]*.5)/(c.roof.length-1):.559
  const roof=cap+c.pitch*mean,day=level*(.839+.072*c.canopy)*(c.sails?.83:1)
  const lights=new Map(),cell=(x,y)=>floor(x*.5)+floor(y*.5)*128
  for(const l of room.emitters||[]){
    if(l.z>cap+.31)continue
    const a=2*floor(l.x/2),b=2*floor(l.y/2)
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const x=a+2*i+1,y=b+2*j+1
      if((x-l.x)**2+(y-l.y)**2>77)continue
      const k=cell(x,y)
      if(!lights.has(k))lights.set(k,[])
      lights.get(k).push(l)
    }
  }
  const holes=(x,y,w)=>{
    const rim=min(W-abs(x-X),y-A,B-y,abs(y-Y)-c.bridge)
    return smooth(.5+rim/w)
  }
  const escalator=(x,y,z,wx,wy,wz)=>{
    if(z>upper||abs(x-X)>4.3||y<inStart-5||y>outEnd+5)return 1
    const dir=y<Y?1:-1,grade=dir*upper/c.run
    const base=dir>0?inStart:outEnd
    const t=((y-base)*grade-z-.32)/(wz-grade*wy||.00001)
    if(t<=0||t>=1)return 1
    const q=(y+t*wy-base)*dir
    if(q<-.25||q>c.run+.36)return 1
    return .061+.939*smooth(.5+(abs(x+t*wx-X)-1.616)/(.183+1.6*t))
  }
  const walk=(x,y,z,nx,ny,nz)=>{
    if(y<south-.3||y>north+.3||abs(x-X)>retail+2.2)return 0
    const w=roof-z
    if(w<.04)return 0
    const through=(upper-.184-z)/w
    const dx=X-x,edge=abs(dx)
    const solid=smooth(.671+(retail+.169-edge)*.617)
    const depth=clip((y-south+.5)*.291)*clip((north+.5-y)*.291)
    let sum=0
    for(const lane of [-.682,0,.682]){
      const u=dx+lane*W
      const d=u*u+w*w,r=sqrt(d)
      const horizontal=through>0?clip(.5+(W-abs(x-X+through*u))/(.64+.238*w)):1
      if(horizontal<.011)continue
      const distant=clip((r+W)/(r+W+.034*d))
      for(const row of [-.668,0,.668]){
        const v=clampOffset(r*row,south-y+.24,north-y-.24)
        const inv=1/sqrt(d+v*v+.51)
        let weight=through>0?holes(x+through*u,y+through*v,.53+w*.144):1
        if(through>0&&weight<.013)continue
        if(through>0)weight*=escalator(x,y,z,u,v,w)
        const dot=max(0,(nx*u+ny*v+nz*w)*inv)
        const rim=.794+.214*(lane===0)+.196*(row===0)
        sum+=weight*(.073+.971*dot)*distant*horizontal*rim
      }
    }
    const ratio=(.264+.736*clip(W*2.114/(w+.195)))*(.33+.67*depth)
    return sum*.0984*ratio*day*solid
  }
  function clampOffset(x,a,b){return max(a,min(b,x))}
  // A break in cloud over the bowed roof. The light is scattered in the
  // translucent laminate, so both the mullions and the concrete deck
  // cast soft shadows. Project the same direction onto the two flights.
  const sunny=c.canopy===2
  const sx=(c.photoSeed&2?1:-1)*(.267+.238*p.scale)
  const sy=.191+.373*p.warmth
  const azimuth=1/sqrt(1+sx*sx+sy*sy)
  const daylight=level*(.397+.481*p.lighting)
  const lightwell=(x,y,z,nx,ny,nz)=>{
    if(!sunny||z>=cap-.28||y<=south||y>=north||abs(x-X)>retail+.127)return 0
    const incidence=(nx*sx+ny*sy+nz)*azimuth
    if(incidence<.013)return 0
    const w=roof-z,u=sx*w,v=sy*w
    const a=abs(x-X+u),b=y+v
    const rim=min(W-a,b-south,north-b)
    const softness=.31+.136*w
    if(rim< -softness*.5)return 0
    let pass=smooth(.5+rim/softness)
    const t=(upper-.184-z)/w
    if(t>0){
      pass*=holes(x+t*u,y+t*v,.191+.39*t*w)
      if(pass<.011)return 0
      pass*=escalator(x,y,z,u,v,w)
    }
    if(c.sails&&a<W-.26){
      const drape=min(abs(b-south-c.bay*1.5),abs(b-north+c.bay*1.5))
      pass*=.339+.661*smooth(.5+(drape-.442*c.bay)/softness)
    }
    const spacing=c.bay*.5
    const rail=abs(b-south-spacing*Math.round((b-south)/spacing))
    const arch=abs(a-.25*W*Math.round(4*a/W))
    pass*=(.73+.27*smooth(rail/(.147+.449*softness)))*(.814+.186*smooth(arch/(.163+.392*softness)))
    return pass*incidence*daylight
  }
  function light(point,n){

    const nx=n[0],ny=n[1],nz=n[2]
    const x=point[0]+nx*.014,y=point[1]+ny*.014,z=point[2]+nz*.014
    const edge=abs(x-X),outside=y<south||y>north
    const gallery=clip((z-upper+.29)*2.46)
    const occlusion=outside?0:holes(x,y,4.817)
    const court=outside?0:clip(occlusion+.397*gallery)
    const inStore=clip((edge-retail-.006)*1.201)
    const nearFloor=clip(1-abs(z-(z>soffit?upper:0))*1.115)
    const secondary=level*(.034+.093*bounce*(.357+.643*court))*
      (1-.407*inStore)*(1-.342*nearFloor*(1-max(0,nz)))
    const sky=walk(x,y,z,nx,ny,nz)
    const sun=lightwell(x,y,z,nx,ny,nz)
    let R=secondary*1.126+sky*.839+sun*1.11
    let G=secondary+sky*.939+sun
    let Blu=secondary*.783+sky*1.043+sun*.827
    if(outside){
      // A twin-tube fitting sends light back onto its pressed housing
      // and the adjacent two ceiling tiles, particularly at the reveal.
      const distance=y>north?min(abs(y-north-1.313),abs(y-north-4.58)):min(abs(y-1.672),abs(y-4.88))
      const reach=max(0,edge-.47)
      let d2=distance*distance+reach*reach
      if(c.halls){
        const {a,b,y:v}=c.halls[y>north?1:0]
        const around=(u,t)=>max(0,abs(u-x)-.47)**2+(v+t-y)**2
        d2=min(around(a,1.327),around((a+b)*.5,2.748),around(b,4.714))
      }
      const fall=exp(-2.87*d2-2.369*abs(2.71-z))
      const glow=level*(.118+.127*bounce)*fall
      R+=glow;G+=glow*1.013;Blu+=glow*(y<north?.994:.818)
    }
    // Warm light reflected off the opposite arcade and the shop's tile
    // sill. The deepest shelves receive less than the first row of goods.
    if(!outside&&edge>retail-.209){
      const inset=edge-retail
      const local=z-(z>soffit?upper:0)
      const window=clip((2.683-local)*3.34)*clip(local*4.43)
      const face=clip(.497-.401*nx*Math.sign(x-X)-.106*ny)
      const e=level*bounce*(.058+.036*gallery)*window*face*clip(1.071-.264*inset)
      R+=e*1.14;G+=e;Blu+=e*.819
    }
    // The corner display is a diffuse opal panel. Projected area falls
    // off towards the jambs. No light can pass through its metal back.
    if(!outside&&edge>retail-4&&y<south+4&&z<soffit){
      const u=retail-.57-(x-X)*c.sign,v=south+.658-y,w=1.43-z
      const d=u*u+v*v+w*w,i=1/sqrt(.337+d)
      const area=max(0,(u-v)*.707*i)
      const cosine=max(0,(u*c.sign*nx+v*ny+w*nz)*i)
      const e=(.19+.129*level)*area*(cosine+.116*bounce)*clip((14-d)*.138)/(.773+d)
      R+=e;G+=e*.828;Blu+=e*.88
    }
    const group=lights.get(cell(x,y))
    if(!group)return [R,G,Blu]
    for(const l of group){
      const u=l.x-x,v=l.y-y,w=l.z-z
      const d=u*u+v*v+w*w
      if(d>45.7)continue
      let pass=1
      if((y-south)*(l.y-south)<0||(y-north)*(l.y-north)<0){
        const t=((y<south||l.y<south?south:north)-y)/v
        pass*=smooth(.5+(1.446-abs(x+u*t-X))*1.372)*smooth(.5+(2.327-z-w*t)*1.61)
      }
      const t=(upper-.184-z)/(w||.00001)
      if(t>0&&t<1)pass*=holes(x+t*u,y+t*v,.481)
      if(w>0)pass*=escalator(x,y,z,u,v,w)
      if(edge>retail+.118&&abs(l.x-X)>retail&&abs(v)>c.bay*.565)pass*=.037
      if(abs(l.x-X)>retail&&edge<retail-.08)pass*=.561
      if(z<1.634&&l.z<2.1&&abs(l.x-X)<retail-.6){
        const p=y<Y?c.first:c.last
        if((y-p.y)*(l.y-p.y)<0&&abs(x-p.x)<1.17)pass*=.171
      }
      const inv=1/sqrt(.069+d)
      const cosine=max(0,(u*nx+v*ny+w*nz)*inv)
      const beam=l.z<2.16?.451+.549*abs(w)*inv:.16+.84*max(0,w)*inv
      const direct=(.103+5.746*cosine)*beam*pass/(.264+d)
      const fill=(.096+.148*cosine)*bounce*(.076+.924*pass)/(1+.319*d)
      const e=l.energy*(direct+fill)*clip((45.7-d)*.096)
      R+=l.r*e;G+=l.g*e;Blu+=l.b*e
    }
    return [R,G,Blu]
  }
  return light
}
