// An oak school upright. The keyboard uses 52 individual rectangular
// fronts. Above the whites, the paired and triple sharps leave B–C and
// E–F clear. The felt stop rails and two hinges run behind the keybed.
import {schoolFitting,steel,ink,seal,brass,tone,ivory,paper} from './class-fit.js'
import {random} from './plan.js'
import {schoolPart} from './class-chalk.js'

function keybed(f,b,centre,r){
  const step=.0234,width=step-.00102
  const off=centre-25.5*step,z=.801
  const {api}=f
  const cue=b.primary==='classKey'?b.cue*192:2048
  const red=[.264,.016,.018]
  f.block(centre,-.061,z-.052,1.228,.163,.028,644,seal)
  f.front(centre,.024,z-.027,1.218,.014,644,seal)
  f.block(centre,-.14,z,.01+step*52,.012,.014,651,red)
  const colour=[.922,.865,.751]
  for(let i=0;i<52;i++){
    const u=off+i*step
    const dye=tone(colour,.943+r()*.099)
    // B3 is white key 22. Encode the lever ratio independently at the
    // top and front edges, so the ivory dips about its hidden balance pin.
    const action=i===22
    const rows=[[-.138,z-.003,.778],[-.117,z,.918],[.026,z,1.14],
      [.03,z-.0028,1.026],[.029,z-.007,.828],[.027,z-.019,.771]]
    for(let j=0;j<rows.length;j++){
      const [v,Z,br]=rows[j]
      const [a,A]=rows[Math.max(j-1,0)],[q,Q]=rows[Math.min(j+1,rows.length-1)]
      const len=Math.hypot(q-a,Q-A)
      const n=f.axis([0,(A-Q)/len,(q-a)/len])
      for(const s of [-1,1]){
        const p=f.to([u+s*width*.5,v,Z])
        const k=api.vert(p,n,action?652:656,action?cue:s,(v+.169)/.199,f.mix(dye,br))
        if(s===1&&j)api.quad(k-3,k-2,k-1,k)
      }
    }
    if(i===51||i%7===1||i%7===4)continue
    const x=u+step*.5
    f.block(x,-.084,z+.0002,.0131,.098,.013,644,[.012,.011,.01])
    f.top(x,-.084,z+.0138,.011,.095,656,[.018,.017,.016])
  }
}

function score(f,x,z,exercise){
  // A double-page part open on the fallboard. Two separate planes lean
  // against the rest. The spine rests on the horizontal music ledge.
  for(const s of [-1,1]){
    const origin=x+s*.007
    function slip(u,h,w,d,front,m,c){
      const v=-.115-h*.124-u*.038
      f.face([origin+s*u,v+front,z+h],[w*s,-w*.038,0],[0,-d*.124,d],[.038*s,.991,.123],m,c)
    }
    slip(0,0,.167,.228,0,657,paper)
    slip(.005,.005,.16,.219,.001,657,ivory)
    for(let j=0;j<4;j++){
      const y=.023+.046*j
      for(let k=0;k<5;k++)slip(.014,y+.00365*k,.137,.00076,.0019,657,tone(ink,2.148))
      const part=schoolPart(exercise,j%2===0)
      for(let i=0;i<7;i++){
        const note=part[i],Y=y+.001825*note,U=s>0?.021+i*.0161:.136-i*.0161
        slip(U,Y-.0017,.005,.0035,.0025,657,ink)
        slip(U+((s>0)===(note<4)?.004:0),Y-(note<4?0:.012),.001,.012,.0025,657,ink)
      }
      slip(.083,y,.001,.0146,.0021,657,ink)
    }
    slip(.044,.201,.078,.003,.0019,657,ink)
  }
}

function pianoBench(f,centre,oak){
  const v=.423
  f.shadow(centre,v,.0019,.917,.632,.365,.198)
  for(const s of [-1,1])for(const a of [-1,1]){
    const x=centre+s*.301,y=v+a*.126
    f.block(x,y,.014,.042,.042,.416,645,oak)
    f.block(x,y,0,.043,.043,.025,644,seal)
    f.shadow(x,y,.0023,.126,.118,.63,.084)
  }
  f.block(centre,v,.368,.673,.319,.071,645,tone(oak,.79))
  f.block(centre,v,.439,.716,.346,.019,645,oak,.004)
  f.block(centre,v,.458,.717,.347,.045,644,[.052,.034,.023],.018)
  for(const s of [-1,1]){
    f.rod([centre+s*.336,v,.404],[centre+s*.371,v,.404],.016,646,steel,7)
    f.rod([centre+s*.367,v,.404],[centre+s*.392,v,.404],.042,644,ink,9)
    f.rod([centre+s*.391,v,.404],[centre+s*.396,v,.404],.027,646,brass,9)
  }
}

export function teachingPiano(api,b,c,p){
  const f=schoolFitting(api,b.piano),r=random(b.seed^0x88af46)
  const x=.0819,oak=[[.353,.15,.046],[.284,.109,.029],[.429,.204,.066],[.357,.132,.029]][c.style]
  const edge=tone(oak,.536)
  f.shadow(x,-.248,.001,1.714,.823,.477,.317)
  // Instrument chassis and a pair of steel undercarriages on twin castors.
  f.block(x,-.365,.143,1.353,.353,1.062,645,edge)
  f.block(x,-.176,.126,1.327,.037,.572,645,tone(oak,.869))
  f.veneer(x,-.156,.136,1.31,.539,tone(oak,.673),.134)
  f.block(x,-.162,.118,1.39,.056,.076,645,edge)
  for(const s of [-1,1]){
    const u=x+s*.681
    f.block(u,-.251,.077,.074,.638,.086,645,oak,.007)
    for(const a of [-.505,.016]){
      for(const side of [-1,1]){
        const y=a+.017*side
        f.rod([u,y-.007,.032],[u,y+.007,.032],.032,644,ink,9)
        f.rod([u,y-.009,.032],[u,y+.009,.032],.016,646,tinColour,8)
      }
      f.block(u,a,.033,.026,.015,.059,646,steel)
      f.shadow(u,a,.002,.166,.14,.586,.071)
    }
    f.block(u,-.371,.163,.044,.379,1.067,645,oak)
    f.block(u,.017,.163,.045,.045,.569,645,oak,.006)
    f.block(u,-.066,.686,.064,.242,.159,645,oak,.006)
    f.block(u,-.086,.81,.053,.219,.046,645,tone(oak,1.165))
    const pedal=x+s*.068
    f.block(pedal,-.131,.12,.046,.023,.067,644,ink)
    f.rod([pedal,-.123,.133],[pedal,-.073,.089],.012,646,brass,7)
    f.block(pedal,-.042,.078,.032,.096,.022,646,brass,.007)
  }
  // Full lid, top lock and unclipped music panel.
  f.block(x,-.359,1.211,1.419,.401,.034,645,oak,.006)
  f.block(x,-.177,.951,1.307,.043,.246,645,tone(oak,1.055))
  f.veneer(x,-.1537,.956,1.298,.238,tone(oak,1.128),.597)
  f.front(x,-.152,1.176,.018,.022,646,brass)
  f.front(x,-.149,1.18,.006,.013,644,seal)
  f.block(x,-.176,.936,1.329,.076,.023,645,edge)
  f.block(x,-.177,.82,1.293,.068,.123,645,oak,.013)
  f.block(x,-.138,.867,1.294,.047,.012,646,brass)
  for(let i=-6;i<=6;i++){
    f.rod([x+i*.096-.033,-.114,.873],[x+i*.096+.033,-.114,.873],.0042,646,brass,6)
  }
  f.block(x,-.149,.908,1.283,.072,.014,645,edge)
  f.veneer(x,-.141,.829,1.268,.038,edge,.814)
  f.label('K E L S O N',x,-.138,.844,.0174,[1.348,.869,.241],.203,{font:'serif',tracking:.078})
  f.block(x,-.079,.691,1.338,.263,.077,645,oak)
  f.veneer(x,.054,.693,1.328,.064,oak,1.735)
  f.front(x,.055,.719,1.303,.017,645,edge)
  f.front(x,.056,.722,.019,.012,646,brass)
  keybed(f,b,x,r)
  if(p.density>.118)pianoBench(f,x-.026+.14*p.disorder*(r()-.5),edge)
  if(p.clutter>.18||p.ornament>.611)score(f,x-.06+.147*r(),.915,c.exercise)
}

const tinColour=[.157,.143,.121]

