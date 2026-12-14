import {airportPrint,frame,contactPatch} from './terminal-fit.js'
import {valise} from './baggage.js'

const rubber=[.019,.02,.02],graphite=[.034,.037,.036]
const upholstery=[[.036,.123,.137],[.192,.048,.024],[.054,.108,.089]]
const up=[0,0,1]

// One extrusion follows both bends. On the tubular sleds the curve
// continues down to the floor. On the beam seats it terminates under
// the pad. A separate padded cap covers the top of the arm.
function bend(api,x,y,path,w,h,coat,m=498,sides=7){
  for(let j=0;j<path.length;j++){
    const [a,z]=path[j],prev=path[Math.max(0,j-1)],next=path[Math.min(path.length-1,j+1)]
    const du=next[0]-prev[0],dz=next[1]-prev[1],s=1/Math.hypot(du,dz)
    for(let i=0;i<sides;i++){
      const t=2*Math.PI*i/sides,u=Math.cos(t),v=Math.sin(t)
      const normal=[u,-dz*s*v,du*s*v]
      const k=api.vert([x+w*u,y+a+h*normal[1],z+h*normal[2]],normal,m,i/sides,j/path.length,coat)
      if(j){
        const next=k+(i===sides-1?1-sides:1)
        api.quad(k-sides,next-sides,k,next)
      }
    }
  }
}

function cushion(api,cx,y,d,back,cloth,sag,scheme){
  const U=scheme===1?.277:.268,V=back?.221:.24
  const xyz=(u,v,h)=>back?[cx+u,y+d*(.26+.22*v-h),.682+v+.22*h]
    :[cx+u,y+d*(v-.018),.423+h-.061*v]
  const normal=(a,b,c)=>back?[a,d*(.215*b-.977*c),.977*b+.215*c]
    :[a,d*(.998*b+.061*c),.998*c-.061*b]
  let start
  const count=12,vinyl=scheme===2?487:486
  function ring(inset,r,h,side,out,k,timber=false){
    let first
    for(let j=0;j<count;j++){
      const s=j/3|0,a=(s+j%3/2)*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a)
      const u=(s===0||s===3?1:-1)*(U-inset-r)+dx*r
      const v=(s<2?1:-1)*(V-inset-r)+dy*r
      const n=normal(side*dx,side*dy,out)
      const fade=back?.87+.277*v/V:1-.23*v/V
      const color=cloth.map((c,i)=>c*k*fade*(.864+.28*n[2])*(timber?[5.37,1.42,.695][i]:1))
      color.banks=cloth.banks
      const i=api.vert(xyz(u,v,h),n,timber?482:vinyl,.5+.5*u/U,.5+.5*v/V,color)
      if(start!=null)api.quad(start+j,start+(j+1)%count,i,i-j+(j+1)%count)
      if(!j)first=i
    }
    start=first
  }
  function cap(){
    for(let i=0;i<5;i++)api.quad(start+i,start+i+1,start+11-i,start+10-i)
  }
  const ply=scheme===2,t=ply?.018:0
  ring(.011,.045,-.032,0,-1,.71,ply);cap()
  ring(.002,.047,-.019,1,0,.91,ply)
  if(ply)ring(.002,.047,-.007,.82,.57,1.24,true)
  ring(t+.002,.049,.008,1,0,.7)
  ring(t,.047,.013,.93,.35,1.24)
  ring(t+.005,.042,.022,.78,.62,.86)
  ring(t+.029,.039,.042,.096,.995,1.09)
  ring(.117,.031,.042-sag,0,1,.957);cap()
}

function armrest(api,x,y,base,grip){
  // Molded end caps are rounded about Z and share a shallow barrel.
  for(let j=0;j<10;j++){
    const a=Math.PI*(j%5)/4+(j<5?0:Math.PI),dx=Math.cos(a),dy=Math.sin(a)
    for(const [w,z,b] of [[.021,0,.64],[.027,.023,1],[.02,.036,1.48]]){
      const k=api.vert([x+dx*w,y+(j<5?.155:-.155)+dy*w,base+z],
        [dx,dy,z>.024?1:0],485,j/10,z/.036,grip.map(a=>a*b))
      const prev=j?k-3:k+27
      if(z>0)api.quad(prev-1,prev,k-1,k)
      if(z!==.023&&j>=5&&j<9)api.quad(k,k+3,k-3*(2*j-9),k-3*(2*j-8))
    }
  }
}

// The paper follows the pitch and depression of its own cushion.
// The crease, edges, back sheet and cover have separate thicknesses.
function magazine(api,x,y,z,angle,d,light){
  const cs=Math.cos(angle),sn=Math.sin(angle)
  const p=(u,v,h)=>[x+u*cs-v*sn,y+u*sn+v*cs,z+h-d*.061*(u*sn+v*cs)]
  const along=[.163*cs,.163*sn,-.163*.061*d*sn]
  const down=[.244*sn,-.244*cs,.244*.061*d*cs],n=[0,.061*d,.998]
  const leaf=light.map(x=>x*.76)
  api.face(p(-.137,.168,.001),along.map(k=>k*1.63),down.map(k=>k*1.41),n,15,1,rubber)
  for(const [h,c] of [[.002,graphite],[.004,leaf],[.006,leaf]]){
    api.face(p(-.081,.122,h),along,down,n,20,1,c)
  }
  api.face(p(-.081,-.122,.001),along,[0,0,.006],[sn,-cs,0],20,1,leaf)
  api.face(p(-.081,.122,.001),down,[0,0,.007],[-cs,-sn,0],20,1,graphite)
  api.face(p(-.081,.122,.007),along,down,n,20,1,leaf)
  airportPrint(api,3,p(-.081,.122,.008),along,down.map(k=>k*.364),n,601,light)
  for(let i=0;i<8;i++){
    const u=i<5?-.067:.017
    const a=along.map(k=>k*(i===0?.73:.314+.006*i))
    api.face(p(u,.022-i*.009,.008),a,down.map(k=>k*(i===0?.017:.006)),n,20,1,graphite)
  }
  airportPrint(api,5,p(-.058,-.055,.008),along.map(k=>k*.679),down.map(k=>k*.248),n,601,light)
}

export function boardingSeats(api,benches,A,dir,{scheme,gate},profile,second){
  const loops=scheme===1
  const seat=upholstery[scheme]
  for(const row of benches){
    const {x,y,n}=row,d=row.flip?-1:1,span=n*.614
    const skip=second&&row.skip>=0?n-row.skip-1:row.skip
    const nearest=x>A?0:n-1
    const L=api.light(x,y,.514,up),f=frame(api,x,y,0,0,L)
    const metal=f.tint(loops?[.391,.389,.373]:[.338,.351,.348],.874)
    const belt=f.tint(graphite),grip=f.tint([.042,.039,.036])
    const shadow=(x,y,w,d,strength=.38,edge=.065)=>contactPatch(api,f.point,x,y,.0027,w,d,strength,edge)
    shadow(0,0,span+.896,1.337,.263,.236)
    if(!loops){
      f.block(0,0,.283,span+.032,.114,.081,belt,481)
      for(const side of [-1,1]){
        const u=side*(span/2-.327)
        f.block(u,0,.251,.103,.155,.047,metal,480)
        bend(api,x+u,y,[[-.298,.028],[-.278,.078],[-.201,.171],[-.091,.251],[0,.271],[.101,.249],[.214,.157],[.278,.078],[.3,.028]],.036,.026,metal,498,8)
        // The steel is cut beneath a push-fit ABS cap. A recessed
        // screw holds it to the beam at the end of each run.
        f.block(side*(span/2+.016),0,.281,.024,.118,.085,belt,485,.007)
        f.face([side*(span/2+.029),-.006,.318],[0,.012,0],[0,0,.012],[side,0,0],metal,480)
        f.face([side*(span/2+.03),-.004,.323],[0,.008,0],[0,0,.002],[side,0,0],rubber,485)
        shadow(u,0,.331,.938,.203)
        for(const h of [-1,1]){
          f.block(u,h*.299,.001,.079,.087,.033,rubber,485)
          shadow(u,h*.299,.243,.207,.548)
        }
      }
    }
    for(let i=0;i<=n;i++){
      const u=-span/2+i*.614
      if(loops){
        // Closed tubular runner in the old pier. Short rubber isolators
        // contact the floor and raise the chrome clear of the tile.
        const arc=[[0,.614],[.191,.614],[.228,.606],[.249,.577],[.254,.531],[.254,.096],
          [.245,.058],[.223,.036],[.183,.029],[-.183,.029],[-.223,.036],[-.245,.058],
          [-.254,.096],[-.254,.531],[-.249,.577],[-.228,.606],[-.191,.614],[0,.614]]
        bend(api,x+u,y,arc,.015,.015,metal,498,6)
        for(const s of [-1,1])f.block(u,s*.162,0,.041,.092,.026,rubber,485)
        shadow(u,0,.157,.88,.283)
      }else{
        bend(api,x+u,y,[[0,.326],[-.124,.334],[-.194,.37],[-.218,.444],[-.203,.531],
          [-.164,.591],[-.127,.613],[.137,.613],[.172,.586],[.209,.515],[.219,.409],[.179,.361],[.095,.331],[0,.326]],.018,.012,metal,498,6)
      }
      armrest(api,x+u,y,.593,grip)
      if(i===n)continue
      const center=u+.307,cx=x+center
      const lit=api.light(cx,y,.52,up)
      const index=Number((x>A)===(dir>0))
      const id=(Math.round(30*y)+gate*13+index*29+(second?n-1-i:i)*11)%61
      const sag=.006+profile.wear*.009*(.54+.46*Math.sin(id))
      if(i===skip){
        f.block(center,0,.312,.563,.44,.066,belt)
        f.block(center,0,.377,.57,.45,.019,metal,480)
        f.block(center,0,.393,.567,.449,.027,f.tint([.136,.056,.021]),482)
        if(profile.clutter>.13)magazine(api,cx,y,.42,.13*profile.disorder,0,lit)
        continue
      }
      const cloth=seat.map((v,k)=>v*lit[k]*(.954-.135*profile.wear+.008*(id%11)))
      cloth.banks=lit.banks
      f.block(center,0,.348,.536,.418,.053,belt,485)
      for(const side of [-1,1]){
        const X=center+side*.238
        f.tube([X,.174*d,.357],[X,.307*d,.783],.015,metal,498,6)
      }
      if(loops)f.block(center,0,.365,.61,.102,.039,f.tint([.092,.099,.098]),480)
      cushion(api,cx,y,d,false,cloth,sag,scheme)
      cushion(api,cx,y,d,true,cloth,sag*.65,scheme)
      const needPaper=!index&&i===nearest&&y>13.5&&profile.clutter>.13
      if(needPaper||id<profile.clutter*5)
        magazine(api,cx,y-d*.018,.465-sag,(.17-.007*id)*profile.disorder,d,lit)
      if(i===n-1-nearest&&id<profile.density*44&&y>8.5&&y<13.51)
        valise(api,cx,y-.635,0,.19*profile.disorder*(index?1:-1),scheme)
    }
  }
}
