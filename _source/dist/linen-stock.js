import {washPrint} from './wash-print.js'
import {printUV} from './printing.js'
// The last run of the laundry is a line of feed hoppers and exchange
// wagons. The frame, hopper, hanging skirts and loose pull-outs have
// their own clearances. Coordinates are in metres.
const up=[0,0,1],front=[0,-1,0],back=[0,1,0]
const rim=[.832,.854,.817],paint=[.392,.441,.419],rubber=[.022,.025,.021]
const white=[.674,.697,.636],straw=[.681,.552,.273],rose=[.51,.19,.157]
const slate=[.046,.098,.308],lagoon=[.121,.267,.285],sky=[.318,.463,.589]
const tones=[white,white,white,white,white,sky,sky,straw,lagoon,slate,rose]
const sides=[-1,1],{sin,cos,hypot,PI}=Math
function unit(x,y,z){
  const n=hypot(x,y,z)
  return [x/n,y/n,z/n]
}
const factor=(d,g)=>d.map(t=>t*g)
function grain(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)|0
    return (seed>>>0)/4294967296
  }
}
function cloth(api,t,q,n,u,v,dye,alpha,m=873){
  return api.vert(q,n,m,u,v,t.light(...q,n,dye,alpha))
}
// A tightly-packed cage shows squeezed fabric at the wire, and cloth
// falling back into the spaces between the bars. Project each face
// across the entire packed load. Loose folds modify the top silhouette.
function pressed(api,t,x,y,w,d,h,washed,r){
  const key=washed?'washWhite':'washBlue'
  for(const end of [true,false])for(const s of sides){
    const W=end?w:d,axis=end?d:w
    const N=Math.ceil(W*22),M=Math.max(4,Math.floor((h-.213)*10))
    const turn=r()<.5
    const phase=r()*9.471
    const u0=.16*r(),v0=.098*r()
    const base=washed?[.919,.914,.889]:[.97,.979,.985]
    for(let i=0;i<=M;i++){
      const v=i/M
      for(let j=0;j<=N;j++){
        const u=j/N
        const wave=sin(21*u+phase+5*v)+.487*cos(17*v-phase-8*u)
        const cutoff=.059+.034*wave
        const z=.219+v*(h-.219-cutoff)
        const ridge=.024*sin(39*u+9*v)*sin(20*v-7*u)
        const tucks=Math.abs(sin((z-.23)*PI*8/1.301))
        const b=s*(axis-.026+.017*tucks+ridge)
        const a=(u*2-1)*W
        const pos=end?[x+a,y+b,z]:[x+b,y+a,z]
        const slope=.318*cos(u*39+9*v)+.125*wave
        const n=unit(end?slope:s,end?s:slope,.173*cos(20*v-7*u))
        // Turn and mirror the packed layers between loads. The same
        // stripe cannot occupy a fixed position in every cart.
        const U=u0+(s<0?u:1-u)*.818,V=v0+(1-v)*.877
        const l=t.light(...pos,n,base,(.51+.391*v)*(.944+.089*wave+.082*tucks))
        const id=api.vert(pos,n,870,...printUV(key,turn?V:U,turn?U:V),l)
        if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
      }
    }
  }
}
function load(api,t,x,y,w,d,h,rail,r,washed){
  const {pad}=t
  const low=Math.max(.233,h-(rail?.248:.197))
  const dz=h-low
  const W=2*w/4,D=2*d/3
  const colour=()=>tones[Math.floor(r()*(washed?6:11))]
  pad(x,y,.227+(h-.337)*.5,w*1.584,d*1.584,h-.337,factor(colour(),.55),873,up)
  if(rail)pressed(api,t,x,y,w,d,h-.037,washed,r)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const a=x-w+(i+.433+.134*r())*W
    const b=y-d+(j+.42+.16*r())*D
    const z=low+dz*.49+(r()-.47)*dz*.254
    const scale=.548+.256*r()
    const q=r()*PI,c=cos(q),s=sin(q),flop=(r()-.5)*.223
    const U=11,V=7
    const key=(washed||r()<.32)?'washWhite':'washBlue'
    const dye=r()<.123?colour():[.959,.958,.945]
    const u0=.244+r()*.512,v0=.267+r()*.446
    for(let v=0;v<=V;v++){
      const elev=PI*(v/V-.5),ch=cos(elev),sh=sin(elev)
      for(let u=0;u<=U;u++){
        const f=2*PI*u/U
        const pinch=ch*sin(f*3+v*.904+q)
        const radius=ch*(.63+.119*pinch+.063*sin(f*5+v*.64-q))
        const l=radius*cos(f),o=radius*sin(f)
        const edge=rail?.033:0
        const X=Math.max(x-w+edge,Math.min(x+w-edge,a+W*(l*c-o*s)))
        const Y=Math.max(y-d+edge,Math.min(y+d-edge,b+D*(l*s+o*c)))
        const Z=z+dz*(sh*scale+flop*l+.094*pinch)
        const n=unit(ch*cos(f+q+pinch*.58),ch*sin(f+q+pinch*.58),sh+.318*pinch)
        const pressed=t.light(X,Y,Z,n,dye,.817+.173*pinch+.198*n[2])
        const uv=printUV(key,u0+.264*l+.025*sh,v0+.247*o-.063*sh)
        const id=api.vert([X,Y,Z],n,870,...uv,pressed)
        if(v&&u)api.quad(id-U-2,id-U-1,id-1,id)
      }
    }
  }
}
// Traverse the back, lip, rolled edge and dropped end of a drying sheet
// with continuous UV coordinates. The hem broadens after it clears steel.
function drape(api,t,x,y,z,w,h,dye,q){
  const N=17
  const path=[
    [.218,.029],[.121,.061],[.046,.048],[.014,.028],[-.012,.013],
    [-.036,-.02],[-.051,-.071],[-.06,-.491*h],[-.071,-.884*h],
    [-.069,-.93*h],[-.066,-h]
  ]
  for(let i=0;i<path.length;i++){
    const [a,b]=path[i],drop=i/(path.length-1)
    const m=path[Math.max(0,i-1)],p=path[Math.min(i+1,path.length-1)]
    for(let j=0;j<=N;j++){
      const f=j/N,v=f*24+q-.673*drop
      const fold=sin(v)+.62*cos(f*53-q+drop)
      const u=x+w*(f-.5)*(1+.091*drop)+h*.104*drop
      const r=y+a+.011*fold
      const l=z+b+.021*fold*(1-drop)+.041*drop*sin(f*4-q)
      const d=hypot(p[1]-m[1],p[0]-m[0])
      const n=unit(.429*cos(v)+.312*sin(f*53-q+drop),(p[1]-m[1])/d,(m[0]-p[0])/d)
      const id=cloth(api,t,[u,r,l],n,f,drop,dye,.909-.077*fold,866)
      if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
    }
  }
}
function castors(api,t,x,y,w,d){
  const {shade,rod,pad}=t
  shade(x,y,2.38*w,2.35*d)
  for(const s of sides)for(const b of sides){
    const a=x+(w-.102)*s,u=y+(d-.098)*b
    rod([a-.033,u,.068],[a+.033,u,.068],.068,rubber,20,10)
    // Tread end, zinc cheek and a pivot pin on each side.
    for(const l of sides){
      const p=a+l*.033,n=[l,0,0]
      const raw=t.light(p,u,.068,n,rubber)
      const core=t.light(p,u,.068,n,rim)
      const id=api.vert([p,u,.068],n,43,.5,.5,core)
      for(let j=0;j<=10;j++){
        const c=cos(PI*j/5),s=sin(PI*j/5)
        const i=api.vert([p,u+.068*c,.068+.068*s],n,20,0,.5,raw)
        if(j)api.quad(id,i-1,id,i)
      }
      pad(p+.005*l,u+.014,.119,.008,.053,.133,rim,43)
    }
    pad(a,u+.026,.179,.104,.122,.018,paint,43)
    rod([a-.047,u,.068],[a+.047,u,.068],.013,rim,865,7)
    shade(a,u,.259,.215,.004)
  }
}
// A pressed alloy tub has rounded corners bent round the same former
// as its reinforcing beads. For a wire cage the verticals follow this
// rim, with doubled rods where the side gate hooks onto its frame.
function tub(api,t,x,y,rx,ry,r,plant,rail){
  const {pad,rod,light,print}=t
  const w=rx-.058,d=ry-.094
  const h=rail?1.531:.833
  const p=plant.fill,washed=plant.clean>.36
  const z=Math.min(rail?1.611:.999,rail?.646+1.251*p:.361+.897*p)
  castors(api,t,x,y,w,d)
  pad(x,y,.201,2*w,2*d,.048,rim,865)
  if(rail){
    for(const s of sides)for(const b of sides){
      const a=x+w*s,u=y+d*b
      rod([a,u,.196],[a,u,h],.023,rim,865,8)
      rod([a,u,h-.143],[a,u,h+.003],.031,paint,43,9)
      rod([a,u,.219],[a,u,.331],.027,paint,43,8)
    }
    for(const end of [true,false])for(const s of sides){
      const point=(a,z,f=0)=>end?[x+a,y+(d+f)*s,z]:[x+(w+f)*s,y+a,z]
      const W=end?w:d,M=Math.round(W/.06),n=end?[0,s,0]:[s,0,0]
      for(let i=1;i<M;i++){
        const a=W*(i*2/M-1)
        rod(point(a,.21),point(a,h),.0056,rim,865,5,n)
      }
      for(let j=0;j<=8;j++){
        const z=.23+(h-.23)*j/8
        rod(point(-W,z,.005),point(W,z,.005),j===8?.019:j===3?.013:.006,rim,865,6,n)
      }
    }
    pad(x-w+.148,y-d-.022,h-.077,.121,.023,.141,rubber)
    print('washID'+(plant.seed%8+14),x-w+.148,y-d-.035,h-.075,.108,.108)
    pad(x+w-.122,y-d-.023,h-.049,.115,.033,.078,straw,878)
    if(z>1.449&&r()<.42)drape(api,t,x+w*(r()-.5),y-d,h+.016,.282+.129*r(),.345+.264*r(),r()<.741?white:sky,r()*8)
  }else{
    const R=.061
    const steps=[[.223,-.02],[.241,.002],[.26,0]]
    for(let j=0;j<4;j++){
      const z=.331+j*.131
      steps.push([z-.012,0],[z,.012],[z+.011,0])
    }
    steps.push([h-.034,0],[h-.016,.011],[h,.005],[h,-.019],[h-.025,-.016],[.214,-.029])
    const M=16
    for(let i=0;i<steps.length;i++){
      const [a,b]=steps[i],l=steps[Math.max(0,i-1)],u=steps[Math.min(steps.length-1,i+1)]
      const dir=i>=steps.length-2?-1:1
      for(let j=0;j<=M;j++){
        const c=j%M,edge=c>>2
        const angle=(edge+(c%4)/3)*PI*.5
        const X=x+(edge===0||edge===3?w-R:R-w)+(R+b)*cos(angle)
        const Y=y+(edge<2?d-R:R-d)+(R+b)*sin(angle)
        const n=unit(cos(angle)*dir,sin(angle)*dir,Math.max(-.84,Math.min(1.7,(l[1]-u[1])/(Math.abs(l[0]-u[0])+.0001))))
        const id=api.vert([X,Y,a],n,877,j/M,a,light(X,Y,a,n,rim,dir===1?1:.54))
        if(i&&j)api.quad(id-M-2,id-M-1,id-1,id)
      }
    }
    if(z>.817&&r()<.623)drape(api,t,x+w*(r()-.5),y-d,h+.016,.32+r()*.164,.287+r()*.206,r()<.71?white:sky,r()*8)
  }
  load(api,t,x,y,w-.035,d-.035,z,rail,r,washed)
}
function hood(api,t,x,y,r,steel,plant,H){
  const {pad,rod,print,light,shade}=t
  const skin=plant.seed%3===0?[.139,.239,.226]:plant.seed%3===1?[.207,.286,.315]:[.148,.231,.281]
  shade(x,y+.427,2.43,1.31)
  pad(x,y+.551,.134,1.897,.759,.267,rubber,20)
  pad(x,y+.552,1.202,1.986,.76,2.236,skin,878)
  pad(x,y+.543,2.347,2.067,.817,.065,paint,40)
  pad(x,y+.56,2.387,1.971,.774,.042,rubber,43)
  for(const s of sides){
    const a=x+s*.945
    pad(a,y+.137,1.256,.112,.089,2.093,paint,878)
    pad(a,y+.066,1.188,.084,.051,1.917,rim,865)
    for(const z of [.365,1.157,2.076])rod([a,y+.018,z],[a,y+.064,z],.016,rim,865,7)
    pad(x+s*.978,y+.513,1.25,.086,.626,1.73,paint,878,[s,0,0])
    for(let j=0;j<7;j++)pad(x+s*1.022,y+.516,1.607+j*.041,.006,.439,.017,rubber,43,[s,0,0])
    pad(x+s*.59,y+.135,.572,.475,.089,.811,rim,865)
  }
  // Each plane uses a single rolled sheet. The lower seam turns inward,
  // leaving the whole mouth open underneath the blue canvas sleeve.
  const path=[[-.551,1.711],[-.873,2.051],[-.479,2.362],[.159,2.362],[.159,1.711],[-.551,1.711]]
  const W=.891
  for(let i=0;i<path.length-1;i++){
    const [a,z]=path[i],[b,Z]=path[i+1]
    const n=unit(0,z-Z,b-a)
    const dye=i===1?[.759,.821,.762]:i===0?paint:skin
    api.face([x-W,y+a,z],[2*W,0,0],[0,b-a,Z-z],n,878,.438,light(x,y+(a+b)*.5,(z+Z)*.5,n,dye))
    rod([x-W,y+a,z],[x+W,y+a,z],.008,rim,865,6)
    for(const s of sides){
      const A=x+s*W,f=[s,0,0],l=light(A,y-.186,2.097,f,skin)
      const p=api.vert([A,y-.361,2.067],f,878,.5,.5,l)
      const q=api.vert([A,y+a,z],f,878,0,0,l),k=api.vert([A,y+b,Z],f,878,0,1,l)
      api.quad(p,q,p,k)
      rod([A,y+a,z],[A,y+b,Z],.011,rim,865,6)
      rod([A-.015,y+a,z],[A+.015,y+a,z],.019,rim,865,7,f)
    }
  }
  pad(x,y-.473,2.348,1.835,.031,.081,steel,878)
  pad(x,y-.546,1.69,1.79,.037,.053,paint,43)
  print('washStripe',x,y-.49,2.346,.425,.069)
  // Rolled metal nameplate and inspection card. Rivets on the channel
  // have separate reflection normals from the sheet.
  for(const s of sides){
    const n=[s,0,0]
    const h=1.332,u=x+s*1.022
    const l=light(u,y+.497,h,n,white)
    washPrint(api,'washStamp',[u+s*.002,y+.491-s*.104,h-.078],.208,.156,n,l)
    washPrint(api,'washRate',[u+s*.002,y+.491-s*.104,h-.284],.208,.156,n,l)
    for(const z of [.472,1.844,1.988]){
      for(const b of [.271,.787])rod([u+s*.001,y+b,z],[u+s*.012,y+b,z],.011,rim,865,7,n)
    }
    pad(u+s*.004,y+.267,.933,.017,.031,.083,rubber,20,n)
    pad(u+s*.022,y+.267,.936,.034,.027,.039,rim,865,n)
    pad(u+s*.034,y+.308,.944,.019,.136,.021,rim,865,n)
    for(let i=0;i<4;i++){
      const a=i/3,b=-.551-.322*a,z=1.711+.34*a
      rod([x+s*.843,y+b-.014,z-.012],[x+s*.843,y+b+.003,z+.004],.012,rim,865,7)
    }
  }
  pad(x+.448,y-.568,1.694,.377,.021,.063,rim,43)
  print('washMaker',x+.448,y-.58,1.694,.353,.056)
  pad(x-.441,y-.573,1.702,.119,.028,.131,paint,878)
  print('washID'+(14+plant.seed%8),x-.441,y-.589,1.703,.107,.107)
  // The removable rear panel, hinges and two corrugated air lines are
  // visible on the turn behind a row. A short room has just the necks
  // into the upper service void, a double-height bay exposes the risers.
  for(const s of sides){
    const a=x+s*.483
    pad(a,y+.937,1.201,.948,.018,2.029,paint,878,back)
    pad(a+s*.291,y+.951,1.319,.043,.019,.26,rim,865,back)
    for(const z of [.62,1.726])pad(a-s*.443,y+.951,z,.057,.024,.138,rim,43,back)
    if(s===1)washPrint(api,'washRate',[a+.048,y+.947,1.819],.263,.197,back,light(a,y+.964,1.817,back,white))
    else for(let j=0;j<10;j++)pad(a,y+.948,1.429+j*.047,.597,.016,.012,rubber,20,back)
    const X=x+s*.367,Y=y+.657
    const radius=s>0?.114:.158
    rod([X,Y,2.391],[X,Y,H],radius,rim,874,18)
    pad(X,Y,2.409,radius*2+.123,radius*2+.083,.026,steel,40)
    for(let z=2.431;z<H-.085;z+=.642){
      rod([X,Y,z],[X,Y,z+.028],radius+.012,rim,865,16)
    }
    for(const h of [.3,1.932]){
      const u=x+s*.981
      rod([u,y+.935,h],[u,y+.962,h],.027,rim,865,8,back)
    }
    pad(X,Y,H-.028,radius*2+.154,radius*2+.154,.056,rim,43,[0,0,-1])
  }
  // Pull cord and drive controls live beside the feed mouth.
  pad(x-.946,y-.042,1.653,.189,.144,.413,white,878)
  print('washWarn',x-.946,y-.115,1.744,.148,.111)
  for(const s of sides){
    const a=x-.944+s*.042
    rod([a,y-.149,1.598],[a,y-.108,1.598],.029,rubber,43)
    pad(a,y-.15,1.598,.038,.019,.036,s<0?rose:lagoon,40)
  }
  rod([x-.956,y-.06,1.465],[x-.956,y-.08,.844],.008,straw,20,6)
  pad(x-.956,y-.08,.844,.104,.039,.034,rose,40)
  const rng=r()*PI
  const dye=plant.seed%11===1?lagoon:slate
  for(const side of [0,1,2]){
    const N=side?10:34,W=side?.346:.861
    for(let j=0;j<=7;j++){
      const v=j/7
      for(let i=0;i<=N;i++){
        const u=i/N,k=(side?28:83)*u+1.59*v+2*rng
        const sag=.029*sin(PI*u)*sin(2.4*PI*u+rng)
        const offset=v*(.031*sin(k)+.012*cos(2.2*k))+.056*sag
        const h=1.691-.522*v+v*sag
        const s=side===1?-1:1
        const a=(u-.5)*W*2
        const X=x+(side?s*(.861+offset):a),Y=y+(side?-.201-a:-.548-offset)
        const n=side?unit(s,.516*cos(k),0):unit(.661*cos(k),-1,-.068)
        const id=cloth(api,t,[X,Y,h],n,u,v,dye,.829+.172*cos(k)-.132*sin(2*k),879)
        if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
      }
    }
  }
  tub(api,t,x,y-.438,.812,.482,r,plant,false)
}
export function fixtures(room,api,bay,t,steel){
  for(const p of bay.plants){
    const r=grain(p.seed)
    if(p.tag==='press')hood(api,t,p.x,p.y,r,steel,p,bay.H)
    else tub(api,t,p.x,p.y,p.rx,p.ry,r,p,p.tag==='rail')
  }
}
