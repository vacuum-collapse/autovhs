// Stored court equipment changes the crossing through the gym without
// moving either basket. All measurements are in metres. The practice
// standards seat in the existing bronze sockets in the parquet.
const {PI,min,max,sin,cos,abs,round,ceil,hypot}=Math
const pair=[-1,1]
const chalk=[.872,.838,.689],iron=[.073,.089,.092],cotton=[.671,.612,.478]
const zinc=[.243,.244,.212],orange=[.591,.131,.039]
const up=[0,0,1]

// A player looking in from either end sees the knots and the same
// amount of light through them. Feed a continuous counter in knots
// rather than texture units across each separate panel.
function practiceNet(room,api,g,q){
  const {x,y,Y,h,sag}=q
  const {vert,decal,quad,letter}=api
  const {rod,block,tint,light,teal,ink,scarlet,shadow}=g
  const sign=Math.sign(x),normal=[-sign,0,0]
  const left=y+.282,right=Y-.282,span=right-left
  const colour=room.custom.court.scheme===3?scarlet:teal
  function section(t,s){
    const c=4*t*(1-t)
    const belly=sin(t*PI)*sin(t*PI*1.72)
    return [x+belly*(1-s)*.05,left+t*span,h-(1-s)*.99-(1.14-.14*s)*sag*c]
  }
  // Cotton tape follows the suspension cable. The broad bands are
  // stitched, with a much narrower hem on the bottom edge.
  const columns=22
  for(const band of [0,1,2]){
    const ends=band===0?[.038,.929]:band===1?[.925,1]:[0,.041]
    for(let i=0;i<=columns;i++)for(let j=0;j<2;j++){
      const u=i/columns,s=ends[j],p=section(u,s),mesh=band===0
      const l=light(...p,normal)
      const m=mesh?139:404
      const albedo=mesh?ink:tint(chalk,.813+.182*j)
      const id=vert(p,normal,m,mesh?u*95:u,mesh?j*9:j,tint(albedo,l))
      if(i&&j)(mesh?decal:quad)(id-3,id-2,id-1,id)
    }
  }
  for(const s of pair){
    const Ly=s<0?y:Y,sleeve=1.478+min(0,h-2.23)
    const l=light(x,Ly,1.33,normal)
    const wear=tint(colour,l),metal=tint(zinc,l),dark=tint(iron,l)
    const rope=tint(cotton,l),white=tint(chalk,l)
    // Reducer moves inside the heavy floor post. Lift handle, cord
    // winch, eyelets and the retaining straps stand outside the coat.
    const tube=(a,b,r,dye,m=131,n=10)=>rod([x,Ly,a],[x,Ly,b],r,dye,m,n)
    tube(.004,.019,.079,metal)
    tube(.018,sleeve+.253,.043,tint(chalk,l),404)
    tube(sleeve+.251,sleeve+.297,.049,metal)
    tube(sleeve+.291,h+.179,.029,metal)
    tube(h+.177,h+.212,.034,dark,404)
    tube(h-.013,h+.032,.045,metal)
    tube(.005,sleeve,.103,wear,406,13)
    for(const z of [.052,sleeve-.056,.422,sleeve-.443]){
      tube(z,z+.032,.106,tint(wear,.717),404,13)
      tube(z+.027,z+.032,.107,tint(wear,1.338),404,13)
      block(x,Ly+.102*s,z-.008,.061,.014,.052,dark,404)
      block(x,Ly+.111*s,z-.001,.041,.013,.028,metal,131)
    }
    const padX=x-sign*.105
    letter('COUNTY',[padX,Ly,.797],normal,.053,white,.433,{up:[0,sign,0],tracking:.189})
    // Tension drum with a folded crank on the outside of each standard.
    block(x,Ly+.042*s,sleeve+.049,.088,.09,.133,metal,131)
    rod([x-.071,Ly+.088*s,sleeve+.117],[x+.069,Ly+.088*s,sleeve+.117],.049,dark,131,9)
    rod([x-sign*.079,Ly+.088*s,sleeve+.117],[x-sign*.079,Ly+.126*s,sleeve+.012],.011,metal,131,6)
    rod([x-sign*.079,Ly+.126*s,sleeve+.012],[x-sign*.134,Ly+.126*s,sleeve+.012],.014,dark,404,6)
    rod([x,Ly+.092*s,sleeve+.141],[x,Ly+.039*s,h+.018],.0042,rope,404,4)
    rod([x,Ly+.032*s,h+.018],[x,Ly-.33*s,h-.011],.0048,metal,131,4)
    for(const t of [.03,.37,.866,.961]){
      const p=section(s<0?0:1,t),rise=p[2]
      const a=rise<sleeve?.097:.027
      rod([x,Ly-s*a,rise+.016],p,.0058,rope,404,5)
      rod([x,Ly-s*a,rise-.023],p,.0046,rope,404,5)
    }
    // Side tape and painted antenna, alternating bands ten centimetres
    // long. The far edge terminates at the actual side line on the floor.
    for(const tape of [0,.28]){
      const xp=x-.009*sign,yy=Ly-(.282+tape)*s
      const w=tape===0?.025:.043
      block(xp,yy,h-1.004,.012,w,.978,white,404)
      if(tape>.1)for(let k=0;k<8;k++){
        const a=[xp,yy,h+k*.1-.041],b=[xp,yy,h+k*.1+.059]
        rod(a,b,.0067,k%2?white:tint(orange,l),404,5)
      }
    }
    shadow(x,Ly,1.176,.948)
    shadow(x,Ly,.582,.416)
  }
}

// The slider is carried by six steel clamps on the original trusses.
// A full PVC skirt hangs below an open knotted section. Extra fabric
// accumulates in a concertina where the leading edge stops.
function divider(room,api,g,q){
  const {x,y,Y,h,leaves,folds}=q
  const {vert,quad,decal}=api
  const {light,rod,block,tint,ink,teal,steel,shadow}=g
  const track=6.627
  const n=Math.sign(x),normal=[-n,0,0]
  const shade=tint(steel,.72)
  const base=room.custom.court.scheme%2?[.258,.306,.351]:[.402,.371,.211]
  const canvas=tint(base,1.289)
  const leading=room.custom.court.scheme===1?orange:teal
  const length=Y-y
  for(const s of pair){
    block(x+.029*s,y+length*.5,track,.029,length,.078,shade,131)
    block(x+.022*s,y+length*.5,track-.004,.017,length,.012,ink,404)
  }
  for(let i=1;i<=5;i++){
    const u=16.48+i*4.16
    block(x,u,track+.077,.14,.164,.042,shade,131)
    block(x,u,7.091,.167,.224,.036,shade,131)
    for(const s of pair){
      rod([x+.056*s,u,track+.117],[x+.056*s,u,7.099],.014,shade,131,5)
      rod([x+.056*s,u,track+.117],[x+.35*s,u,7.123],.012,iron,404,5)
      block(x+.056*s,u,track+.113,.046,.043,.039,zinc,131)
    }
  }
  const limit=track-.162
  for(const [a,b,gather] of leaves){
    const w=b-a
    const cycles=gather?9:max(2,round(w*folds/12.46))
    const steps=cycles*6
    const rows=[0,.029,.043,.16,.525,.531,.57,.576,.782,.971,1]
    const style=(u,t)=>{
      const r=u*cycles*2*PI
      const wave=r+.231*sin(2.11*t+.65*u)+.147*sin(7.561*u)
      const depth=gather?.131:.033+.023*sin(r*.276)
      const fold=depth*sin(wave)
      const draw=(1-t)*sin(u*PI)*sin(2.48*u)
      const z=limit*t+(.079+.028*draw)*(1-t)-.041*(1-cos(r))*(.21+.53*t)
      const p=[x+fold+.039*draw,a+w*u,z]
      const dy=-depth*cycles*2*PI/w*cos(wave)
      const rate=hypot(1,dy)
      const N=[-n/rate,-n*dy/rate,-.035*draw]
      const ao=gather?.469+.419/rate:.911+.089*sin(wave)
      return {p,N,ao}
    }
    const seam=(h-.079)/(limit-.079)
    // Use the physical distance from each sewn edge to keep the piping,
    // hem and sockets aligned across the open and gathered sections.
    for(const open of [false,true]){
      const height=open?[seam,(seam+1)*.5,.963,1]:rows.map(v=>seam*v)
      const size=height.length,lights=[]
      for(let i=0;i<=steps;i++)for(let j=0;j<size;j++){
        const u=i/steps,t=height[j]
        const {p,N,ao}=style(u,t)
        if(i%3===0){
          // A drape is also an occluder. Sample outside its standing
          // footprint on both sides, then add a little through-light.
          const f=light(x-.217*n,p[1],p[2],normal)
          const b=light(x+.217*n,p[1],p[2],[n,0,0])
          const l=f.map((a,k)=>.694*a+.419*b[k])
          if(f.banks&&b.banks)l.banks=f.banks.map((a,k)=>.618*a+.382*b.banks[k])
          lights[j]=l
        }
        const stripe=j===0||j===1||j===5||j===6
        const dye=open?ink:stripe?leading:canvas
        const lightAt=tint(tint(dye,lights[j]),ao)
        const pitch=gather?.029:.073
        const v=open?(t-seam)*(limit-.079)/.076:-1-t/seam
        const id=vert(p,N,139,open?u*round(w/pitch):u*w,v,lightAt)
        if(i&&j)(open?decal:quad)(id-size-1,id-size,id-1,id)
      }
    }
    for(const t of [0,seam,1]){
      const dye=t===seam?tint(leading,1.2):t?cotton:leading
      for(let i=1;i<=steps;i++){
        const p=style((i-1)/steps,t).p,q=style(i/steps,t).p
        rod(p,q,t===1?.021:.014,tint(dye,.789),404,4)
      }
    }
    for(const u of [0,1]){
      const p=style(u,0).p,q=style(u,seam).p,r=style(u,1).p
      rod(p,q,.021,leading,404,6)
      rod(q,r,.022,cotton,404,6)
      const z=h*.5
      const r0=[p[0],p[1],z+.103],r1=[p[0],p[1]+(u?1:-1)*.061,z+.049]
      rod(r0,r1,.009,shade,131,5)
      const r2=[...r1];r2[2]-=.142
      rod(r1,r2,.011,iron,404,6)
      rod(r2,[...p.slice(0,2),z-.144],.009,shade,131,5)
    }
    for(let i=0;i<=cycles;i++){
      const p=style(i/cycles,1).p
      const q=[x,p[1],track+.021]
      rod(p,q,.009,zinc,131,5)
      block(x,p[1],track-.029,.086,.061,.048,shade,404)
      block(p[0],p[1],p[2]-.032,.045,.053,.066,iron,404)
    }
    const k=ceil(w/1.3)
    for(let i=0;i<k;i++)shadow(x,a+w*(i+.5)/k,gather?1.69:1.04,w/k*2.176)
  }
}
export function schoolTraining(room,api,g){
  for(const q of room.custom.crossing?.screens||[])if(q.kind==='net')practiceNet(room,api,g,q)
  else divider(room,api,g,q)
}

