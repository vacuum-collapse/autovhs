// The letter boxes outlasted the tenants. Two installations survive,
// an older bank of veneered pigeonholes and a later steel replacement.
const {sin,cos,min}=Math
const black=[.023,.018,.014],enamel=[.588,.549,.464],ivory=[.829,.772,.649]
const nickel=[.318,.29,.232],brass=[.411,.217,.078]
const walnut=[.099,.044,.023],oak=[.184,.079,.04]
const up=[0,0,1],front=[0,1,0]
const offices=['ARCHIVES','ENREGISTREMENT','DOMAINES','HYPOTHÈQUES','CADASTRE','CONTENTIEUX',
  'DÉPÔT','EXTRAITS','CONSERVATION','PROPRIÉTÉ','RECHERCHES','PERSONNEL']
const mix=(c,k)=>c.map(x=>k*x)

function ring(o,x,d,z,r,col,m=182){
  for(let i=0;i<=12;i++){
    const a=2*Math.PI*i/12,c=cos(a),s=sin(a)
    for(let k=0;k<2;k++){
      const radius=k?r:r-.0021
      const v=o.put([x+radius*c,d,z+radius*s],[c,s,1],col,m,1-.38*k)
      if(i&&k)o.quad(v-3,v-2,v-1,v)
    }
  }
}

function key(o,x,z){
  const u=[x,.049,z]
  o.bar([x,.018,z],u,.005,nickel,182,6)
  ring(o,x,.05,z-.008,.015,brass)
  ring(o,x+.002,.051,z-.031,.016,nickel)
  o.bar([x+.009,.05,z-.041],[x+.026,.05,z-.077],.0042,nickel,182,5)
  for(const z1 of [-.066,-.071])o.box(x+.025,.05,z+z1,.011,.003,.003,brass,182)
}

function slip(o,u,d,z,i){
  const col=[ivory,[.437,.534,.556],[.676,.534,.362]][i%3]
  const p=(x,a,b)=>[u+x,d+a,z+b]
  const U=.106
  const strips=[[0,.002],[.019,.008],[.048,.002],[.071,-.014],[.074,-.039]]
  for(let j=0;j<strips.length;j++){
    const [a,b]=strips[j]
    for(const s of [-1,1]){
      const normal=j<2?up:[0,.51,.813]
      const v=o.put(p(s*U+a*.111,a,b+.091*a*s),normal,col,20,.96)
      if(j&&s===1)o.quad(v-3,v-2,v-1,v)
    }
  }
}

export function palierMail(room,api,T){
  const a=room.custom.landings,m=a.mail
  if(!m)return
  const {shop}=T
  const {x,y,z,cream,count:n,odd}=m
  const o=shop(api,x,y),N=cream?4:6
  const tint=cream?enamel:oak,wood=cream?825:821
  const width=n*.294,height=N*(cream?.229:.139),step=height/N
  const low=z-height*.5,high=z+height*.5
  const seed=room.custom.key>>>0
  o.box(0,.141,z,width+.086,.283,height+.086,black,820,.537)
  for(const s of [-1,1]){
    o.box(s*(width*.5+.026),.164,z,.052,.328,height+.094,tint,wood,.414)
    o.box(0,.167,s>0?high+.02:low-.02,width+.091,.336,.039,tint,wood,.418)
    o.box(0,.329,s>0?high+.034:low-.034,width+.107,.028,.012,brass,182,.477)
  }
  for(let i=0;i<=n;i++){
    const u=.294*(i-n/2)
    if(i>0&&i<n)o.box(u,.184,z,.018,.291,height+.027,tint,wood,.481)
    if(i===n)continue
    for(let k=0;k<N;k++){
      const X=u+.147,Z=low+(k+.5)*step,index=i*N+k
      const open=room.custom.disorder>.183&&index===(seed+3)%n+(N*min(1,n-1))
      const A=open?.384+.468*a.carpet:0
      const door=shop(api,x+X+.135*(cos(A)-1),y-.308-.135*sin(A),-sin(A),-cos(A))
      const name=offices[(seed+(odd?0:index))%offices.length]
      const side=cream?-1:1
      const c=mix(tint,.913+.186*((index+21)*31%17)/17)
      if(open){
        o.panel(X,.284,Z-step*.5,.271,step,black,820)
        o.box(X,.29,Z-step*.5+.011,.256,.052,.013,walnut,821)
        o.box(X,.305,Z-step*.5+.025,.224,.046,.016,ivory,20)
      }
      door.box(0,0,Z,.268,.017,step-.009,c,wood)
      const slot=Z+(cream?.073:.032)
      door.panel(0,.009,slot-.013,.228,.029,black,820)
      door.box(0,.012,slot+.013,.232,.009,.005,cream?nickel:oak,cream?182:821)
      if(!cream){
        door.box(0,.016,slot-.015,.239,.014,.024,nickel,182)
        door.box(-.008,.016,slot+.002,.219,.009,.012,nickel,182)
      }
      const lockZ=Z-(cream?.019:.036),X1=side*.095
      door.bar([X1,.01,lockZ],[X1,.021,lockZ],.0145,nickel,182,8)
      door.panel(X1,.022,lockZ-.007,.0031,.013,black,820)
      if(open)key(door,X1,lockZ)
      const ctr=cream?.052:-.033,z1=cream?Z-.071:Z-.038
      door.box(ctr,.012,z1,.133,.008,.031,cream?nickel:walnut,cream?182:821)
      door.panel(ctr,.017,z1-.012,.126,.024,ivory,20)
      if((index+5)%8!==0||odd)door.word(name,ctr,.018,z1,.011,black,.113,{font:'regular'})
      if(index%9===1&&!cream){
        const left=side*.039
        door.panel(left,.018,z1-.011,.021,.022,ivory,20)
        ring(door,left,.019,z1,.008,[.44,.029,.012],20)
      }
      if(!open&&room.custom.clutter>.143&&((index+seed)%7===0||odd&&index%5===3))slip(door,0,.017,slot,index)
    }
  }
  o.box(0,.023,2.218,.693,.047,.061,brass,182)
  for(const s of [-1,1])o.bar([s*.289,.027,2.214],[s*.289,.357,2.216],.009,black,820,6)
  o.box(0,.36,2.229,.823,.109,.063,tint,wood)
  o.box(0,.378,2.207,.79,.097,.012,nickel,182)
  o.box(0,.368,2.189,.787,.068,.024,[1.58,1.456,1.096],184)
  o.box(0,.046,1.999,.933,.041,.163,walnut,821)
  o.panel(0,.068,1.932,.901,.131,black,820)
  o.word('COURRIER',0,.069,1.996,.072,ivory,.692)
}

