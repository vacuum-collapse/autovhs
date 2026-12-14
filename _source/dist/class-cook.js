// Home economics. Fitted and rolling benches share the same crown,
// ivory laminate and pulls, but the carry surfaces have independent loads.
import {schoolFitting,steel,tin,ink,seal,brass,tone,ash,ivory,cream,paper,deep} from './class-fit.js'
import {placed,deskText,exerciseBooks} from './class-tables.js'
import {beaker,faucet} from './class-basin.js'
import {random} from './plan.js'

const cabinet=[[.292,.337,.269],[.404,.326,.214],[.263,.328,.333],[.462,.337,.169]]
const counter=[.719,.692,.542],glaze=[.818,.793,.672]
function pull(f,u,v,z){
  for(const s of [-1,1])f.rod([u+s*.058,v,z],[u+s*.058,v+.027,z],.0058,646,tin,6)
  f.rod([u-.064,v+.027,z],[u+.064,v+.027,z],.006,646,steel,7)
}
function door(f,x,v,z,w,h,col,side=0){
  f.block(x,v-.011,z,w-.009,.024,h-.007,644,col,0,true)
  const offset=side*(w*.5-.109)
  pull(f,x+offset,v+.001,z+h-(h>.262?.113:h*.5))
}
function run(f,a,b,y,surface,n){
  const w=(b-a)/n
  f.block((a+b)*.5,.327,.013,b-a,.571,.096,644,tone(surface,.417),0,true)
  f.block((a+b)*.5,.339,.093,b-a,.621,.631,644,tone(surface,.326),0,true)
  for(let i=0;i<n;i++){
    const x=a+(i+.5)*w
    if(i%6===4){
      for(let j=0;j<4;j++)door(f,x,y,.113+j*.171,w,.171,surface)
    }else{
      door(f,x,y,.109,w,.526,surface,i%2?-1:1)
      door(f,x,y,.638,w,.156,surface)
    }
  }
}

function sink(f,x,b){
  const l=x-.291,r=x+.291,y=.446
  f.block(x,y,.727,.594,.37,.011,646,tin)
  for(const s of [-1,1]){
    f.block(x+s*.29,y,.733,.009,.37,.108,646,steel)
    f.block(x,y+s*.181,.733,.583,.012,.108,646,steel)
    f.block(x+s*.296,y,.833,.022,.389,.01,646,steel)
    f.block(x,y+s*.186,.833,.585,.022,.01,646,steel)
  }
  f.lathe(x,.507,[[.036,.036,.738],[.03,.03,.74],[.021,.021,.739],[0,0,.739,.26]],646,tin,12)
  f.block(x,.136,.796,.584,.27,.037,644,counter)
  f.block(x,.666,.796,.584,.066,.037,644,counter)
  for(const [a,B] of [[l-.342,l],[r,r+.342]]){
    f.block((a+B)/2,y,.833,B-a,.395,.006,646,steel)
    for(let i=0;i<6;i++)f.rod([a+.033+i*.053,.327,.839],[a+.033+i*.053,.61,.839],.004,646,steel,6)
  }
  faucet(f,x,b,true)
}
function kettle(f,x,y,z,col){
  f.lathe(x,y,[[.071,.071,z],[.092,.092,z+.008],[.099,.099,z+.046],
    [.092,.092,z+.087],[.062,.062,z+.119],[.051,.051,z+.122]],656,col,14)
  f.lathe(x,y,[[.056,.056,z+.122],[.043,.043,z+.132],[.014,.014,z+.141]],646,steel,12)
  f.block(x,y,z+.139,.025,.025,.019,644,ink,.006)
  f.rod([x-.074,y,z+.056],[x-.15,y,z+.126],.021,646,steel,9)
  f.rod([x-.141,y,z+.119],[x-.154,y,z+.132],.024,644,ink,8)
  for(const s of [-1,1]){
    f.rod([x,y+s*.074,z+.1],[x,y+s*.062,z+.204],.008,646,tin,7)
    f.rod([x,y+s*.062,z+.204],[x,y+s*.036,z+.229],.008,646,tin,7)
  }
  f.rod([x,y-.041,z+.227],[x,y+.041,z+.227],.014,644,ink,8)
}

function cooker(f,x){
  f.block(x,.346,.023,.639,.648,.809,644,cream)
  f.block(x,.679,.097,.593,.018,.492,644,ink)
  f.front(x,.692,.155,.527,.324,650,[.047,.057,.044])
  f.front(x,.695,.31,.456,.007,646,tin)
  f.block(x,.723,.542,.548,.036,.026,646,tin,.007)
  for(const s of [-1,1]){
    f.block(x+s*.255,.702,.541,.041,.046,.026,646,steel)
    f.block(x+s*.307,.363,.828,.011,.634,.022,646,tin)
    for(const t of [-1,1]){
      const u=x+s*.141,v=.364+t*.143,r=s===t?.106:.088
      f.lathe(u,v,[[r+.013,r+.013,.832],[r+.006,r+.006,.841],[r,r,.842]],646,tin,12)
      f.lathe(u,v,[[r,r,.841],[r,r,.849],[0,0,.851]],644,ink,12)
    }
  }
  f.block(x,.678,.632,.612,.018,.162,646,steel)
  for(let i=-2;i<=2;i++){
    const u=x+i*.113
    f.rod([u,.682,.709],[u,.717,.709],.027,644,ink,9)
    f.block(u,.718,.697,.023,.017,.041,644,seal)
    f.front(u,.728,.729,.008,.006,644,ivory)
    f.label(i===0?'OVEN':i<0?'LEFT':'RIGHT',u,.692,.764,.009,ink,.083)
  }
  f.front(x-.274,.69,.686,.015,.022,644,[.38,.032,.011])
}

function bowl(f,x,y,z,colour=glaze){
  f.lathe(x,y,[[.064,.064,z],[.07,.07,z+.008],[.106,.106,z+.031],
    [.134,.134,z+.074],[.144,.144,z+.117],[.146,.146,z+.123],
    [.142,.142,z+.127],[.136,.136,z+.122],[.121,.121,z+.069],
    [.088,.088,z+.031,.867],[.053,.053,z+.016,.694],[0,0,z+.015,.613]],656,colour,12)
}
function plates(f,x,y,z,n){
  for(let i=0;i<n;i++){
    const Z=z+i*.014
    f.lathe(x,y,[[.073,.073,Z],[.078,.078,Z+.008],[.108,.108,Z+.022],
      [.117,.117,Z+.026],[.115,.115,Z+.03],[.081,.081,Z+.018,.912],[0,0,Z+.013,.87]],
      656,tone(glaze,1-.115*(i%2)),12)
  }
}
function can(f,x,y,z,label,pigment){
  const h=.143
  f.lathe(x,y,[[.055,.055,z],[.061,.061,z+.009],[.061,.061,z+h],
    [.058,.058,z+h+.008]],656,glaze,12)
  f.lathe(x,y,[[.062,.062,z+h],[.064,.064,z+h+.012],[.057,.057,z+h+.019],[0,0,z+h+.019]],644,pigment,12)
  f.block(x,y+.059,z+.043,.083,.01,.046,657,pigment,0,true)
  f.label(label,x,y+.066,z+.066,.011,ivory,.072,{font:'serif',tracking:.12})
}
function jars(f,x,y,z){
  for(let i=-1;i<=1;i++)can(f,x+i*.163,y,z,['FLOUR','SUGAR','SALT'][i+1],[.119,.181,.164])
}
function tallCupboards(f,start,end,paint,short){
  const n=Math.max(1,Math.round((end-start)/.604)),w=(end-start)/n
  const top=short?1.91:2.259,z=1.381
  const x=(start+end)*.5
  f.block(x,.161,z,end-start,.322,top-z,644,tone(paint,.451),0,true)
  for(let i=0;i<n;i++){
    const u=start+(i+.5)*w
    f.block(u,.334,z+.009,w-.01,.033,top-z-.017,644,tone(paint,.939+i%3*.028),0,true)
    const U=u+(i%2?-1:1)*(w*.5-.057)
    f.rod([U,.35,z+.084],[U,.377,z+.084],.012,646,brass,8)
    f.rod([U,.366,z+.084],[U,.384,z+.084],.019,646,brass,9)
  }
  f.block(x,.171,top,end-start+.022,.341,.036,645,ash)
  f.block(x,.262,z-.034,end-start-.14,.09,.04,644,cream)
  f.rod([start+.118,.278,z-.037],[end-.118,.278,z-.037],.014,21,[1.284,1.128,.896],8)
}

function counterRow(api,b,c,p,r){
  const f=schoolFitting(api,b.origin)
  const right=Math.min(3.83,b.w*.5-.481),left=-right
  const dye=cabinet[c.style]
  const at=-1.323,stove=1.209
  f.shadow(0,.393,.001,right*2+.48,1.171,.481,.297)
  run(f,left,stove-.322,.669,dye,Math.ceil((stove-.322-left)/.735))
  run(f,stove+.322,right,.669,dye,Math.ceil((right-stove-.322)/.735))
  for(const [a,b] of [[left,at-.291],[at+.291,stove-.322],[stove+.322,right]]){
    f.block((a+b)/2,.349,.796,b-a,.698,.037,644,counter,.004)
  }
  f.block(0,.061,.832,2*right,.103,.057,644,counter)
  f.rod([left,.108,.889],[right,.108,.889],.005,646,steel,7)
  sink(f,at,b)
  cooker(f,stove)
  if(p.density>.268)kettle(f,stove+.141,.507,.851,c.style%2?[.187,.23,.139]:glaze)
  if(p.clutter>.075)jars(f,.331,.223,.833)
  if(p.clutter>.417)plates(f,at+.463,.435,.842,2+Math.floor(4*r()))
  if(p.clutter>.247)beaker(f,right-.219,.415,.833,656,glaze,false)
  const center=b.board.width*.5+.123
  tallCupboards(f,left,-center,dye,b.w*.5-right<.843)
  tallCupboards(f,center,right,dye,false)
  if(b.w>9.9){
    for(const s of [-1,1]){
      const x=s*(right+.459)
      f.block(x,.288,.061,.866,.553,2.139,644,tone(dye,.746),0,true)
      f.block(x,.287,.002,.773,.503,.072,644,tone(dye,.436),0,true)
      for(const d of [-1,1]){
        f.block(x+d*.212,.581,.112,.419,.038,2.037,644,dye,0,true)
        f.rod([x+d*.041,.617,.93],[x+d*.041,.617,1.193],.011,646,tin,7)
        for(const z of [.94,1.18])f.rod([x+d*.041,.596,z],[x+d*.041,.621,z],.009,646,tin,7)
      }
    }
  }
}

function roller(api,unit,c,p){
  const f=schoolFitting(api,unit),r=random(unit.seed)
  const pigment=tone(cabinet[c.style],1.037)
  f.shadow(0,0,.001,1.86,1.02,.37,.242)
  for(const s of [-1,1])for(const a of [-1,1]){
    const x=s*.651,y=a*.278
    f.rod([x-.021,y,.045],[x+.021,y,.045],.045,644,seal,8)
    f.block(x,y,.046,.028,.03,.082,646,tin)
    f.shadow(x,y,.0019,.136,.14,.552,.098)
  }
  f.block(0,0,.114,1.441,.667,.064,644,pigment)
  f.block(-.361,0,.168,.731,.654,.71,644,tone(pigment,.472))
  for(let i=0;i<4;i++)door(f,-.359,.349,.181+.169*i,.704,.169,pigment)
  f.block(.345,-.311,.168,.709,.037,.713,644,tone(pigment,.633))
  f.block(.699,.004,.168,.046,.659,.721,644,pigment)
  f.block(.353,.002,.433,.701,.611,.028,644,pigment)
  f.block(0,0,.862,1.545,.767,.04,644,counter,.006)
  for(const s of [-1,1])f.rod([.714,s*.224,.754],[.801,s*.224,.754],.012,646,tin,7)
  f.rod([.787,-.246,.754],[.787,.246,.754],.013,646,steel,8)
  const z=.902
  if(p.clutter>.084&&unit.drop<p.clutter+.183){
    const y=.019+.098*(r()-.5)*p.disorder
    if(unit.hand<0){
      const pan=placed(f,-.307,y,unit.tilt)
      pan.block(0,0,z,.462,.346,.024,645,c.paint.desk,.01)
      bowl(pan,0,0,z+.024,[.748,.687,.47])
      f.rod([-.255,y,z+.072],[-.103,y+.044,z+.271],.011,645,ash,6)
      f.rod([-.255,y,z+.072],[-.274,y-.036,z+.043],.028,645,ash,7)
    }else{
      plates(f,-.333,y,z,2+Math.floor(r()*5))
      beaker(f,-.116,y+.15,z,656,tone(pigment,.96),false)
    }
    if(r()<.48)jars(f,.322,-.106,z)
    else exerciseBooks(f,.346,.113,z,r,p,1)
  }
  if(r()<p.clutter*.871){
    plates(f,.175,.057,.178,4)
    bowl(f,.391,-.041,.461)
  }
}

export function cookingRoom(api,b,c,p){
  const r=random(b.seed^0x34716ea)
  counterRow(api,b,c,p,r)
  for(const item of b.furniture)if(item.kind==='island')roller(api,item,c,p)
}

