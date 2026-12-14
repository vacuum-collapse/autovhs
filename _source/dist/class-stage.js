import {wallPoint,localPoint,footprint} from './class-catalogue.js'
// A shallow assembly dais with a pair of tab curtains. The brass rings
// pull from one end, disturbing the nearest folds while the outermost
// seam remains tacked against the fly. A narrow borrowed glow sits behind.
import {schoolFitting,steel,tin,ink,seal,brass,tone,ash,ivory,cream,paper,deep} from './class-fit.js'
import {random} from './plan.js'

function velvet(f,b,c,width,bottom,top,r){
  const cue=b.primary==='classStage'
  const open=b.primary==='classChalk'
  const {api}=f
  const gap=open?b.board.width*.5+.116:.013
  const per=Math.max(2,Math.round((width*.5-gap)/(open?.121:.168)))
  const wave=2*Math.PI*per
  const cloth=[[.179,.029,.019],[.149,.028,.018],[.038,.073,.105],[.124,.069,.061]][c.style]
  f.front(0,.013,.32,width+.123,top-.271,651,[.016,.013,.011])
  if(!open){
    f.front(.01,.02,.319,.183,top-.359,644,[.061,.058,.042])
    f.front(.032,.025,1.116,.114,.036,21,[.452,.351,.246])
    f.front(.03,.028,1.289,.026,.008,21,[.073,.092,.084])
  }
  f.rod([-width*.5-.087,.341,top+.033],[width*.5+.087,.341,top+.033],.027,646,brass,10)
  const moving=b.seed%2===0?1:-1
  for(const s of [-1,1]){
    const len=width*.5-gap
    const front=s===moving?.356:.311
    const count=per*7
    const along=f.axis([s,0,0]),angle=(Math.atan2(along[1],along[0])+2*Math.PI)%(Math.PI*2)
    const phase=r()*2.57
    const dye=tone(cloth,.846+.157*r())
    const zLines=[0,.011,.024,.164,.398,.656,.847,.926,.989,1]
    for(const [j,T] of zLines.entries()){
      for(let i=0;i<=count;i++){
        const u=i/count,g=wave*u+phase+.436*Math.sin(u*19+T*4)
        const a=g+.167*Math.sin(g*2.39+T*2.2)
        const fold=Math.sin(a),slope=Math.cos(a)
        const hem=(1-T)*(.014*Math.sin(g)+.003*Math.cos(21.3*g))
        const sag=.044*(1-T)*Math.sin(u*16.127)
        const X=s*(gap+u*len+u*(1-u)*.044*Math.sin(16*u+3*T))
        const Y=front+(.041+.012*(1-T))*fold+sag
        const Z=bottom+T*(top-bottom)+hem-.009*(1-Math.cos(g))*.5
        const A=Math.hypot(1,slope*1.51)
        const n=f.axis([-s*slope*1.51/A,1/A,.039*(1-T)])
        const edge=i===0||i===count||j===0||j===2||j===8
        const k=(.883+fold*.236+.189*Math.sin(g*.53+1.328*T))*(edge?.602:1)
        const p=f.to([X,Y,Z])
        const L=api.light(...p,f.frontN)
        const tint=L.map((v,i)=>v*dye[i]*k);tint.banks=L.banks
        const dynamic=cue&&s===moving
        const flexibility=(1-u)**1.92*(.713+.287*T)
        const v=api.vert(p,n,dynamic?654:651,dynamic?b.cue*192:u,
          dynamic?angle+8*Math.round(flexibility*255):T,tint)
        if(i&&j)api.quad(v-count-2,v-count-1,v-1,v)
      }
    }
    for(let i=0;i<=per;i++){
      const u=gap+len*i/per
      f.rod([s*u,.34,top-.033],[s*u,.34,top+.053],.009,646,brass,6)
    }
  }
  // A scalloped pelmet hides the track. The steep vertical folds have
  // a narrow woven braid that follows their actual lower edge.
  const repeats=Math.max(3,Math.floor(width/1.211)),nx=repeats*18
  for(let j=0;j<4;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,scallop=.5-.5*Math.cos(u*repeats*Math.PI*2)
    const wave=2*Math.PI*width/.155*u
    const z=top-.087-.086*scallop
    const h=[z,z+.016,z+.041,top+.136][j]
    const normal=f.axis([-.453*Math.cos(wave),.891,.036])
    const k=api.vert(f.to([(u-.5)*(width+.086),.487+.017*Math.sin(wave),h]),normal,651,u,j/3,
      f.mix(j<2?[.492,.271,.067]:cloth,.854+.187*Math.sin(wave)))
    if(i&&j)api.quad(k-nx-2,k-nx-1,k-1,k)
  }
}

// A pair of oak prize boards flank the return-wall radiator where the
// storage run leaves clear wall. No entry has been made for this year.
function honours(api,b,c,p){
  if(p.ornament<.115)return
  const i=b.returnWall,length=i%2?b.Y-b.y:b.X-b.x
  const before=wallPoint(b,i)
  const oak=tone(c.paint.desk,.601)
  const gold=[.736,.488,.144],brown=[.104,.052,.026]
  const winners=['BELL','MASON','WARD','ONYEKA','DALE','JONES','KHAN','LEE','WOOD','JOSHI','ALLEN','RILEY','HUGHES','WILKS']
  for(const s of [-1,1]){
    const x=1.316*s
    if(length<4.337)continue
    const here={...before,...localPoint(before,x,.046)}
    const a=footprint(here,1.093,.218)
    if([...(b.booth?[b.booth]:[]),...b.cases.filter(q=>q.height>1.16)].some(({area:q})=>
        !(a.X<q.x||a.x>q.X||a.Y<q.y||a.y>q.Y)))continue
    const r=random(b.seed^(s<0?0x8977:0x3f499))
    const f=schoolFitting(api,here)
    const z=1.167
    f.block(0,-.015,z,.929,.058,1.071,645,tone(oak,.677),.004)
    f.veneer(0,.016,z+.041,.883,.992,tone(oak,1.216),r()*.714)
    for(const a of [-1,1]){
      f.block(.443*a,.024,z+.027,.029,.026,1.019,645,oak)
      f.block(0,.024,z+(a<0?.018:1.021),.904,.024,.027,645,oak)
      f.front(.418*a,.02,z+1.004,.011,.011,646,brass)
    }
    f.front(0,.019,z+.861,.851,.101,645,tone(oak,.557))
    f.label(s<0?'SCHOOL CAPTAINS':'MUSIC PRIZES',0,.022,z+.906,.041,gold,.792,{font:'serif',tracking:.086})
    for(let i=0;i<2;i++){
      const u=(i-.5)*.401
      for(let j=0;j<12;j++){
        const year=1973+i*12+j
        const Z=z+.791-.061*j
        f.label(year,u-.129,.023,Z,.019,brown,.087,{font:'regular'})
        if(year===1996)continue
        const text=String.fromCharCode(65+Math.floor(23*r()))+'. '+winners[Math.floor(winners.length*r())]
        f.label(text,u+.046,.023,Z,.022,brown,.237,{font:'serif'})
      }
    }
  }
}

function speakerPair(f,width,b){
  const z=Math.min(b.height-.696,2.669)
  for(const s of [-1,1]){
    const x=s*(width*.5+.407)
    f.block(x,.071,z-.037,.17,.143,.353,646,tin)
    f.block(x,.194,z,.318,.24,.448,644,seal,.009)
    f.block(x,.311,z+.016,.293,.024,.417,651,[.034,.03,.021],.006)
    // Taut black cloth leaves a faint impression of the driver behind.
    f.rod([x,.32,z+.194],[x,.324,z+.194],.111,651,[.019,.02,.018],16)
    f.rod([x,.32,z+.354],[x,.324,z+.354],.039,651,[.014,.016,.013],10)
    for(const t of [-1,1]){
      f.front(x+.131*t,.325,z+.392,.008,.008,646,tin)
      f.front(x+.131*t,.325,z+.031,.008,.008,646,tin)
    }
    f.front(x-.071,.325,z+.033,.053,.017,646,tin)
    f.front(x-.071,.327,z+.037,.038,.007,646,brass)
    f.rod([x,.039,z+.129],[x,.039,b.height-.073],.005,644,ink,5)
  }
}

// Small die-cast open-book badge on a framed oak inset. Its initial
// matches the house on the door plates in this particular block.
function badge(f,x,y,z,c){
  const brass=[.619,.368,.094],edge=[.381,.172,.037]
  const ink=tone(c.paint.trim,.579),ivory=[.842,.665,.383]
  function disk(r,h,m,col){
    const L=f.mix(col)
    const center=f.api.vert(f.to([x,y+h,z]),f.frontN,m,.5,.5,L)
    for(let i=0;i<=24;i++){
      const u=Math.cos(i*Math.PI/12),v=Math.sin(i*Math.PI/12)
      const k=f.api.vert(f.to([x+r*u,y+h,z+r*v]),f.frontN,m,u,v,L)
      if(i)f.api.quad(center,k-1,center,k)
    }
  }
  f.rod([x,y,z],[x,y+.016,z],.127,646,edge,24)
  disk(.127,.016,646,edge)
  disk(.12,.018,646,brass)
  disk(.108,.019,644,ink)
  f.label(c.house,x,y+.022,z+.028,.075,ivory,.076,{font:'serif'})
  for(const s of [-1,1]){
    f.face([x+.003*s,y+.023,z-.064],[.067*s,0,.017],[0,0,.037],[0,1,0],646,brass)
    f.face([x+.001*s,y+.023,z-.074],[.079*s,0,.019],[0,0,.005],[0,1,0],646,edge)
    for(let i=0;i<3;i++)f.face([x+.013*s,y+.024,z-.057+.009*i],[.046*s,0,.012],[0,0,.002],[0,1,0],644,ink)
  }
}


function lectern(f,x,z,oak,c){
  const y=.741
  f.shadow(x,y,z+.0017,.749,.501,.417,.212)
  f.block(x,y,z,.587,.353,.054,645,oak,.006)
  f.block(x,y,z+.046,.559,.329,.037,645,tone(oak,.814),.005)
  f.block(x,y,z+.054,.527,.286,.956,645,tone(oak,.773))
  f.block(x,y+.153,z+.143,.449,.037,.738,645,tone(oak,1.049),.004)
  f.veneer(x,y+.174,z+.177,.399,.669,tone(oak,1.013),.512)
  badge(f,x,y+.174,z+.566,c)
  for(const s of [-1,1]){
    f.block(x+s*.241,y+.164,z+.065,.039,.058,.935,645,oak,.005)
    f.block(x+s*.241,y+.192,z+.119,.007,.004,.801,645,tone(oak,.587))
    f.block(x,y+.176,z+(s>0?.853:.148),.443,.019,.021,645,tone(oak,1.186),.002)
    f.block(x+s*.215,y+.18,z+.117,.013,.017,.813,645,tone(oak,.61))
  }
  f.block(x,y,z+.941,.58,.358,.046,645,oak,.005)
  f.block(x,y,z+.918,.549,.341,.031,645,tone(oak,.787),.006)
  const dir=[0,-.214,.977],rise=.085
  f.face([x-.306,y-.19,z+1.006],[.612,0,0],[0,.397,rise],dir,645,oak)
  f.face([x-.306,y+.207,z+.982],[.612,0,0],[0,0,rise+.027],[0,1,0],645,oak)
  for(const k of [-1,1]){
    f.face([x+.306*k,y-.19,z+.982],[0,.397,0],[0,0,.024],[k,0,0],645,oak)
    f.face([x+.306*k,y-.19,z+.982],[0,.397,rise],[0,0,.026],[k,0,0],645,tone(oak,1.15))
    f.front(x+.27*k,y+.209,z+1.032,.009,.009,646,brass)
  }
  f.block(x,y-.182,z+1.005,.597,.021,.033,645,tone(oak,.953),.004)
  f.front(x,y+.209,z+1.031,.528,.004,646,brass)
  f.face([x-.111,y-.109,z+1.025],[.219,0,0],[0,.269,.0576],dir,657,paper)
  // Narrow lectern microphone with a bowed neck and windscreen.
  f.rod([x-.233,y+.115,z+1.071],[x-.233,y+.115,z+1.317],.008,646,tin,7)
  f.rod([x-.233,y+.115,z+1.317],[x-.185,y+.083,z+1.395],.008,646,tin,7)
  f.rod([x-.185,y+.083,z+1.395],[x-.096,y-.039,z+1.425],.008,646,tin,7)
  f.rod([x-.121,y-.016,z+1.419],[x-.062,y-.086,z+1.443],.018,644,ink,8)
}

export function teachingStage(api,b,c,p){
  const f=schoolFitting(api,b.origin)
  const r=random(b.seed^0x314df4)
  const width=Math.min(9.27,b.w-1.837)
  const oak=tone(c.paint.desk,.704),Z=.321
  f.shadow(0,.667,.001,width+.243,.871,.422,.279)
  f.block(0,.512,0,width+.087,1.024,.319,645,tone(oak,.51))
  const n=Math.floor(width/.663)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*width/n
    f.block(x,1.041,.033,width/n-.007,.034,.251,645,tone(oak,.784+.148*r()),0,true)
    f.block(x,1.061,.193,.083,.01,.036,646,brass,0,true)
    f.front(x,1.068,.2,.068,.025,644,ink)
  }
  for(let i=0;i<8;i++)f.top(0,(i+.5)*.136,Z,width+.116,.1352,645,tone(oak,.913+.082*r()))
  f.block(0,1.071,.284,width+.131,.048,.036,645,oak,.005)
  for(const s of [-1,1]){
    f.block(s*(width*.5+.012),.27,Z,.091,.456,b.height-.608,645,oak)
    f.block(s*(width*.5+.034),.511,Z,.039,.034,b.height-.594,645,tone(oak,1.162))
  }
  f.block(0,.27,b.height-.294,width+.188,.537,.111,645,oak)
  f.block(0,1.142,0,1.45,.163,.143,645,oak)
  f.block(0,1.153,.143,1.482,.218,.019,645,tone(oak,1.216))
  f.shadow(0,1.207,.002,1.638,.322,.38,.211)
  velvet(f,b,c,width,.362,b.height-.462,r)
  if(p.density>.134)lectern(f,-width*.336,Z,oak,c)
  speakerPair(f,width,b)
  honours(api,b,c,p)
}

