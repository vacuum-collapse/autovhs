// A chalk line is drawn in order, not a fade over an image of the sum.
// The points carry the time at which the tip reached them. Reading a
// distant cue out of sequence therefore retains marks in earlier rooms.
import {random} from './plan.js'

const marks={
  0:[[.48,.93,.35,1,.2,.96,.08,.82,.018,.561,.032,.29,.089,.092,.225,.017,.399,.051,.502,.216,.584,.55,.561,.81,.45,.933,.281,.95]],
  1:[[.021,.76,.213,.928,.359,1.02,.29,.608,.246,.01],[.052,-.014,.509,.031]],
  2:[[.043,.76,.149,.915,.334,1.012,.476,.987,.569,.886,.536,.702,.379,.497,.151,.269,.006,.056,.564,.041,.65,.081]],
  3:[[.026,.96,.268,1.009,.544,.961,.456,.804,.25,.586,.414,.593,.556,.516,.59,.366,.513,.169,.341,.036,.163,0,.012,.048]],
  4:[[.421,1.008,.268,.753,.016,.461,-.027,.357,.607,.392],[.457,.735,.421,.37,.391,-.031]],
  5:[[.581,.989,.17,.969,.064,.589,.317,.614,.519,.561,.577,.395,.533,.206,.374,.049,.218,-.014,.061,.037,-.007,.106]],
  6:[[.544,.995,.417,.933,.22,.711,.069,.458,.043,.249,.087,.121,.207,.007,.38,.04,.523,.136,.588,.286,.534,.43,.364,.497,.233,.456,.11,.343]],
  7:[[.012,.922,.331,.963,.622,1.006,.418,.679,.197,.279,.091,-.08],[.079,.46,.464,.492]],
  8:[[.348,.537,.147,.647,.08,.776,.127,.921,.29,1.013,.435,.977,.565,.869,.517,.729,.263,.548,.055,.335,.027,.161,.181,.019,.372,.025,.541,.134,.593,.29,.513,.406,.301,.566]],
  9:[[.537,.812,.48,.972,.331,.993,.16,.936,.034,.768,.047,.617,.171,.525,.311,.54,.474,.676,.576,.912,.499,.503,.375,.182,.266,-.051]],
  '=':[[.037,.542,.26,.56,.58,.535],[.011,.303,.568,.342]],
  'x':[[.032,.683,.218,.526,.491,.16,.617,.073],[.614,.742,.299,.454,.091,.206,.003,.084]],
  '+':[[.034,.414,.611,.448],[.363,.794,.307,.041]],
  '/':[[.531,1.043,.296,.543,.005,-.052]],
  ':':[[.28,.691,.28,.641],[.281,.238,.28,.181]],
  '?':[[.031,.798,.146,.947,.306,.988,.449,.961,.56,.84,.511,.688,.272,.469,.246,.308],[.235,.073,.24,.001]],
  '-':[[.049,.401,.567,.449]],
  'o':[[.279,.579,.098,.478,.094,.239,.21,.062,.395,.081,.511,.26,.464,.513,.246,.561]],
  'm':[[.009,.615,-.03,.024,.106,.483,.212,.586,.278,.519,.242,.062,.375,.461,.529,.573,.604,.517,.563,.08,.677,.175]],
  'c':[[.487,.484,.369,.587,.229,.559,.086,.423,.047,.249,.13,.099,.272,.054,.477,.18]],
  'g':[[.424,.469,.365,.592,.22,.58,.075,.447,.06,.24,.154,.109,.404,.265,.494,.52,.409,-.035,.311,-.264,.138,-.308,-.007,-.208]]
}
const white=[1.31,1.303,1.201],yellow=[1.244,.881,.246],sage=[.474,.726,.687]

// Two four-beat phrases. Pitch is a white-key offset above the
// bottom line of the bass stave (G2). The held B3 on the board is the
// loose key on the upright. The lesson's factors shape the approach.
export function schoolPart({a,b,result},answer=false){
  const first=a%4,turn=(b+result)%4
  const phrase=[first+1,first+3,turn+2,turn+4,4+first%3,6+turn%3,9]
  return answer?[9,7-turn,5+first,6-turn,5-first,3+turn,first+1]:phrase
}

export function slateSize(b){
  const wet=b.use==='cook'||b.use==='wash'
  const h=wet?.743:b.use==='assembly'?.877:b.use==='music'?.94:1.101
  return [b.board.width,b.board.z-h*.5,h]
}

export function chalk(f,b,c,span,base,h,observer){
  const r=random(b.seed^0x01225e41),{a,b:k,result,hour,minute}=c.exercise
  const mark=b.cue*192,drawing=b.primary==='classChalk',solving=b.primary==='classCopy'
  const early=drawing?mark+.86:-1,late=solving?mark+1.41:-1
  const {api,frontN}=f
  const tints=new Map()
  function smooth(points){
    const result=points.slice(0,2)
    for(let i=2;i<points.length-2;i+=2){
      const x=points[i],y=points[i+1]
      const a=points[i-2]-x,b=points[i-1]-y,A=points[i+2]-x,B=points[i+3]-y
      const turn=(a*A+b*B)/(Math.hypot(a,b)*Math.hypot(A,B)||1)
      if(turn>-.17){result.push(x,y);continue}
      result.push(x+a*.216,y+b*.216,x+A*.197,y+B*.197)
    }
    return result.concat(points.slice(-2))
  }
  function line(points,width,paint=white,start=-1,duration=0){
    const len=[0],s=points.length
    for(let i=2;i<s;i+=2)len.push(len.at(-1)+Math.hypot(points[i]-points[i-2],points[i+1]-points[i-1]))
    const full=len.at(-1)||1
    if(observer){
      if(start>=0)observer(points,len,start,duration,width)
      for(let j=0;j<s;j+=2)r()
      return
    }
    if(!tints.has(paint))tints.set(paint,f.mix(paint))
    const col=tints.get(paint)
    for(let j=0;j<s;j+=2){
      const k=Math.max(0,j-2),t=Math.min(s-2,j+2)
      const a=len[j/2]-len[k/2]||1,d=len[t/2]-len[j/2]||1
      const dx=(points[j]-points[k])/a+(points[t]-points[j])/d
      const dy=(points[j+1]-points[k+1])/a+(points[t+1]-points[j+1])/d
      // Join at the bisector. Long strokes must not force a corner
      // into a needle point when the next mark is only a centimetre.
      const size=Math.hypot(dx,dy)||1
      const miter=k===j||j===t?1:Math.min(1.47,2/size)
      const scale=width*(.446+.213*r())*miter/size
      const now=start<0?-1:start+duration*len[j/2]/full
      for(let i=0;i<2;i++){
        const d=scale*(i*2-1)
        const p=f.to([points[j]+dy*d,.0038,points[j+1]-dx*d])
        const v=api.vert(p,frontN,648,now,i,col)
        if(i&&j)api.decal(v-3,v-2,v-1,v)
      }
    }
  }
  // Numbers lean as a group. Keep only a few millimetres of individual
  // baseline variation so that a row of calculations still reads in tape.
  function write(txt,x,z,H,paint=white,start=-1,time=0){
    txt=String(txt)
    const pitch=.826*H
    for(let i=0;i<txt.length;i++){
      const origin=x+i*pitch,strokes=marks[txt[i]]
      if(!strokes)continue
      const scale=H*(.927+.128*r()),y=z+H*.049*(r()-.5)
      const shear=(r()-.118)*.09
      for(const [j,g] of strokes.entries()){
        const pts=[]
        for(let l=0;l<g.length;l+=2){
          pts.push(origin+scale*(g[l]+shear*g[l+1]+.027*(r()-.5)),y+scale*(g[l+1]+.028*(r()-.5)))
        }
        const now=start+(i+j/strokes.length)*time/txt.length
        const stroke='0235689gocm?'.includes(txt[i])?smooth(pts):pts
        line(stroke,.0041+H*.063,paint,start<0?-1:now,.946*time/(txt.length*strokes.length))
      }
    }
    return x+txt.length*pitch
  }
  const w=span*.5-.088,z=base+.504*h
  function ruler(y){
    line([-w,y,-w*.22,y+.002,w*.35,y-.001,w,y+.003],.0068,sage)
  }
  function bar(x,y,X,at=-1){
    const W=X-x
    line([x,y,x+.35*W,y+.003,x+.711*W,y-.001,X,y+.0052],.013,white,at,.334)
  }
  function stave(y,answer=false){
    const step=h*.038
    for(let j=0;j<5;j++)ruler(y+j*step)
    const clef=-w+.045
    // Bass clef curls around F, followed by a chalked time signature.
    const C=y+3*step
    line(smooth([clef+.027,C,clef+.012,C-.009,clef-.002,C+.005,clef+.013,C+.034,
      clef+.046,C+.047,clef+.081,C+.034,clef+.084,C+.003,clef+.073,C-.034,
      clef+.049,C-.066,clef-.012,C-.105]),.013)
    for(const s of [-1,1])line([clef+.115,C+.019*s,clef+.112,C+.019*s+.004],.017)
    for(const d of [0,2])write('4',clef+.176,y+d*step+.006,step*1.691)
    const x0=clef+.297,pitch=(w-x0)/8
    const tune=schoolPart(c.exercise,answer)
    for(let i=0;i<tune.length;i++){
      const x=x0+(i+.39)*pitch,Y=y+tune[i]*step*.5
      const dx=step*.563,dy=step*.344
      const paint=tune[i]===9?yellow:white
      line([x-dx,Y-dy*.31,x-dx*.496,Y+dy*.72,x+dx*.42,Y+dy,x+dx,Y+dy*.497,
        x+dx*.61,Y-dy*.652,x-dx*.49,Y-dy,x-dx,Y-dy*.31],.0096,paint)
      if(i<6)line([x-dx*.71,Y-.005,x+dx*.714,Y+.006],.016,paint)
      const dir=tune[i]>=4?-1:1
      line([x+dx*dir,Y,x+dx*dir+.001,Y+.111*dir],.0079,paint)
      if(i===3)line([x+pitch*.563,y,x+pitch*.57,y+step*4],.009,white)
    }
    for(const a of [.033,.006])line([w-a,y,w-a+.002,y+step*4],a>.02?.007:.014,white)
  }
  function sum(){
    const H=Math.min(.211,h*.202,w*.256),x=-3.562*H,Y=z-.107*h
    const times=a+c.exercise.operator+k+'='
    const X=write(times,x,Y,H,white,early,drawing?1.86:0)
    if(b.trace==='continued'||solving){
      const end=write(result,X+.016,Y,H,yellow,late,1.16)
      bar(X,Y-.049,end,solving?mark+2.85:-1)
    }else if(!drawing&&b.trace==='single'){
      write(result,X+.016,Y,H,yellow)
    }
    if(b.use==='music')stave(z+.182*h)
    else{
      const hh=Math.min(.079,h*.079),row=z+.263*h
      write(b.number,-w+.018,row,hh,yellow)
      write('1/7/96',w-.442,row,hh)
      ruler(row-.048)
    }
    if(w>1.088){
      const step=Math.min(.133,h*.134)
      write(a+'+'+a+'='+a*2,-w+.022,z-.317*h,step*.57,sage)
      line([.086,z-.232*h,.086,z-.362*h],.005,sage)
      write(a+'x2='+a*2,.183,z-.317*h,step*.57,sage)
    }
  }
  if(b.trace!=='single'||solving)sum()
  else if(b.use==='high'){
    const left=-.72*w,right=.26*w,low=z-.282*h,high=z+.216*h
    const m=Math.min(w*.122,h*.094)
    line([left,low,left,high,right,low,left-.016,low],.015)
    line([left+.07,low,left+.07,low+.07,left,low+.073],.008)
    line([left,high,right,high,right,low],.0071,sage)
    write(k+'cm',left-.13,high+.033,m,yellow)
    write(a+'cm',.5*(left+right)-.161,low-.14,m)
    write(a+'x'+k+'=',w*.303,z+.049,m,white,early,1.211)
    write(result,w*.466,z-.143,m*1.28,yellow,drawing?early+1.211:-1,.623)
  }else if(b.use==='music'&&!drawing){
    stave(z+.106*h)
    stave(z-.293*h,true)
  }else if(b.use==='cook'&&!drawing){
    write('1/2',-w+.133,z+.041,.113,white)
    write(a*k+'g',-.28,z+.041,.113,yellow)
    ruler(z-.049)
    write('1/4',-w+.133,z-.267,.113,white)
    write(a*2+'g',-.278,z-.267,.113,yellow)
    line([.741,z+.198,.764,z-.282],.007,sage)
  }else if(b.use==='wash'||b.use==='assembly'){
    const L=Math.min(.297,w*.24)
    write(hour+':'+minute,-1.518*L,z-.417*L,L,white,early,1.86)
    bar(-1.608*L,z-.748*L,1.796*L)
  }else sum()
}

