import {apron} from './apron.js'
import {airportPrint} from './terminal-fit.js'

// The bridge telescopes twice. Recessed rubber bellows, a break in the
// handrail and overlapping aluminium thresholds mark the moving sleeves.
// Keep the airborne dust on the pane side of the window rubber.
export function buildJetway(room,api){
  const {face,box,tube}=api
  const {B}=room.custom
  apron(room,api)
  const sill=.985,head=2.327,lo=19.33,hi=33
  const joints=[23.13,30.05]
  const bays=[[lo,20.18,21.49,22.77],[23.49,25.67,27.88,29.69],[30.41,31.88,hi]]
  const rubber=[.036,.037,.036],seal=[.021,.025,.024],steel=[.233,.255,.24]
  const brown=[.073,.058,.042],gold=[.437,.21,.043],silver=[.332,.351,.364]
  const charcoal=[.043,.05,.058],coal=[.013,.018,.025]
  function plate(y,z,width,depth,thick,c,m){
    box(B-width/2,y-depth/2,z,B+width/2,y+depth/2,z+thick,m,6,c)
  }
  for(const y of joints){
    plate(y,.001,3.18,.742,.012,steel,480)
    for(const k of [-1,1]){
      plate(y+.326*k,.013,3.17,.071,.003,gold,42)
      plate(y+.350*k,2.573,3.16,.057,.187,steel,480)
    }
    for(let i=0;i<8;i++){
      plate(y-.28+.08*i,.013,3.13,.027,.003,rubber,20)
      plate(y-.28+.08*i,2.596,3.136,.067,.152,i%2?rubber:charcoal,30)
    }
    plate(y,2.737,3.18,.673,.023,seal,20)
  }
  for(const side of [-1,1]){
    let shift=0
    const X=d=>B+side*(d+shift),normal=[-side,0,0]
    const point=(d,y,z)=>[X(d),y,z]
    function block(a,y,z,b,Y,Z,c,m=20){
      box(Math.min(X(a),X(b)),y,z,Math.max(X(a),X(b)),Y,Z,m,44,c)
    }
    const panel=(d,y,z,Y,Z,c,m=20,step=48)=>face(point(d,y,z),[0,Y-y,0],[0,0,Z-z],normal,m,step,c)
    const bar=(a,b,r,c,m=498,n=8)=>tube(point(...a),point(...b),r,m,c,n)
    for(const cuts of bays){
      const start=cuts[0],end=cuts.at(-1),rail=1.469
      shift=start===23.49&&side===-room.custom.dir?room.custom.journey?.sleeve||0:0
      // Two stripes run underneath the handrail. The anodised sill
      // protrudes beyond the enamel skin, protecting the glass gasket.
      block(1.6,start,0,1.76,end,sill,seal)
      block(1.6,start,head,1.76,end,2.76,seal)
      block(1.563,start,.001,1.602,end,.119,rubber)
      block(1.539,start,.958,1.767,end,.989,steel,480)
      block(1.558,start,2.321,1.765,end,2.371,steel,480)
      block(1.542,start,2.637,1.61,end,2.748,steel,480)
      for(const [z,h,c] of [[.643,.118,brown],[.776,.022,gold],[2.43,.029,brown]]){
        panel(1.594,start,z,end,z+h,c,42)
      }
      bar([rail,start+.141,.894],[rail,end-.141,.894],.035,silver,498,12)
      for(const k of [-1,1]){
        const y=k<0?start+.141:end-.141
        bar([rail,y,.894],[rail+.032,y+.033*k,.894],.035,silver)
        bar([rail+.032,y+.033*k,.894],[1.605,y+.033*k,.894],.035,silver)
        bar([rail,y-.004,.894],[rail,y+.004,.894],.037,rubber,20)
      }
      for(let j=0;j<cuts.length;j++){
        const y=cuts[j],a=Math.max(y-.057,start),b=Math.min(y+.057,end)
        block(1.565,a,.989,1.748,b,2.321,steel,480)
        panel(1.563,a+.013,1.006,b-.013,2.302,seal)
        if(!j)continue
        const l=cuts[j-1],mid=(l+y)/2,w=y-l
        const opaque=l===lo||y===hi
        for(const [z,Z] of [[.116,.96],[2.371,2.755]]){
          panel(1.596,l+.004,z,y-.004,Z,null,509,.26)
        }
        // Stamped inspection plugs and a recessed black gasket around
        // each pane. A solid jamb hides the transition into the terminal.
        for(const k of [-1,1]){
          const u=mid+(w/2-.102)*k
          bar([1.596,u,.173],[1.587,u,.173],.016,steel,480,6)
          panel(1.586,u-.011,.164,u+.011,.182,steel)
          block(1.607,u-.063,1.003,1.71,u+.063,2.314,seal)
        }
        if(opaque){
          panel(1.641,l+.14,1.004,y-.14,2.313,null,509,.29)
        }else{
          let k
          const span=start===23.49?room.custom.journey?.sleeve||0:0
          for(const j of [0,1])for(const i of [0,1]){
            const u=i?y-.14:l+.14
            // Pane-local Y, extra distance to the opposite return and
            // whether the ambient clock belongs to an indoor mechanism.
            k=api.vert(point(1.641,u,j?2.313:1.004),normal,505,i,j,[u,span,room.custom.background?1:0])
          }
          api.decal(k-3,k-2,k-1,k)
        }
        block(1.608,l+.045,.988,1.713,y-.045,1.026,seal)
        block(1.608,l+.045,2.298,1.713,y-.045,2.324,seal)
        if(opaque){
          const width=Math.min(.837,w-.246),size=width/1.83
          const a=mid-width*.5,b=mid+width*.5
          block(1.578,a-.024,1.635,1.645,b+.024,1.675+size,charcoal)
          for(const v of [a-.012,b+.012])block(1.561,v-.009,1.631,1.598,v+.009,1.675+size,steel,480)
          for(const v of [1.641,1.663+size])block(1.561,a-.016,v-.011,1.599,b+.016,v+.011,steel,480)
          airportPrint(api,4,point(1.567,mid+side*width*.5,1.655+size),
            [0,-side*width,0],[0,0,-size],normal,602,[.722,.718,.669])
          block(1.593,mid-.327,1.183,1.646,mid+.327,1.513,charcoal)
          for(let k=0;k<8;k++)block(1.568,mid-.309,1.21+k*.035,1.596,mid+.309,1.226+k*.035,steel,480)
        }
        bar([1.61,mid,.818],[rail,mid,.818],.016,steel)
        bar([rail,mid,.818],[rail,mid,.891],.016,steel)
        bar([1.602,mid,.818],[1.572,mid,.818],.044,steel,480,10)
      }
    }
    for(const y of joints){
      block(1.602,y-.36,0,1.76,y+.36,2.76,seal)
      for(const k of [-1,1])block(1.491,y+.34*k-.02,.018,1.625,y+.34*k+.02,2.75,steel,480)
      for(let i=0;i<8;i++){
        const t=y-.32+i*.08
        for(const k of [-1,1])face(point(1.521,t+.04,.016),[side*.09,.04*k,0],[0,0,2.605],
          [-side*.406,.914*k,0],30,4,k<0?[.102,.098,.091]:rubber)
      }
    }

  }
}
