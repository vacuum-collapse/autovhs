import {airportPrint,frame,mould,contactPatch} from './terminal-fit.js'

const rubber=[.019,.018,.016],dark=[.038,.033,.026],chrome=[.364,.363,.338]
const brass=[.45,.262,.074],red=[.656,.041,.013],paper=[.83,.784,.644]
const normal=[0,-1,0]

// A signed case tag. Both departure lounges use precisely the same
// printing, red slashes, twisted cord and wear impression.
function claim(api,f,gate){
  const {face,tube,tint,axis,point}=f
  const ink=tint([.027,.023,.02]),card=tint(paper,.783)
  const k=.118,d=Math.sqrt(1-k*k)
  const up=[-k,0,d]
  const at=(u,h,depth=0)=>[.086+d*u-k*h,-.147-depth,.363+d*h+k*u]
  function patch(u,h,w,H,c,rise=0,z=.001,m=20){
    face(at(u,h,z),[d*w-k*rise,0,k*w+d*rise],[-k*H,0,d*H],normal,c,m)
  }
  function line(text,u,h,cap,width,font){
    api.letter(text,point(at(u,h,.002)),axis(normal),cap,ink,width,{emissive:true,font,up:axis(up)})
  }
  patch(-.065,0,.13,.203,card,0,0)
  patch(-.062,.003,.124,.002,tint([.46,.36,.19]))
  for(const h of [.016,.049])patch(-.064,h,.128,.018,tint(red,1.036),.034)
  line('AMS',0,.128,.037,.113)
  line('VS 447  ·  11:47  '+gate,0,.099,.009,.118,'regular')
  line('17 OCT 96',0,.184,.007,.065,'regular')
  for(let i=0;i<31;i++){
    const u=-.051+i*.0034
    patch(u,.153,.001+i%4*.00053,.021,ink)
  }
  patch(-.008,.191,.016,.009,tint(brass))
  patch(-.004,.193,.008,.005,rubber,0,.0016)
  const cord=[[.051,-.002,.735],[.052,-.077,.701],[.056,-.108,.681],[.061,-.137,.647],[.062,-.148,.564],at(0,.195,.003)]
  for(let j=1;j<cord.length;j++)tube(cord[j-1],cord[j],.0025,dark,485,6)
  tube([.061,-.144,.56],[.056,-.136,.647],.002,brass,485,5)
  // A soft contact directly below the paper. Keep it on the case ribs.
  face([-.019,-.144,.32],[.196,0,.023],[-.03,0,.26],normal,rubber,15)
}

function liftHandle(f,z,extended){
  const {block,tube,tint}=f
  const alloy=tint(chrome),trim=tint([.075,.046,.023])
  for(const s of [-1,1]){
    const x=s*.09
    block(x,.076,z-.034,.039,.037,.051,trim,485)
    block(x,.076,z+.012,.033,.032,.009,alloy,480)
    tube([x,.076,z+.018],[x,.076,z+extended*.65],.0125,alloy,480)
    tube([x,.076,z+extended*.61],[x,.076,z+extended],.009,alloy,480)
    tube([x,.076,z+extended*.62],[x,.076,z+extended*.65],.013,dark,485)
    block(x,.076,z+extended-.034,.029,.03,.044,trim,485,.007)
    block(s*.072,0,z-.003,.04,.034,.013,alloy,480)
    tube([s*.072,0,z+.003],[s*.071,0,z+.04],.012,trim,485,7)
    tube([s*.071,0,z+.04],[s*.054,0,z+.053],.012,trim,485,7)
  }
  block(0,.076,z+extended-.022,.208,.039,.037,trim,485,.012)
  block(0,.076,z+extended+.014,.049,.017,.007,alloy,480)
  tube([-.059,0,z+.053],[.059,0,z+.053],.014,dark,485,10)
}

function shellRibs(api,{point,axis,tint},side,color){
  // The rib tapers to zero at both ends. Two short returns form a
  // continuous highlight down the pressed face of the hard shell.
  for(let i=-4;i<=4;i++){
    const x=i*.042
    for(const [z,k] of [[.151,.18],[.162,.79],[.179,1],[.566,1],[.586,.84],[.595,.17]]){
      for(let j=0;j<=4;j++){
        const angle=(j/4-.5)*Math.PI,u=Math.sin(angle),v=Math.cos(angle)
        const n=axis([u*.76,side*(.4+.6*v),z>.581?.48:z<.17?-.48:0])
        const p=point([x+.013*k*u,side*(.13+.012*k*v),z])
        const paint=tint(color,.81+.146*v+.08*u+.11*n[2])
        const id=api.vert(p,n,488,j*.25,(z-.15)/.45,paint)
        if(z>.151&&j)api.quad(id-6,id-5,id-1,id)
      }
    }
  }
}

export function hardCase(api,x,y,{gate,scheme},profile){
  const angle=-.119+.052*profile.disorder
  const f=frame(api,x,y,0,angle,api.light(x,y,.492,[0,0,1]))
  const {point,axis,block,tube,tint}=f
  const ochre=[[.581,.241,.041],[.49,.129,.033],[.567,.342,.074]][scheme]
  const alloy=tint(chrome),trim=tint([.081,.053,.023])
  const p=([u,v,h])=>point([u,v,h+.372])
  const patch=(u,v,w,d,a=.561)=>contactPatch(api,point,u,v,.0027,w,d,a,.059)
  patch(0,0,.897,.647,.369)
  for(const s of [-1,1]){
    const u=s*.174
    patch(u,.081,.151,.208)
    patch(u,-.079,.176,.153)
    block(u,-.079,0,.052,.041,.08,dark,485)
    block(u,-.079,.049,.069,.059,.03,trim)
    block(u,.081,.053,.069,.095,.044,dark,485)
    for(const k of [-1,1]){
      block(u+k*.022,.081,.011,.014,.055,.064,dark,485)
      block(u+k*.03,.081,.029,.006,.02,.018,alloy,480)
    }
    tube([u-.018,.081,.038],[u+.018,.081,.038],.038,rubber,485,12)
  }
  // Opposite shells meet on an extruded black seal between bright
  // rolled retaining bands. Silver latches span the joining seam.
  mould(api,p,axis,[
    [.205,.276,.039,-.131,-1],
    [.221,.294,.047,-.128,-.87],
    [.234,.307,.055,-.115,-.492],
    [.237,.31,.058,-.1,-.114],
    [.237,.31,.058,.1,.114],
    [.234,.307,.055,.115,.492],
    [.221,.294,.047,.128,.87],
    [.205,.276,.039,.131,1]
  ],tint(ochre),488,5)
  mould(api,p,axis,[[.24,.313,.061,-.019,0],[.24,.313,.061,.019,0]],dark,485,5)
  for(const s of [-1,1]){
    mould(api,p,axis,[[.241,.314,.062,.015*s-.003,0],[.241,.314,.062,.015*s+.003,0]],alloy,480,5)
    shellRibs(api,f,s,ochre)
    for(const z of [.181,.537]){
      block(s*.242,0,z,.011,.078,.073,dark,485)
      block(s*.249,0,z+.009,.008,.047,.061,alloy,480)
      block(s*.252,-.014,z+.017,.005,.028,.021,trim)
      tube([s*.253,.009,z+.049],[s*.259,.009,z+.049],.007,tint(brass),31,8)
    }
  }
  liftHandle(f,.686,.269)
  // A recessed moulding label clears the raised ribs.
  block(-.108,-.142,.594,.13,.004,.033,trim)
  f.type('TRAVELLER',[-.108,-.145,.612],.011,tint(paper),.103,{tracking:.126})
  block(-.104,-.143,.192,.141,.003,.078,trim)
  airportPrint(api,5,point([-.173,-.145,.269]),axis([.138,0,0]),[0,0,-.076],axis(normal),601,tint(paper,.892))
  claim(api,f,gate)
}

// A worn overnight bag from the hotel. Straps wrap around both faces
// and close over the gusset. No telescoping handle on these cases.
export function valise(api,x,y,z,yaw,scheme){
  const f=frame(api,x,y,z,yaw,api.light(x,y,z+.284,[0,0,1]))
  const {block,tube,front,tint,top,type}=f
  const leather=tint([[.172,.057,.024],[.052,.037,.024],[.112,.031,.011]][scheme])
  const edge=leather.map(c=>c*.49),gold=tint(brass),darkGold=tint(brass,.62)
  const p=([u,v,h])=>f.point([u,v,h+.244])
  top(0,0,.0018,1.074,.527,dark,15)
  mould(api,p,f.axis,[
    [.27,.194,.038,-.121,-1],[.298,.218,.048,-.11,-.55],
    [.302,.221,.051,-.092,0],[.302,.221,.051,.092,0],
    [.298,.218,.048,.11,.55],[.27,.194,.038,.121,1]
  ],leather,489)
  for(const s of [-1,1]){
    const x=s*.189
    for(const k of [-1,1]){
      block(s*.228,.079*k,.002,.033,.034,.026,dark,485)
      front(x,k*.122,.043,.039,.396,edge,489)
      block(x,k*.106,.427,.039,.036,.034,edge,489)
    }
    block(x,0,.45,.039,.226,.017,edge,489)
    block(x,-.128,.237,.057,.012,.069,gold,31)
    block(x,-.136,.246,.043,.007,.051,edge,489)
    block(x,-.141,.267,.021,.005,.006,darkGold,31)
    block(s*.232,0,.462,.056,.031,.014,gold,31)
    block(s*.079,0,.461,.038,.033,.013,darkGold,31)
    tube([s*.079,0,.47],[s*.072,.004,.519],.009,gold,31,7)
  }
  tube([-.076,.004,.519],[.076,.004,.519],.014,edge,489)
  front(0,-.123,.351,.143,.071,tint(paper),20)
  type('TRANSIT',[0,-.124,.387],.017,edge,.115,{tracking:.096})
}
