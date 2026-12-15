import {provisions} from './house-paper.js'
import {supper} from './dining.js'
import {climateControl} from './window-dress.js'
import {stackVHS} from './media-deck.js'
import {pottedPlant,plantStand} from './plants.js'
import {domesticSeed,fitting} from './domestic.js'

const ivory=[.821,.782,.637],metal=[.541,.528,.486],black=[.019,.018,.016]
const gold=[.459,.273,.098],old=[.133,.063,.021],linen=[.59,.563,.469]
const navy=[.052,.101,.143],wine=[.239,.046,.026],teal=[.082,.159,.112]
const tint=(c,a)=>c.map(x=>a*x)
const trim=[[0,0],[.008,.016,.773],[.017,.018,1.21],[.024,.012,.762],[.039,.014],[.045,.003,.68]]

export const loungeShader=`
  }else if(kind==265){
    // Washed cotton, glazed threads and the narrow fold just inside a hem.
    vec3 fabric=tex(carpet,plane*1.78);
    vec3 fiber=tex(patina,plane*vec2(4.127,.762));
    float seam=edge(.5-box);
    float warp=.005*cos(41.*uv.y);
    vec2 p=fract((uv+vec2(warp,0.))*vec2(6.,15.))-.5;
    float core=length(p*vec2(1.4,.761));
    float print=line(core-.217,.031)+.35*line(core-.311,.023);
    float band=line(seam-.034,.013)+line(seam-.057,.006);
    c=vec3(.417+.716*fabric.r+.346*fiber.b+.109*print-.094*band-.238*muck);
    c+=vec3(.155,.111,.038)*print*upkeep.w;
    c+=.16*pow(1.-facing,3.);
  }else if(kind==266){
    // Heavy glazing after dark. The nearest houses sit a short way behind
    // the slats. Smears stay on the pane instead of following the view.
    vec3 wet=tex(patina,plane*vec2(3.21,.414));
    vec3 ray=reflect(-v,n);
    vec2 yard=vec2(plane.x*.342,plane.y*.396)+vec2(-v.y,-v.z)*2.1/max(.21,facing);
    vec2 sash=abs(fract(yard)-.5);
    float glow=smoothstep(.71,.95,hash(floor(yard)));
    float lamp=glow*(1.-smoothstep(.068,.203,sash.x))*(1.-smoothstep(.114,.23,sash.y));
    float sky=smoothstep(1.1,2.1,P.z-v.z*7.);
    c=mix(vec3(.015,.031,.042),vec3(.041,.079,.119),sky);
    c+=vec3(.173,.113,.048)*lamp;
    c*=.81+.418*wet.g-.243*muck;
    highlight(reflect(-v,normalize(n+.053*(wet.gbr-.5))),.047,.217);
    spec+=vec3(.036,.024,.016)*smoothstep(.2,.7,ray.z);
    irradiance=vec3(1.);
`

// A splayed bay to the side of the sofa and an opening in the dining wall.
// Both recesses have walls outside the original line of the long partition.
export function domesticBays({home,profile,wall,floorRuns,soffits,c,w,side,start,end,H,rental}){
  const complexity=profile.complexity??.5
  const encore=(profile.weirdness??.44)+home.note*.7>.634
  const bays=[
    {side,y:start+3.18,width:3.05+.642*home.glass,depth:.51+.764*complexity+.28*home.sill,
      head:2.344,sill:.647,...rental?.window},
    rental?.annex||{side:-side,y:end-3.432,width:encore?2.638+.99*complexity:1.596+.53*home.china,
      depth:encore?2.871+.428*home.glass:.642+.238*home.glass,
      head:encore?2.222:2.101,sill:0,encore}
  ]
  const resized=rental&&(rental.left!==w||rental.right!==w)
  for(const [i,bay] of bays.entries()){
    const {side:s,y,width,depth,head,sill}=bay
    const a=y-width*.5,b=y+width*.5,x=c+s*(i&&rental?rental.left:w),X=x+s*depth
    const from=resized&&i?rental.split+.16:start+.16,to=resized&&!i?rental.split:end
    if(resized){
      const u=c+s*(i?w:rental.right)
      wall(u,i?start+.16:rental.split+.16,u+s*.16,i?rental.split:end)
    }
    if(!width){
      wall(x,from,x+s*.16,to)
      continue
    }
    wall(x,from,x+s*.16,a)
    wall(x,b,x+s*.16,to)
    wall(x,a-.16,X,a)
    wall(x,b,X,b+.16)
    wall(X,a-.16,X+s*.16,b+.16)
    wall(x,a,x+s*.16,b,head,H)
    if(sill)wall(x,a,x+s*.16,b,0,sill)
    const A=Math.min(x,X),B=Math.max(x,X)
    floorRuns.push([A,B,a,b,.149])
    soffits.push([A,B,a,b])
  }
  return bays
}

export function personalEffects(api,room,wood){
  const {seat,split,side:s,home}=room.custom,p=room.profile
  if(p.density>.268){
    // The tenant takes the same plant and stand through both versions
    // of the house. No growth draws from the cassette placement stream.
    const x=seat+(room.custom.rental?.lampSide??s)*1.537,y=split-.667
    const base=plantStand(api,x,y,0,{kind:home.glass>.303?'iron':'beech'})
    pottedPlant(api,x,y,base,{kind:home.casework>.69?'calathea':'spider',
      seed:p.family,detail:2,shadow:false,glaze:home.sill>.535,light:1.04,occlusion:.39})
  }
  climateControl(api,room)
  if(p.clutter>.214){
    // Several recordings have no case. One slip label carries the date
    // of the shopping list on the refrigerator.
    const desk=fitting(api,seat+s*.698,split-.692)
    stackVHS(desk,0,0,.688,room,p.family^0x21e71a9,true)
  }
}


function larder(o,room,wood,bay){
  const p=room.profile,r=domesticSeed(p.family^0x75bfa3)
  const {width:w,depth:b}=bay
  const colors=[linen,navy,wine,teal,[.35,.221,.062]]
  const names=['FLOUR','TEA','RICE','NO. 2','SALT','OATS','MILK','COFFEE']
  for(let i=0;i<5;i++){
    const z=.167+i*.394
    o.box(0,-b*.528,z,w-.027,b*.678,.039,wood,263)
    o.panel(0,-b*.186,z+.009,w-.036,.018,linen,260)
    const slots=Math.floor((w-.08)/.174)
    for(let j=0;j<slots;j++){
      if(r()>.274+.706*p.clutter)continue
      const x=(j-(slots-1)*.5)*.174,d=-b*.541+(r()-.5)*.142*p.disorder,h=.163+r()*.133
      const col=colors[Math.floor(r()*colors.length)]
      if(r()>.47){
        const mark=names[Math.floor(r()*names.length)]
        if(mark==='TEA'||mark==='OATS'||mark==='NO. 2'||mark==='MILK'){
          const mint=mark==='TEA'||mark==='NO. 2'
          const H=Math.min(.226,h)
          provisions(o,x,d,z+.039,H*.679,.163,H,mint?'mint':'oats',false)
        }else{
          o.box(x,d,z+.039,.144,.193,h,col,20)
          o.panel(x,d+.098,z+.072,.136,h-.071,ivory,20)
          o.text(mark,x,d+.099,z+.112,.019,black,.122)
        }
      }else{
        o.turn(x,d,z+.039,[[.058,0],[.067,.008],[.067,h-.019],[.059,h],[0,h]],col,148,14)
        o.turn(x,d,z+.039,[[.064,h-.004],[.064,h+.013],[0,h+.016]],metal,43,14)
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.166)
    o.box(x,.007,.011,.327,.055,2.061,ivory,260)
    o.panel(x,.037,.14,.245,1.816,old,260)
    for(let i=0;i<36;i++)o.box(x,.054,.178+.049*i,.248,.041,.039,linen,260)
    o.bar([x-s*.124,.047,.965],[x-s*.124,.091,.965],.016,gold,31,9)
  }
}

export function hiddenRoom(api,room,wood,cloth){
  const {c,w,bays}=room.custom
  const bay=bays[1],{side:s,width,depth,head,y,encore}=bay
  if(!width||bay.sill)return
  const x=c+s*(room.custom.rental?.left??w),o=fitting(api,x,y,-s,0)
  o.frame(0,.017,-.089,width+.151,head+.171,trim,wood,263)
  o.box(0,.034,head+.038,width+.206,.104,.016,tint(wood,1.2),263)
  for(const f of [-1,1])o.box(f*(width/2-.011),-.091,0,.049,.255,head,wood,263)
  o.box(0,-.027,.001,width,.192,.023,wood,263)
  if(encore||bay.use==='dining'||bay.use==='tapes'){
    if(!room.custom.rental)supper(api,fitting(api,x+s*depth*.467,y,-s,0),room,wood,cloth,true)
    // The operator passed this same place setting a moment ago. Here
    // the empty chair with no plate is still pulled out from the table.
    for(const f of [-1,1]){
      o.box(f*(width*.5-.036),-depth*.5,.087,.064,depth,.112,wood,263)
      o.box(f*(width*.5-.017),-depth*.5,2.581,.063,depth,.13,wood,263)
    }
  }else if(!bay.use||bay.use==='pantry')larder(o,room,wood,bay)
}
