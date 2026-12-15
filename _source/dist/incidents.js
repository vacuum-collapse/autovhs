import {locationFoley} from './location-audio.js'
import {grilleContacts,grilleImpact} from './ramp.js'

// Direction is supplied by the walker. Pitch is positive toward the ceiling.
// Keep the camera reactions beside the sound cues so they can be tuned together.
const cue = (yaw,pitch,hold,surge) => ({yaw,pitch,hold,surge})
export const reactions = {
  transferBell:   cue(1.21,.17,.89,.23),
  turnstile:      cue(1.46,-.08,.96,.53),
  baggageLine:    cue(.65,-.23,.65,.15),
  phoneRing:      cue(1.38,-.095,.96,.08),
  liftArrival:    cue(.94,.045,.84,.16),
  typewriter:     cue(1.64,-.18,.88,0),
  wallSkitter:    cue(1.09,-.42,.51,.73),
  copierJam:      cue(.77,-.085,.64,.19),
  cabinetSlam:    cue(2.24,-.09,.93,.58),
  ventShiver:     cue(.96,.41,.69,.14),
  tapeRewind:     cue(.28,-.35,.93,.02),
  droppedKeys:    cue(2.05,-.38,.79,.22),
  rollingCoin:    cue(.72,-.49,.89,.06),
  deskFan:        cue(.58,-.12,.33,0),
  intercom:       cue(1.21,.31,1,.07),
  lostChoir:      cue(1.82,.12,.98,.15),
  shoeSprint:     cue(2.57,.013,.78,1),
  chainDrag:      cue(2.17,-.29,.89,.72),
  ceilingRain:    cue(.38,.47,.71,.03),
  looseTile:      cue(1.14,.43,.72,.54),
  clockFault:     cue(1.38,.26,.88,0),
  unansweredCall: cue(2.39,-.06,1,.44),
  fluorescentPop: cue(.37,.45,.42,.32),
  closingDoor:    cue(2.51,.026,.97,.8),
  chairRoll:      cue(1.5,-.31,.87,.33)
}
export const audioScenes = Object.keys(reactions)

export function playScene(kind,t,sign,{ring,rush,knock,relay,shoe,voice,far,dry,choir,uni}){
  const p=.68*sign
  // Small changes in tuning and contact pressure keep successive takes distinct.
  const detune=uni(.972,1.027)
  function tone(sec,f,end,vol,decay,pos=p,bus=far,attack=.006){
    ring(t+sec,f*detune,end*detune,vol,decay,pos,bus,attack)
  }
  function air(sec,f,end,q,vol,attack,decay,pos=p,bus=far){
    rush(t+sec,f,end,q,vol,attack,decay,pos,bus)
  }
  function tick(sec,f,weight,pos=p){
    air(sec,2350,710,1.15,.18*weight,.002,.081,pos)
    tone(sec,f,f*.8,.041*weight,.109,pos)
    air(sec+.012,492,244,.91,.23*weight,.006,.118,pos)
  }
  switch(kind){
    // The two bells of an old desk phone, then a handset being lifted.
    case 'phoneRing':
      for(const start of [0,2.52]){
        for(let i=0;i<11;i++){
          const a=start+i*.068,f=i%2?879:711
          tone(a,f,f-2,.036,.47)
          tone(a,2.64*f,2.63*f,.011,.31)
          air(a,1750,1130,1.34,.046,.002,.081)
        }
      }
      relay(t+3.26,.59,p);tick(3.43,420,.82)
      break
    // Arrival chime and motorized doors sliding open on the wrong side.
    case 'liftArrival':
      tone(0,777,776,.054,2.14);tone(.46,582,581,.062,2.52)
      tone(.462,1167,1166,.011,1.43)
      relay(t+1.24,.45,-p)
      air(1.33,220,560,.87,.18,.72,1.68,-p)
      tone(1.34,76,108,.057,1.1,-p,far,.56)
      knock(t+2.35,.42,-p)
      break
    // A row of irregular keys, a margin bell, and a carriage return.
    case 'typewriter':
      for(const a of [0,.14,.24,.45,.62,1.22,1.36,1.49,1.77,1.91]){
        tick(a,uni(730,970),uni(.61,.95))
        tone(a+.032,237,203,.031,.13)
      }
      tone(1.94,1257,1258,.026,1.52)
      air(2.62,470,1806,1.4,.15,.23,.55)
      knock(t+2.94,.39,p)
      break
    // Fine scratches run along the baseboard and stop beside the microphone.
    case 'wallSkitter':
      for(let i=0;i<18;i++){
        const a=i*.061+uni(0,.026)+(i>=11?.71:0),x=p*(1-i/20)
        air(a,2670,1100,1.18,.053,.011,.094,x,i<11?far:dry)
        tone(a+.009,350,196,.016,.075,x)
      }
      air(2.73,1100,2420,1.6,.049,.044,.23,.09*sign,dry)
      break
    // Copier warms up, catches a sheet, then strains in place.
    case 'copierJam':
      relay(t,.47,p)
      for(const a of [.18,1.61]){
        tone(a,91,173,.048,1.28,p,far,.42)
        tone(a,342,675,.016,.88,p,far,.46)
        air(a+.11,527,1694,1.5,.143,.44,.74)
        tick(a+.76,450,.85)
      }
      for(let i=0;i<6;i++)tick(2.48+.134*i,338,.73)
      air(3.22,1156,316,1,.26,.12,.48)
      break
    // Runners, file tabs, then a heavy drawer latching shut.
    case 'cabinetSlam':
      air(0,311,657,1.5,.24,.64,1.02)
      for(let i=0;i<7;i++)tick(.42+i*.067,uni(460,540),.27)
      tone(.85,702,524,.028,.76)
      air(2.24,880,251,.9,.28,.31,.52)
      knock(t+2.65,.81,p);tone(2.658,216,202,.109,1.13)
      tick(2.712,344,.93)
      break
    // A pressure wave crosses the ducts and rattles two adjacent grilles.
    case 'ventShiver':
      for(const [a,pos] of [[0,p],[1.41,-p]]){
        air(a,93,191,.82,.41,.59,2.2,pos)
        air(a,509,272,2,.106,.61,1.87,pos)
        for(let i=0;i<9;i++)tick(a+.37+.081*i,642,uni(.13,.41),pos)
      }
      break
    // The sound of the camera transport winding back while the image runs on.
    case 'tapeRewind':
      relay(t,.37,.025)
      tone(.145,235,1370,.017,1.16,.025,dry,.94)
      air(.16,553,3200,2.2,.06,.89,1.37,.07,dry)
      tone(1.25,1431,129,.014,.85,.025,dry,.085)
      relay(t+1.77,.57,-.03)
      air(2.4,2600,317,.58,.046,.116,.57,-.05,dry)
      break
    // A bunch of keys lands on carpet. A second key lands much later.
    case 'droppedKeys':
      shoe(t,.56,p,0,far)
      for(const a of [.032,.052,.08,.19,.28,.44,2.14,2.21]){
        const f=uni(1250,2180)
        tone(a,f,f*.996,.023,.47)
        tone(a,1.43*f,1.42*f,.008,.28)
        tick(a,926,.31)
      }
      break
    // A coin crosses the hall with an accelerating wobble and finally lies flat.
    case 'rollingCoin': {
      let a=0
      for(let i=0;i<20;i++){
        const x=p*(1-i*.083),v=1-i/31
        tone(a,1106,1044,.035*v,.166,x)
        air(a,2050,990,2,.077*v,.003,.075,x)
        a+=.264*Math.pow(.883,i)
      }
      tick(a+.04,984,.49,-p*.64)
      break
    }
    // A fan loses power and its unbalanced blades slow one by one.
    case 'deskFan': {
      let a=.08
      air(0,227,71,.52,.33,.32,3.8)
      tone(.01,142,56,.055,3.37,p,far,.25)
      for(let i=0;i<13;i++){
        air(a,445,219,2.1,.14,.028,.18)
        tick(a,372,.27)
        a+=.092*Math.pow(1.165,i)
      }
      break
    }
    // Paging chime, open microphone and an incomplete vowel.
    case 'intercom':
      relay(t,.69,p);air(.069,2500,1003,.61,.077,.08,2.4)
      tone(.22,522,521,.039,1.3);tone(.59,693,696,.036,1.26)
      voice(t+1.52,-2,.67,.037,p,false)
      air(1.67,1510,600,1,.086,.2,.77)
      voice(t+2.28,-4,.56,.03,p,true)
      relay(t+3.05,.72,p)
      break
    // Four staggered voices converge toward a semitone and disappear.
    case 'lostChoir':
      voice(t,-12,3.47,.038,p,true)
      voice(t+.54,0,2.82,.035,p*.55,true)
      voice(t+1.07,7,2.22,.024,-p*.55,true)
      voice(t+1.68,8,1.59,.022,-p,true)
      air(3.08,472,119,.84,.29,.12,.8,0,choir)
      break
    // A sprint closes in rapidly, then passes the operator without a body.
    case 'shoeSprint':
      for(let i=0;i<9;i++){
        const d=Math.abs(6-i)
        shoe(t+i*.286+uni(0,.031),.99-.116*d,p*(1-i*.19),0,d<2?dry:far)
      }
      air(1.22,265,90,.83,.25,.47,1.0,0,dry)
      break
    // A short length of chain is dragged, lifted, and dragged again.
    case 'chainDrag':
      for(const a of [0,1.84]){
        const pos=a?p*.54:p
        air(a,658,1714,1.25,.134,.37,1.13,pos)
        for(let j=0;j<9;j++){
          const f=uni(706,1587)
          tone(a+j*.083+uni(0,.05),f,f*.96,.023,.44,pos)
        }
        knock(t+a+.78,.33,pos)
      }
      break
    // Drips gather above one panel. The last drop sounds inches away.
    case 'ceilingRain':
      for(const [i,a] of [0,.47,1.25,1.63,1.78,1.885,2.04,3.49].entries()){
        const x=i===7?.07:p+uni(-.1,.1),f=uni(570,865)
        tone(a,f,f*1.83,.038,.156,x,i===7?dry:far)
        air(a,2883,945,1.9,.088,.004,.106,x)
      }
      break
    // The suspension grid bows, followed by powder pattering onto the carpet.
    case 'looseTile':
      tone(0,358,488,.041,.88,p,far,.35)
      tone(.13,737,989,.016,.78,p,far,.23)
      knock(t+1.43,.68,p);tick(1.61,565,.68)
      for(let j=0;j<18;j++)air(1.67+j*.068+uni(0,.055),2438,638,1.02,uni(.014,.062),.004,.15,p*uni(.1,1))
      break
    // Three boarding tones hang in an empty concourse. The fourth dies halfway.
    case 'transferBell':
      for(const [i,f] of [392,493.88,587.33,369.99].entries()){
        tone(i*.63,f,f*.985,.041,i===3?.24:2.32,p,choir,.08)
        tone(i*.63,2*f,1.976*f,.009,.74,p,far,.067)
      }
      air(2.07,1329,2436,.82,.055,.11,.99,-p)
      relay(t+2.88,.8,-p)
      break
    // A ratchet on the other side of a partition admits one person at a time.
    case 'turnstile':
      for(const a of [0,1.74,2.62]){
        for(let i=0;i<6;i++)tick(a+i*.052,699-i*51,.58)
        knock(t+a+.36,.87,p)
        shoe(t+a+.65,.56,p*.64,0,far)
      }
      break
    // A motor slowly spools up. The rollers start thumping in pairs.
    case 'baggageLine':
      air(0,84,219,3,.41,1.14,3.81)
      tone(0,54,112,.069,3.5,p,far,1)
      for(let i=0;i<6;i++){
        const a=.87+i*.48
        knock(t+a,.44,p*(1-i*.27))
        tick(a+.108,349,.32,p*(1-i*.27))
      }
      relay(t+3.74,.61,-p)
      break
    // A regular tick stops keeping time with its answering tock.
    case 'clockFault':
      for(const a of [0,1,2,3,4]){
        tick(a,939,.43,p)
        tick(a+.52-.096*a,644,.43,-p)
      }
      break
    // A line connects. Several touch tones dial themselves in the return channel.
    case 'unansweredCall':
      relay(t,.5,p)
      for(const f of [350,440])tone(.13,f,f,.023,1.81)
      for(const [i,[f,g]] of [[697,1336],[852,1477],[941,1336],[770,1209]].entries()){
        for(const h of [f,g])tone(1.28+i*.277,h,h,.019,.37,-p,far,.022)
      }
      air(2.74,2474,650,.79,.081,.17,.63,-p)
      relay(t+3.16,.4,-p)
      break
    // A ballast struggles, snaps, and leaves a faint falling overtone.
    case 'fluorescentPop':
      for(const a of [0,.19,.58]){
        tone(a,121,118,.05,.377)
        air(a,2036,1449,6,.107,.026,.211)
      }
      relay(t+1.33,.68,p)
      air(1.348,3671,423,.64,.13,.004,.184,p,dry)
      tone(1.36,1633,1204,.012,2.46,0,choir)
      break
    // A hinge squeals, a latch catches, then the handle is tested from behind.
    case 'closingDoor':
      tone(0,304,472,.046,1.28,p,far,.44)
      tone(.22,670,895,.019,1.22,p,far,.27)
      air(.62,233,88,.78,.28,.49,1.22)
      knock(t+1.33,.91,p);relay(t+1.392,.38,p)
      for(const a of [3.19,3.36,3.67])tick(a,450,.82)
      break
    // One bad caster squeaks each revolution as a chair rolls across the room.
    case 'chairRoll':
      air(0,166,81,.86,.27,.54,3.28)
      for(const [i,a] of [0,.401,.846,1.35,1.95,2.72].entries()){
        const x=p*(1-.38*i)
        tone(a,608,487,.026,.39,x,far,.034)
        air(a+.03,260,131,1.34,.22,.022,.34,x)
      }
      knock(t+3.05,.39,-p)
      break
  }
}

// Short production sounds follow the operator's physical contacts. Only the
// pursuer and the grit landing below the slab are distant in the mix.
export function jumpFoley(kind,t,sign,{ring,rush,knock,shoe,dry,far,uni}){
  const side=sign*.23
  function brush(offset,from,to,amount,length,p=side,bus=dry){
    rush(t+offset,from,to,.93,amount,.018,length,p,bus)
  }
  function grit(offset,amount,count){
    for(let i=0;i<count;i++){
      const a=offset+i*uni(.044,.094),p=uni(-.42,.42),f=uni(781,2160)
      const level=amount*uni(.53,.97)/(1+i*.36)
      rush(t+a,2511,662,1.3,level*.18,.002,.117,p,far)
      ring(t+a,f,f*.91,level*.033,.109,p,far)
    }
  }
  switch(kind){
    case 'approach':
      brush(.01,647,167,.18,.41)
      brush(.057,1955,752,.094,.5,-side)
      rush(t+.129,962,1947,1.85,.072,.149,.71,.041)
      break
    case 'scuff':
      brush(0,974,429,.153,.42)
      brush(.09,3454,1162,.042,.32)
      grit(.81,.8,5)
      break
    case 'scramble':
      // Different stride and direction from the operator's own shoes.
      for(const [j,a] of [0,.329,.64,.925,1.183].entries()){
        shoe(t+a,.54+j*.141,sign*(.7-j*.081),0,far)
      }
      knock(t+1.48,.65,sign*.46)
      break
    case 'push':
      rush(t,142,58,.92,1.16,.009,.38,-side)
      ring(t,99,51,.127,.21,-side)
      brush(.009,1244,483,.177,.29,-side)
      brush(.051,3182,1038,.083,.32,side)
      rush(t+.058,312,627,2.1,.236,.065,.63,.1)
      rush(t+.138,171,91,.58,.38,.213,.87,-.08)
      break
    case 'grab':
      rush(t,849,257,.69,.54,.002,.147,side)
      ring(t,177,73,.124,.234,side)
      rush(t+.027,234,79,.71,.87,.01,.46,.03)
      brush(.087,880,375,.214,.48,-side)
      ring(t+.082,467,332,.018,.37,-.065,dry,.031)
      rush(t+.171,2703,551,1.36,.129,.116,.84,side)
      break
    case 'slip':
      brush(0,2186,617,.212,.29)
      brush(.038,695,205,.27,.54)
      grit(.76,.67,6)
      break
    case 'fall':
      rush(t,124,212,.73,.68,.452,.56,.06)
      rush(t+.047,957,184,.75,.19,.33,.51,-side)
      rush(t+.228,416,107,.67,.34,.17,.46,side)
      break
    case 'impact':
      // Thick body hit, then a short crack from the camera housing.
      rush(t,119,51,.87,1.55,.006,.56,.01)
      ring(t,92,42,.265,.5,-.05,dry,.006)
      rush(t+.015,737,182,.76,.591,.003,.34,side)
      rush(t+.034,3544,935,1.76,.18,.0015,.131,-side)
      ring(t+.048,398,326,.058,.17,-side)
      knock(t+.071,.84,-side)
      ring(t+.166,2644,2557,.008,5.44,.06,dry,.231)
      break
    case 'bounce':
      rush(t,511,148,.89,.395,.005,.251,-side)
      ring(t,168,96,.058,.285,-side)
      brush(.041,1866,394,.095,.483)
      ring(t+.092,449,337,.02,.158,side)
      brush(.094,2354,846,.062,.141,side)
      break
    case 'stir':
      brush(.02,2341,744,.051,.63,.1)
      rush(t+.14,365,716,1.1,.154,.21,.56,-.1)
      brush(.58,1342,428,.088,.41,-.18)
      break
    case 'rise':
      brush(.06,657,183,.229,.59)
      brush(.32,1354,651,.109,.71,-side)
      rush(t+.58,91,49,.97,.761,.027,.41,-.03)
      rush(t+.65,1771,641,.83,.097,.117,.88,.08)
      break
  }
}

// A contact or an object can motivate an actual change in route. Cues here
// are triggered by navigation only, never by the random encounter deck.
export function routeFoley(kind,t,dest,{ring,rush,uni,held},cycle=0){
  function ping(delay,f,end,vol,decay,pos=0,attack=.004){
    ring(t+delay,f,end,vol,decay,pos,dest,attack)
  }
  function hiss(delay,f,end,vol,decay,pos=0,attack=.006,q=1.1){
    rush(t+delay,f,end,q,vol,attack,decay,pos,dest)
  }
  function metal(delay,v,p){
    const shift=uni(.975,1.022)
    ping(delay,193*shift,183*shift,.072*v,.61,p)
    ping(delay,477*shift,458*shift,.038*v,.373,p)
    ping(delay,1072*shift,1065*shift,.014*v,.39,p)
    hiss(delay,1326,540,.246*v,.179,p,.002)
    hiss(delay+.014,240,97,.489*v,.397,p)
  }
  if(locationFoley(kind,ping,hiss,metal,cycle))return
  switch(kind){
    case 'wetSteps':
      for(let i=0;i<5;i++){
        const a=.627+.661*i
        hiss(a,293,124,.41,.243)
        hiss(a+.092,2963,1184,.148,.204)
        ping(a+.127,717,1629,.019,.174)
      }
      break
    case 'palmGlass':
      ping(.068,71,77,.093,1.27,0,.173)
      for(const a of [1.209,3.17]){
        hiss(a,240,86,.584,.47)
        ping(a,171,91,.208,.26)
        ping(a+.021,612,549,.052,.728)
        hiss(a+.55,3167,977,.15,.961,0,.42,3.4)
      }
      ping(3.92,776,311,.039,1.297,0,.284)
      break
    case 'irrigation':
      metal(.12,.27,0)
      for(let i=0;i<4;i++){
        const a=.43+i*.58,p=(i-1.5)*.24
        ping(a,461,296,.039,.146,p)
        hiss(a,1986+i*278,1380,.173,2.24,p,.23,.7)
        hiss(a+1.23,2430,3180,.128,2.1,p,.34,.64)
        hiss(a+2.56,807,481,.135,.667,p,.034)
      }
      break
    case 'moonFlower':
      for(let i=0;i<3;i++){
        const a=.69+i*.83
        hiss(a,261,923,.169,.453,0,.056)
        ping(a+.06,509-i*36,1013-i*89,.027,.369)
        hiss(a+.38,2620,1825,.078,1.98,0,.39,.69)
      }
      // A third, much lower note remains after the surface settles.
      ping(3.21,196,196,.036,2.66,0,.38)
      ping(3.51,293,293,.017,2.48,0,.55)
      break
    case 'ventilator':
      metal(.18,.67,0)
      for(let i=0;i<11;i++)metal(.36+.077*i,.176,0)
      ping(.84,31,93,.105,4.14,0,.723)
      for(let i=0;i<8;i++){
        const a=.89+.56*i,u=Math.min(1,i*.34)
        hiss(a,254+97*u,321+161*u,.258+.119*u,1.87,0,.276,.84)
        ping(a,52+19*u,58+15*u,.056,1.51,0,.34)
      }
      break
    case 'houseBall':
      metal(.11,.33,0)
      ping(.17,68,124,.086,.79,0,.24)
      hiss(.74,237,387,.56,1.31,0,.14)
      for(const [a,v] of [[1.99,1],[2.25,.25],[2.51,.1]]){
        ping(a,545,371,.13*v,.13)
        ping(a,147,111,.29*v,.19)
        hiss(a,2930,643,.67*v,.073,0,.002)
      }
      break
    case 'pinsetter':
      for(const a of [.06,.61,1.34,2.14,2.72,3.38,4.23,4.93,5.51])metal(a,a===4.23?1:.62,0)
      for(const a of [.12,2.16,3.62]){
        ping(a,73,109,.129,1.71,0,.22)
        hiss(a,473,299,.516,1.48,0,.139)
      }
      for(let i=0;i<8;i++)ping(4.23+i*.016,uni(331,516),309,.058,.163)
      break
    case 'lastFrame':
      for(let i=0;i<10;i++){
        const a=.34+i/3.44
        hiss(a,2238,377,.093,.094)
        ping(a,771,684,.024,.081)
      }
      ping(3.21,989,989,.048,.734)
      ping(3.29,1319,1317,.031,.93)
      break
    case 'scoreFault':
      for(const a of [1.14,2.14,3.53,3.91,4.19])metal(a,.168,0)
      for(const f of [119,238,357])ping(3.53,f,f*.982,9/f,.362,0,.025)
      break
    case 'printout':
      hiss(.026,253,126,.163,2.38,-.16,.313,.68)
      hiss(.187,2489,913,.142,1.37,.04,.143,1.19)
      hiss(1.81,446,187,.184,2.51,.037,.302,.77)
      for(const a of [2.019,2.261,2.39,2.73,2.883,3.019]){
        hiss(a,3391,862,a===2.883?.279:.126,.172,.12,.02,1.29)
      }
      hiss(2.89,817,395,.139,.31,.12,.009)
      hiss(3.08,2952,1849,.163,1.32,-.11,.116,1.12)
      break
    case 'returnRoll':
      // A quiet rumble passes between the joints. With uniform
      // deceleration the spacing of the knocks opens up near the line.
      for(let i=0;i<7;i++){
        const t=i*.617,f=1-t/4.82
        ping(t,71*f+43,62*f+39,.064*f,.818,0,.073)
        hiss(t,238*f+96,171*f+93,.183*f,.89,.06,.047,.87)
      }
      for(let j=1;j<=9;j++){
        const t=4.82*(1-Math.sqrt(1-j/9.32)),f=1-t/4.82
        ping(t,182+72*f,119,.16*f,.141,0,.011)
      }
      break
    case 'laneOiler':
      metal(.084,.27,.12)
      for(const a of [.28,1.03,1.97,2.81,3.8,4.7,5.63,6.53]){
        const low=a>6?71:96
        ping(a,a<1?47:96,low,.039,1.59,0,.219)
        ping(a,a<1?181:295,low*3.1,.014,1.33,-.1,.143)
        hiss(a,389,288,.189,1.58,.04,.163,1.43)
        hiss(a+.12,1247,851,.076,1.34,.16,.28,1.18)
      }
      ping(6.93,254,64,.041,1.27,0,.17)
      hiss(7.21,522,148,.227,.793,.02,.146)
      metal(7.97,.342,-.11)
      ping(8.43,1267,1267,.021,.096,.027)
      break
    case 'divider':
      // The brake drops out first. The hum winds down under load and
      // comes back on just one end after the jam.
      metal(.12,.52,-.3)
      ping(.22,51,60,.107,4.35,0,.39)
      for(const a of [.28,1.22,2.06,3.2,4.38]){
        const p=a>4?.49:a>3?-.43:.08
        ping(a,127,114,.037,1.38,p,.12)
        hiss(a,912,393,.196,1.42,p,.19,1.67)
        hiss(a+.38,304,189,.223,1.061,p,.112)
      }
      for(const [a,p] of [[3.04,.45],[4.24,-.48],[5.63,.45]]){
        metal(a,.81,p)
        ping(a+.04,81,69,.157,.41,p)
        hiss(a+.17,1342,461,.147,.74,p,.067)
      }
      break
    case 'emptyNet':
      for(const [a,v] of [[1.42,1],[2.47,.53]]){
        ping(a,473,455,.054*v,.67)
        ping(a+.016,1102,1004,.017*v,.46)
        hiss(a+.049,3210,870,.246*v,.31,0,.064)
        hiss(a+.17,621,301,.21*v,.21)
      }
      break
    case 'shortWhistle':
      for(const a of [0,.38]){
        ping(a,1729,1920,.022,.23,0,.061)
        ping(a,1824,1969,.014,.28,0,.074)
        hiss(a,2778,1600,.119,.28,0,.053,6)
      }
      break
    case 'soleAnswer':
    case 'heelPair':
    case 'answerKnock':
      for(const a of kind==='answerKnock'?[0,.21]:[.052,.517,1.083]){
        hiss(a,352,94,.47,.21)
        ping(a+.006,124,71,.071,.168)
        if(kind==='soleAnswer')ping(a+.104,809,1253,.033,.146,0,.02)
        if(kind==='answerKnock')ping(a,509,448,.033,.169)
      }
      break
    case 'cableBrake':
    case 'motorCut':{
      const f=kind==='cableBrake'?74:48
      for(const k of [1,2,4])ping(.024,k*f*2.7,k*f*.55,.116/k,1.616,0,.169)
      hiss(.12,589,154,.294,1.56,0,.17)
      metal(1.71,.69,-.04)
      break
    }
    case 'channelHunt':
    case 'badSplice':
      for(const a of kind==='badSplice'?[0,.132,.264,.396,.528,.66,1.92,3.58]:[.04,.71,1.56,3.68]){
        hiss(a,2811,717,.276,kind==='badSplice'?.067:.247)
        ping(a,311,159,.043,.114)
        if(kind==='channelHunt')ping(a+.13,1128,1101,.023,.24)
      }
      break
    case 'glassRing':
    case 'roomKeys':
    case 'gateTone':
      for(const a of kind==='roomKeys'?[.08,.157,.226,.88,1.003]:[.04,.613]){
        const f=kind==='roomKeys'?uni(1482,2493):kind==='glassRing'?(a<.2?1175:1201):(a<.2?554:415)
        const tail=kind==='roomKeys'?.274:1.04
        ping(a,f,f*.998,.037,tail,0,kind==='gateTone'?.041:.004)
        ping(a+.011,f*2.19,f*2.18,.011,tail*.58)
      }
      break
    case 'busyLine':
      for(const a of [0,.62,1.24,1.86]){
        for(const f of [425,481])ping(a,f,f,.022,.26)
        hiss(a,1601,1123,.032,.271)
      }
      break
    case 'counterShutter':
      for(const [a,d] of [[.13,2.26],[3.42,1.34]]){
        metal(a,.38,0)
        ping(a,89,71,.046,d,0,.147)
        hiss(a,245,453,.28,d,0,.11)
        for(let i=0;i<d*6;i++)hiss(a+i*.163,1941,732,.14,.118)
        metal(a+d,.83,0)
      }
      break
    case 'wheelSkip':
    case 'chainSet':
      for(let i=0;i<8;i++){
        const a=i*.141+i*i*.021
        if(kind==='chainSet')metal(a,.19+.016*i,.02*i)
        else{
          hiss(a,534,110,.31,.162,i*.065)
          ping(a,127,81,.047,.13)
          if(!(i%3))ping(a+.07,594,686,.018,.17)
        }
      }
      break
    case 'wetSlap':
    case 'pipeKnock':
      for(const a of [.04,.511,1.768]){
        if(kind==='pipeKnock')metal(a,.49,.06)
        else{
          hiss(a,2661,378,.37,.352,.09,.019)
          for(let k=0;k<8;k++)ping(a+.034*k,uni(314,901),1177,.013,.067)
        }
      }
      break
    case 'chairFeet':
    case 'seatSpring':
      hiss(.016,402,193,.47,.529,0,.087)
      ping(.146,kind==='seatSpring'?584:277,132,.072,.417,0,.031)
      metal(.594,.37,-.06)
      if(kind==='seatSpring')ping(.63,423,548,.03,.58)
      break
    case 'pageTurn':
    case 'paperFeed':
      for(const a of kind==='pageTurn'?[.13,.53,1.74]:[.05,.29,.54,.79,1.04]){
        hiss(a,1397,4197,.15,.28,0,.057)
        hiss(a+.14,1278,611,.17,.109)
        if(kind==='paperFeed')ping(a,293,276,.037,.177)
      }
      break
    case 'chalkSnap':
      ping(.031,1831,2118,.02,.557,0,.113)
      hiss(.055,2900,1763,.139,.53,0,.108)
      for(const a of [.67,1.19,1.37,1.46])ping(a,1121,863,.034,.063)
      break
    case 'boltDrop':
      metal(.021,.66,.03)
      hiss(.81,1367,304,.37,.19)
      metal(1.02,.37,.04)
      break
    case 'returnLatch':
      hiss(0,1734,418,.214,.103,0,.002)
      ping(.004,421,268,.068,.182)
      ping(.019,1174,963,.026,.29)
      hiss(.057,1193,310,.196,.146,0,.004)
      ping(.063,173,136,.052,.283)
      break
    case 'flapLift':
    case 'flapReturn':{
      const k=kind==='flapLift'?1:1.52
      const pitch=1+.003*(cycle&15)
      hiss(0,1467,711,.084,.257*k,0,.024,3.8)
      ping(.071*k,984*pitch,817*pitch,.0049,.314*k,0,.049)
      hiss(.181*k,824,1134,.106,.267*k,0,.047,3.1)
      ping(.259*k,554*pitch,617*pitch,.005,.216*k,0,.038)
      hiss(.374*k,679,359,.106,.162*k,0,.024,1.61)
      break
    }
    case 'felt':
      hiss(0,214,105,.446,.238,0,.011)
      hiss(.009,1362,483,.16,.17,0,.007)
      ping(.012,137,97,.067,.277)
      ping(.034,256,217,.029,.234)
      hiss(.081,1526,911,.069,.18,0,.012)
      break
    case 'flapStop':
      hiss(0,962,281,.213,.17,0,.004)
      ping(.004,164,137,.068,.37)
      ping(.011,675,647,.021,.268)
      hiss(.097,1613,507,.102,.107,0,.003)
      ping(.108,447,373,.023,.163)
      break
    case 'chainSwitch':
      hiss(0,1976,634,.159,.124,0,.002)
      ping(.008,684,511,.049,.206)
      hiss(.062,1012,492,.147,.107,0,.004)
      break
    case 'lampStart':
      hiss(0,1729,2774,.079,.364,0,.018,2.1)
      ping(.017,367,358,.014,.477)
      ping(.087,122,119,.021,1.641,0,.039)
      hiss(.184,3938,2154,.054,.186,0,.006)
      break
    case 'pageBelow':
      hiss(0,2566,1052,.103,.46,0,.061,.93)
      hiss(.169,1441,2207,.084,.32,0,.046,.83)
      hiss(.381,3262,1378,.081,.29,0,.022,1.2)
      break
    case 'brassStamp':
      hiss(0,1607,738,.157,.091,0,.002)
      ping(.002,816,624,.032,.136)
      hiss(.026,451,187,.173,.169,0,.003)
      ping(.027,249,193,.046,.221)
      hiss(.128,2811,1268,.091,.174,0,.006)
      ping(.132,1153,948,.018,.194)
      break
    case 'rackSwitch':
      hiss(0,2146,771,.18,.094,0,.002)
      ping(.002,438,414,.046,.169)
      hiss(.057,763,239,.205,.211,0,.0036)
      ping(.061,162,136,.045,.346)
      break
    case 'carrier':{
      const k=.95+.009*(cycle&15)
      hiss(0,2157*k,1198,.146,.069,0,.0016,1.3)
      ping(.003,1042*k,927*k,.023,.174)
      ping(.008,619*k,491*k,.026,.172)
      hiss(.037,923,382,.109,.138,0,.003)
      ping(.041,284*k,263*k,.023,.267)
      break
    }
    case 'rackBrake':
      hiss(0,817,328,.204,.155,0,.006)
      ping(.009,211,149,.071,.31)
      hiss(.047,1460,527,.128,.198,0,.007)
      ping(.049,653,591,.023,.182)
      ping(.067,119,108,.027,.341)
      break
    case 'hanger':{
      const k=.976+.003*(cycle&15)
      hiss(0,4146,2103,.087,.093,0,.0017,1.61)
      hiss(.016,3527,1345,.041,.19,0,.026,1.43)
      for(const [delay,f,v,d] of [[0,931,.012,.42],[.002,1803,.008,.31],[.006,2974,.007,.28],[.01,4605,.004,.26]]){
        ping(delay,k*f,.997*k*f,v,d)
        ping(.046+delay,k*f*1.013,k*f,.52*v,d*.71)
      }
      break
    }
    case 'pilotOn':
    case 'pilotOff':{
      const k=kind==='pilotOn'?1:.71
      hiss(0,2917,1393,.108*k,.096,0,.0013,1.47)
      ping(.003,1129,916,.022*k,.13)
      hiss(.034,1213,894,.066*k,.088,0,.003,1.21)
      break
    }
    case 'modelTrip':
    case 'wallTrip':{
      // The same switch blade, brief rebound and loose cover twice.
      // Smaller panels ring higher and stop sooner.
      const small=kind==='modelTrip',k=small?1.98:1
      const pitch=k*(.968+.003*(cycle&31)),spread=small?.018:.09
      hiss(0,2682*pitch,983*pitch,.173,.123/k,-spread,.0026/k)
      ping(.003/k,613*pitch,512*pitch,.047,.176/k,-spread)
      hiss(.026/k,774*pitch,296*pitch,.23,.184/k,spread,.0041/k)
      ping(.027/k,298*pitch,227*pitch,.063,.272/k,spread)
      hiss(.068/k,1601*pitch,680*pitch,.119,.141/k,0,.0017/k)
      ping(.071/k,1294*pitch,1194*pitch,.017,.238/k)
      hiss(.095/k,557*pitch,423*pitch,.061,.356/k,0,.017/k,3.4)
      hiss(.166/k,1658*pitch,1166*pitch,.093,.092/k,spread,.0017/k)
      ping(.168/k,762*pitch,619*pitch,.021,.162/k,-spread)
      break
    }
    case 'quartz':{
      // The Lavet motor alternates its poles once each second. The
      // return pawl catches just after the rotor stops. Use the same
      // two small contacts without taking a roll from the score.
      const odd=cycle%2,k=odd?.948:1
      rush(t,3173*k,1713,1.42,.091,.0011,.041,0,dest,odd?.731:1.947)
      ping(.001,1684*k,1549*k,.011,.077,0,.0007)
      rush(t+.011,1406,602,1.73,.049,.0017,.062,0,dest,odd?2.206:3.119)
      ping(.012,518*k,487*k,.013,.103,0,.0013)
      break
    }
    case 'escapement':{
      const k=cycle%2?.91:1
      hiss(0,2721*k,1186,.078,.071,0,.0015,1.53)
      ping(.003,1132*k,1013*k,.011,.089)
      ping(.014,464*k,416*k,.014,.137)
      break
    }
    case 'contactSwitch':
      hiss(0,2310,927,.124,.091,0,.0016)
      ping(.003,527,436,.021,.153)
      hiss(.057,816,283,.121,.137,.02,.004)
      break
    case 'ticketBlade':
      // Solenoid, shearing stroke, then the paper curling onto the tray.
      hiss(0,2104,1136,.15,.117,0,.002)
      ping(.005,817,578,.024,.094)
      hiss(.018,3817,1872,.126,.118,0,.012,.69)
      ping(.042,339,265,.047,.204)
      hiss(.049,522,184,.177,.146)
      hiss(.09,5533,1970,.048,.367,.04,.031,.89)
      hiss(.19,3127,1430,.029,.28,-.04,.016)
      break
    case 'queueTone':
    case 'recheck':{
      // The public-address interval recurs on a smaller transducer. The
      // reverse face of the sign replies with only its low note.
      const reply=kind==='recheck'
      const drift=.99+.001*(cycle&15)
      const contact=reply?.15:0
      hiss(contact,2101,639,reply?.11:.14,.104,0,.002)
      for(const [a,f,k] of reply?[[.31,466.16,.65]]:[[.003,622.25,1],[.436,466.16,.91]]){
        const hz=f*drift
        ping(a,hz*1.004,hz,.064*k,2.1,0,.012)
        held(t+a+.011,hz,.013*k,.169,dest)
        held(t+a+.016,hz*4.013,.0034*k,.143,dest)
        ping(a+.007,hz*1.997,hz*1.997,.016*k,1.24,0,.009)
        ping(a+.014,hz*3.018,hz*3.01,.008*k,.743,0,.007)
        ping(a+.019,hz*.995,hz*.997,.018*k,1.373,0,.017)
        hiss(a+.015,1680,1283,.06*k,.547,0,.011,4.87)
      }
      break
    }
    case 'counterpart':{
      // The sound comes from the earlier mechanism beside the match.
      // No new carrier, shutter or key appears on the far side.
      if(cycle==='turnstile'){
        const f=uni(.89,1.08)
        hiss(1.24,491,324,.083,.46,0,.048,2.31)
        ping(1.267,311*f,367*f,.013,.381,0,.077)
        ping(1.339,643*f,746*f,.006,.318,0,.06)
        hiss(1.672,1382,466,.081,.167,0,.009)
        ping(1.679,177,154,.024,.314)
      }else if(cycle==='stacks'){
        const f=uni(.93,1.09)
        for(const [a,w] of [[1.629,1],[1.667,.47],[1.798,.214]]){
          hiss(a,2273,647,.089*w,.148,0,.002)
          ping(a+.003,734*f,719*f,.013*w,.258)
          ping(a+.006,1657*f,1648*f,.006*w,.137)
        }
      }else{
        hiss(1.038,1836,2683,.058,.343,0,.107,.82)
        hiss(1.24,3479,2988,.073,.289,0,.054,.89)
        hiss(1.314,1031,469,.079,.164,0,.016)
        ping(1.341,298,214,.014,.132)
      }
      break
    }
    case 'call':{
      // A talk-through amplifier with dirty switch contacts. An intake
      // of air almost forms a word, followed by a rustle behind the slot.
      const f=1+.003*(cycle&15)
      hiss(.081,2646,438,.119,.143,0,.0014)
      ping(.092,477,342,.032,.141)
      hiss(.182,2978,1914,.034,1.88,0,.113,.62)
      held(t+.205,119.7,.007,1.99,dest)
      hiss(.422,1517*f,918*f,.089,1.61,0,.348,1.43)
      hiss(.507,747,381,.084,1.41,0,.278,1.31)
      hiss(.849,1428,1631,.078,.764,0,.117,2.1)
      ping(.806,213,179,.013,1.12,0,.192)
      ping(.847,399,341,.008,.91,0,.174)
      hiss(1.37,2590,708,.037,.837,.14,.133,.76)
      hiss(1.48,4347,2135,.032,.491,.16,.04,.93)
      hiss(2.18,1636,653,.125,.119,0,.003)
      ping(2.192,347,286,.04,.121)
      break
    }
    case 'leverFollower':
    case 'lever':{
      const k=.964+.008*(cycle&15)
      // Finger plate flex, then a short brass detent at peak depression.
      // Keep the original three pairs of shared noise draws. The second
      // levers and spring returns take their own offsets in the noise bed.
      const off=kind==='lever'?null:((cycle>>>6)&255)/80
      rush(t,746*k,241,1.1,.139,.014,.194,0,dest,off)
      ping(.007,233*k,181*k,.037,.34)
      rush(t+.104,3121*k,762,1.3,.148,.003,.151,0,dest,off==null?null:off+.41)
      ping(.107,1767*k,1642*k,.016,.271,0,.0016)
      ping(.11,497*k,427*k,.023,.163,0,.002)
      break
    }
    case 'leverReturn':{
      const k=.964+.008*(cycle&15)
      rush(t,2683*k,873,1.56,.101,.002,.122,0,dest,((cycle>>>14)&255)/71)
      ping(.002,1797*k,1747*k,.013,.175,0,.0012)
      ping(.007,467*k,419*k,.017,.127,0,.003)
      break
    }
    case 'floorDrag':
      // One dropped bolt catches the parquet mid-stroke.
      hiss(0,362,113,.141,1.431,0,.317,1.26)
      hiss(.033,1503,817,.058,.94,0,.273,2.1)
      ping(.051,122,87,.023,1.037,0,.253)
      for(let j=0;j<8;j++){
        const a=.123+.063*j+.0031*j*j
        const v=Math.sin(Math.PI*(j+1)/9)
        hiss(a,1719-79*j,758,.064*v,.39,0,.058,3.8)
        hiss(a+.048,1243,342,.039*v,.106,0,.004)
      }
      break
    case 'seat':{
      // The rebated timber stop takes the weight. A much smaller, late
      // tick is the brass latch finding the keeper.
      const k=.897+.014*(cycle&15)
      hiss(0,285,122,.312,.431,0,.016,.79)
      ping(.003,131*k,107*k,.068,.68,0,.012)
      ping(.006,82*k,68*k,.059,.84,0,.024)
      ping(.008,282*k,238*k,.041,.44)
      hiss(.009,1361,501,.115,.172,0,.003)
      const catchAt=.051+.004*((cycle>>4)&7)
      hiss(catchAt,2687,953,.093,.112,0,.002)
      ping(catchAt+.004,892*k,817*k,.019,.27)
      ping(catchAt+.011,1404*k,1358*k,.007,.32)
      hiss(catchAt+.043,414,218,.08,.23,0,.01,2.44)
      break
    }
    case 'vcr':{
      // The loading motor hunts, the plastic carriage seats twice, and
      // the head settles into the hiss at the screen. The second clack
      // meets the operator's small flinch on the deck close-up.
      const speed=.93+.019*(cycle&7)
      const stop=1.46
      hiss(.19,712,1322,.093,.88,0,.24,2.1)
      ping(.22,248*speed,395*speed,.014,1.04,-.03,.22)
      for(const [a,v] of [[stop-.14-.019*((cycle>>3)&3),.58],[stop,1]]){
        hiss(a,1450,387,.197*v,.12,0,.002)
        ping(a+.007,255,164,.047*v,.26)
        ping(a+.012,624,576,.022*v,.141)
      }
      hiss(stop+.041,3563,2377,.094,2.2,0,.18,.81)
      ping(stop+.08,49,60,.014,1.67,0,.32)
      if(cycle&64)hiss(2.42,2021,531,.061,.17,-.03,.008)
      break
    }
    case 'oven':
    case 'unplugged':{
      // A mechanical relay and three short piezo pulses. On the way
      // back the same cadence loses both pitch and clock speed.
      const dead=kind==='unplugged',hz=1834+(cycle&7)*13
      const gap=.271+.009*((cycle>>3)&7)
      hiss(1.448,3110,874,.156,.095,0,.002)
      ping(1.46,361,273,.038,.212)
      for(let j=0;j<3;j++){
        const a=1.53+gap*j+(dead?.233*j*j:0)
        const f=dead?hz*(1-.067*j*j):hz
        const amp=.028*(dead?1-.19*j:1)
        const span=.114+.004*(cycle&7)
        if(dead&&j===2)ping(a,f,.61*f,amp,.41,0,.014)
        else held(t+a,f,amp,span,dest)
        ping(a,f*2.013,f*2,.24*amp,.11)
      }
      if(!dead)hiss(1.72+gap*2,1920,626,.10,.118,0,.002)
      break
    }
    case 'drain':{
      // Water strikes the enamel, then a cluster of air pockets rises
      // in the trap. A quieter pair answers through the pipe.
      const size=.87+.032*(cycle&7),gap=.32+.054*((cycle>>3)&7)
      const drop=(a,level,f,pos)=>{
        hiss(a,f*3.1,f*.7,.104*level,.153,pos,.002,.67)
        ping(a+.007,f,f*1.63,.045*level,.105,pos,.004)
        ping(a+.013,f*.47,f*.49,.021*level,.391,pos)
      }
      drop(.21,1,869*size,.02)
      drop(.21+gap,.72,1180*size,.02)
      hiss(1.37,220,436,.19,.92,-.02,.16,1.61)
      for(const [j,d] of [0,.094,.17,.292,.46].entries()){
        const hz=(162+((j*43+cycle*11)%129))*size
        ping(1.5+d,hz,hz*1.56,.035-.004*j,.18,0,.019)
      }
      const side=cycle&64?.24:-.24
      drop(2.51,.48,511*size,side)
      drop(2.51+gap,.32,684*size,side)
      break
    }
    case 'mirror':{
      // The tension spring in the shallow medicine cabinet settles.
      const a=.43+(cycle&7)*.069,hz=591+(cycle>>3)*21
      hiss(a,1479,698,.048,.522,0,.081,2.3)
      ping(a+.048,hz,hz*.64,.013,.32,0,.09)
      ping(a+.245,hz*.71,hz*.78,.012,.22)
      hiss(a+.38,1914,651,.061,.099,0,.002)
      break
    }
    case 'choosePath':{
      // Keep some intersections silent. The low part of the call
      // occasionally arrives first, a pipe instead of a tuned bar.
      if((cycle&7)===7)break
      const side=cycle&1?.18:-.18
      const notes=cycle&2?[466,621]:[621,466]
      const gap=.39+.041*((cycle>>2)&7)
      for(const [i,f] of notes.entries()){
        const a=.17+i*gap
        if(cycle&32){
          hiss(a,903,252,.23,.238,side,.007)
          ping(a,f*.32,f*.29,.064,.521,side)
          ping(a+.007,f*.69,f*.68,.032,.87,side)
        }else{
          ping(a,f*1.006,f,.042,1.72,side,.036)
          ping(a+.006,f*2.023,f*2,.01,.68,side,.018)
        }
      }
      if(cycle&64)ping(1.37+gap,notes[0],notes[0]*.997,.013,.73,-side,.052)
      break
    }
    case 'ceiling':{
      // A small sound above the operator. A bent caster rolls over
      // three ceiling joints and a loose drawer answers it.
      const side=cycle&1?.23:-.23,gap=.193+.021*((cycle>>1)&7)
      hiss(.16,276,98,.135,1.19,side,.24)
      for(let i=0;i<3;i++){
        const a=.35+i*gap+.047*i*i
        ping(a,166,123,.036,.22,side*(1-i))
        hiss(a+.012,537,216,.14,.172,side*(1-i))
      }
      const f=506+17*(cycle>>4)
      ping(1.48,f,f*.77,.021,.63,-side,.15)
      hiss(1.57,1260,616,.064,.54,-side,.046)
      if(cycle&32)metal(2.23,.29,-side)
      break
    }
    case 'page':
    case 'pageOpen':
    case 'pageEnd':
    case 'pageReply':{
      // Relay, two tuned steel bars, then an open microphone. The
      // missing third bar only plays after the last horn is behind us.
      const last=kind==='pageEnd',near=kind==='pageOpen'
      const v=last?.58:near?1:1.55
      const bar=(a,f,amp)=>{
        for(const [h,k,d] of [[1,1,2.38],[1.003,.26,2.72],[2.034,.22,1.12],[3.93,.074,.53]])
          ping(a,f*h*1.004,f*h,.103*amp*k,d,0,.009)
        hiss(a,2770,1020,.078*amp,.19,0,.004)
      }
      if(kind==='pageReply'){
        bar(1.42,622.25,1.26)
        hiss(2.19,1730,971,.17,2.06,0,.26,.73)
        hiss(3.84,1950,480,.49,.16,0,.003)
        ping(3.85,485,316,.08,.23)
        break
      }
      hiss(.012,1876,416,.3*v,.21,0,.003)
      ping(.018,271,173,.053*v,.22)
      bar(.203,659.25,v);bar(.897,493.88,.89*v)
      hiss(1.43,1846,863,.15*v,3.8,0,.19,.68)
      hiss(1.78,812,1160,.115*v,2.2,0,.15,1.42)
      ping(1.83,485,454,.016*v,2.07,0,.12)
      hiss(2.49,2295,1780,.058*v,1.3,0,.18)
      if(!last)hiss(3.15,1950,480,.29*v,.16,0,.003)
      break
    }
    case 'loadShift':
    case 'catch':{
      // The load falls against the baffle before the cabinet answers.
      // Keep that hollow overtone recognisable across visits.
      const latch=kind==='catch',v=latch?1.24:[.87,.59,1.08][cycle%3]
      const f=uni(.99,1.009)
      hiss(0,438,87,.67*v,.46,0,.011,.69)
      ping(.003,122*f,66*f,.104*v,.387,0,.01)
      ping(.014,227*f,186*f,.068*v,.42)
      ping(.023,449*f,447*f,.024*v,.73)
      hiss(.034,1790,627,.127*v,.194,0,.002)
      if(latch){
        hiss(.056,2917,1475,.213,.11,0,.003,1.5)
        ping(.057,920,881,.038,.49)
        ping(.084,342,323,.034,.28)
      }
      break
    }
    case 'beltSlip':{
      hiss(0,2162,510,.082,.424,0,.048,2.1)
      ping(.017,627,372,.011,.371,0,.036)
      break
    }
    case 'board':{
      // The row engages from left to right. Each flywheel sheds speed
      // before its catch seats, leaving one stubborn flap at the end.
      hiss(.48,1586,361,.21,.157,-.22,.0024)
      ping(.484,269,225,.039,.32,-.22)
      for(const [col,begin,count] of [[-.23,.509,7],[-.04,.815,9],[.16,1.237,11]]){
        for(let i=0;i<count;i++){
          const u=i/(count-1),a=begin+i*.061+.251*u*u*u+uni(0,.011)
          const f=uni(1311,1879),v=uni(1.09,1.54)*(i===count-1?1.26:1)
          // A hard plastic edge, then the hollow knock of the flap below.
          hiss(a,f*1.94,f,.131*v,.069,col,.0014,1.28)
          ping(a+.007,f*.41,f*.36,.022*v,.094,col,.0019)
          hiss(a+.013,f*.47,297,.125*v,.086,col,.0023)
        }
      }
      hiss(2.28,2050,713,.251,.123,.23,.0021)
      ping(2.287,408,335,.042,.24,.23)
      // The lift's first pitch, then a lower answer through a tired PA.
      // Let the speaker close again without making an announcement.
      hiss(2.462,3722,1939,.042,1.98,.02,.061)
      for(const [a,f,k] of [[2.55,621,1],[3.031,466,.92]]){
        ping(a,f*1.003,f*.997,.045*k,1.49,.02,.023)
        ping(a,f*2.013,f*2,.011*k,.96,.02,.009)
        ping(a,f*2.941,f*2.932,.006*k,.45,.02,.007)
      }
      hiss(4.164,1222,444,.062,.105,.02,.003)
      break
    }
    case 'release':{
      // Latch first, then both pneumatic sliders spread away from centre.
      metal(.343,.47,.02)
      hiss(.45,3010,1166,.173,.832,.01,.067,.88)
      ping(.463,76,151,.034,1.53,0,.61)
      for(const side of [-1,1]){
        const slip=side>0?.034:0
        hiss(.51+slip,533,318,.197,1.58,side*.13,.54)
        hiss(1.11+slip,691,153,.162,1.06,side*.21,.48)
        // The rollers cross the joints at unequal intervals.
        for(const [j,a] of [.684,1.015,1.234,1.435,1.659,1.919,2.273].entries()){
          const p=side*(.04+j*.046)
          hiss(a+slip,711,261,.082,.123,p,.004)
          ping(a+slip,182+side*13,143,.011,.179,p,.007)
        }
        metal(2.416+slip,.36,side*.32)
      }
      ping(2.454,135,68,.046,.44,0,.012)
      hiss(2.477,2388,638,.083,.82,.16,.038)
      break
    }
    case 'dispatch':
    case 'delivery':{
      // The same reversing contactor, first through the supervisor's
      // window, then at arm's length. The clicks belong to the lamp.
      const upstairs=kind==='dispatch'
      if(upstairs){
        // Air valve opens before the two little brass reeds sound.
        hiss(.012,1280,517,.221,.58,0,.027,.75)
        for(const [a,f] of [[.046,566],[.381,424]]){
          ping(a,f*.952,f,.077,.69,0,.047)
          ping(a+.007,f*1.988,f*2.013,.018,.48,0,.042)
          hiss(a,f*2.2,f*.98,.077,.47,0,.038,3.8)
        }
      }
      for(const a of [.24,1.44,2.64]){
        const v=upstairs?1.31:1.04
        hiss(a,2690,741,.177*v,.108,0,.0017)
        ping(a,491,418,.024*v,.134)
        ping(a+.023,236,205,.035*v,.179)
        hiss(a+.181,1410,611,.091*v,.12,0,.002)
      }
      if(upstairs){
        hiss(3.25,369,116,.88,.419,0,.008,.88)
        ping(3.254,126,69,.156,.52,0,.011)
        hiss(3.274,903,280,.267,.286,.07,.017,.94)
      }else{
        // The casters are braked. Air builds behind the valve as
        // the spring flexes, swelling under the third lamp contact.
        hiss(2.435,571,1254,.086,.588,.04,.499,.73)
        for(const [a,f,v] of [[2.441,702,.29],[2.508,812,.13],[2.982,753,.23],[3.186,488,.41]]){
          ping(a,f,1.012*f,.018*v,.131,-.034,.006)
          hiss(a,815,454,.138*v,.097,-.018,.004,1.63)
        }
        // A hollow strike on the cage, the thin bars settling against
        // their latches, then residual pressure venting from the line.
        metal(3.25,.91,-.044)
        ping(3.251,121,78,.118,.483,-.02)
        ping(3.255,714,708,.032,.783)
        for(const [a,v] of [[3.324,.286],[3.395,.144],[3.439,.088]]){
          hiss(a,2831,1163,.394*v,.16,.03,.002)
          ping(a,885,861,.082*v,.261)
        }
        hiss(3.873,2109,483,.091,.604,.04,.048,.8)
        hiss(3.889,415,139,.142,.491,.04,.038,.93)
      }
      break
    }
    case 'echoBell':
      hiss(.016,169,112,.49,.199,.06,.008)
      ping(.02,105,68,.08,.23,.09)
      break
    case 'lastBell':
      for(const f of [782,1226,2076])ping(1.71,f,f*.996,.034,1.84,.06)
      metal(1.705,.16,-.05)
      break
    case 'schoolBell':
      for(const a of [.2,.534]){
        metal(a,.22,.02)
        for(const [f,v] of [[782,.063],[1226,.038],[2076,.012],[2653,.009]])
          ping(a+.007,f,f*.999,v,1.58,.04)
      }
      break
    case 'gym':
      // A scuff and two soft thuds precede the rolling contact.
      for(const a of [.023,.208]){
        hiss(a,269,116,.413,.18,.07,.003)
        ping(a,131,75,.055,.211,.09)
      }
      ping(.37,989,1494,.036,.214,.16,.031)
      break
    case 'bleachers':
      hiss(.013,259,71,.84,.58,.04,.006)
      ping(.021,136,68,.095,.57,.07)
      metal(.099,.38,.03)
      hiss(.273,403,148,.22,.66,-.13,.027)
      // The clock contacts close just after the thump under the seats.
      metal(1.397,.13,.025)
      ping(1.403,326,311,.021,.22,.01)
      break
    case 'ramp':
      ping(.015,91,157,.092,2.96,0,1.27)
      hiss(.07,153,387,.43,2.6,.01,1.05)
      hiss(2.44,4407,871,.35,.85,.05,.043)
      metal(grilleContacts[0],.72,-.04)
      hiss(grilleContacts[0],281,913,.183,1.13,0,.63,2.1)
      for(const a of grilleContacts){
        hiss(a,1678,744,.103,.124,-.07)
        ping(a+.009,573,563,.012,.146,.11)
      }
      metal(grilleImpact,.91,.11)
      metal(grilleImpact+Math.PI/18,.21,-.08)
      ping(grilleImpact+.012,87,58,.061,.91)
      for(const a of [5.36,5.633])metal(a,.32,a<5.52?-.13:.13)
      break
    case 'atrium':
      ping(.027,61,97,.083,3.21,.04,.31)
      hiss(.06,293,121,.32,3.1,-.04,.618)
      metal(2.78,.82,-.05)
      for(const f of [621,1244])ping(2.916,f,f*.999,.044,1.46,.06)
      break
    case 'distantStorm':
      // Rain on the sheet-metal roof, followed several seconds later
      // by two distinct fronts of low rolling thunder.
      for(const a of [.04,1.12,2.84,4.41,6.12,7.44,9.23]){
        hiss(a,2198,1329,.138,3.41,.03,.476,.58)
        hiss(a+.37,619,387,.138,2.61,-.19,.512,.59)
      }
      for(const [a,vol] of [[4.46,.63],[8.29,1],[9.83,.46]]){
        hiss(a,168,61,.96*vol,3.71,.11,.14,.77)
        hiss(a+.193,351,78,.47*vol,1.82,-.18,.054,.64)
        hiss(a+.51,101,43,.74*vol,3.51,-.08,.61,1.51)
        ping(a+.61,46,34,.194*vol,2.38,.19,.18)
      }
      break
    case 'lateShift':
      // Most of the sound is lost on its way across the light well.
      // The last contactor opens alone, followed by one distant bell.
      for(const a of [.44,1.38,2.31,3.25,4.19,5.13,6.06,7,9.7,10.43,11.31,12.22]){
        hiss(a,453,259,.148,.31,.16,.019,2.07)
        ping(a+.023,139,92,.074,.387,-.26,.012)
      }
      for(const a of [.59,2.91,5.65,7.51]){
        ping(a,118.3,118.3,.044,4.03,.12,.58)
        hiss(a,926,584,.137,3.27,-.11,.38,1.73)
      }
      ping(12.37,533,532,.081,1.49,-.13)
      ping(12.39,1354,1351,.022,.86,-.13)
      break
    case 'vista':
      hiss(.05,931,351,.12,3.2,.14,.76,.44)
      break
    case 'lift':
      for(const f of [621,1244])ping(.09,f,f*.999,.041,1.64,.06)
      metal(.784,.53,.01)
      hiss(.82,537,174,.22,1.32,-.06,.091)
      ping(.897,196,63,.045,1.28,-.04,.12)
      hiss(2.61,346,871,.139,.53,.05,.039)
      metal(2.936,.91,.01);metal(3.06,.38,-.04)
      break
    case 'counterweight':
      // Brake shoe, cable whine and one attenuated stop from below.
      metal(0,.31,-.02)
      ping(.045,42,81,.034,1.91,.02,.43)
      ping(.1,134,211,.008,1.54,-.03,.51)
      hiss(.08,301,108,.114,2.05,.01,.58,.64)
      metal(1.56,.15,.02)
      ping(2.26,73,42,.026,.87,.01,.053)
      ping(2.49,621,619,.009,1.25,.04)
      break
    case 'surveillance':
    case 'booth':
      hiss(.24,4769,3132,.056,2.7,.03,.18)
      ping(.37,297,321,.011,2.39,.06,.12)
      hiss(2.64,1630,400,.17,.247,-.02,.002)
      metal(2.8,.46,-.05)
      hiss(2.907,128,317,.194,.353,.03)
      break
    case 'camera':
      ping(.16,793,1427,.016,.48,.04,.041)
      hiss(.19,1740,984,.087,.58,.04,.014)
      metal(.732,.18,-.03)
      break
    case 'sleeve':
      // Sleeve against the built-in mic, then the strap settles.
      hiss(.126,1395,406,.093,.438,.109,.133,.76)
      hiss(.238,307,129,.137,.376,.047,.061,.55)
      hiss(.436,2225,758,.041,.203,.151,.067)
      break
    case 'barred':
    case 'junction':{
      const answer=kind==='junction',v=answer?.77:1
      const time=answer?.153:.063
      hiss(time,163,75,.39*v,.43,0,.014)
      for(const [j,a] of [0,.061,.142,.263,.331,.424].entries()){
        metal(time+a,(1-j*.116)*v,.08*Math.sin(j*3.1))
      }
      if(!answer)metal(.812,.51,-.08)
      break
    }
    case 'arch':
      hiss(.106,427,149,.261,1.27,-.32,.37)
      ping(.193,572,411,.026,1.12,-.12,.229)
      hiss(.709,1207,548,.122,.803,.116,.14)
      hiss(1.09,347,173,.22,.46,.31)
      break
    case 'machine':
      ping(.129,54,93,.055,2.4,-.16,.411)
      ping(.133,105,182,.028,2.34,.09,.46)
      hiss(.13,117,166,.313,2.34,0,.52,.62)
      for(const [i,d] of [.29,.602,.868,1.091,1.281,1.438,1.59,1.726,1.85].entries()){
        hiss(d,371,109,.237,.321,i%2?-.106:.117)
        ping(d+.027,258,229,.03,.165)
      }
      metal(2.07,.58,.04)
      break
    case 'crush':
      hiss(.14,2113,437,.097,.481,-.16,.087)
      hiss(.35,492,127,.244,.602,.128,.091)
      hiss(.57,1544,570,.069,.327,.18,.04)
      break
    case 'callback':
    case 'ring':
      for(let j=0;j<14;j++){
        const f=j%2?884:738,a=.016+j*.071
        ping(a,f,f-.56,.037,.396)
        ping(a,f*2.35,f*2.34,.01,.31)
        hiss(a,2199,736,.041,.086)
      }
      break
    case 'extension':{
      // The old actuator seeks twice. A small reed closes at the
      // exact moment the terminal changes its line status.
      const k=uni(.947,1.051)
      for(const [a,v] of [[1.066,.79],[1.113,.49]]){
        hiss(a,1996*k,837*k,.094*v,.082,0,.002,2.1)
        ping(a+.002,417*k,381*k,.022*v,.107)
        ping(a+.003,1388*k,1127*k,.006*v,.079)
      }
      hiss(1.229,3126,1174,.123,.066,0,.002,1.61)
      ping(1.233,772*k,716*k,.019,.106)
      ping(1.235,221*k,192*k,.013,.183)
      hiss(1.25,1178,748,.042,.37,0,.019,.96)
      hiss(1.469,2623,1008,.045,.089,0,.002,1.67)
      break
    }
    case 'phone':
      hiss(.031,768,224,.263,.213,.04,.004)
      ping(.041,292,190,.05,.22,.01)
      hiss(.119,3299,1812,.023,3.06,0,.143)
      for(const start of [.16,1.16])for(const f of [480,620]){
        held(t+start,f,.024,.45,dest)
      }
      hiss(1.64,1678,628,.096,.166,.01,.002)
      break
    case 'footsteps':
      for(const [j,a] of [.107,.423,.736,.993,1.217,1.442].entries()){
        const v=.48+j*.151,p=j%2?.103:-.086
        hiss(a,153,73,.721*v,.442,p,.009)
        ping(a,99,51,.091*v,.243,p,.014)
        hiss(a+.052,519,197,.212*v,.222,p,.013)
        hiss(a+.09,1534,884,.059*v,.282,p,.035)
      }
      break
    case 'inside':
      // Felt soles on the far side of the door. A small switch snaps.
      hiss(.37,176,99,.29,.45,.08,.048)
      ping(.42,121,86,.066,.57,.07,.054)
      hiss(1.38,287,156,.21,.33,-.07,.043)
      hiss(1.93,214,105,.32,.27,.12,.021)
      ping(1.94,107,79,.057,.43,.12)
      hiss(2.56,1732,701,.263,.077,.03,.002)
      ping(2.57,411,288,.039,.127,.03)
      hiss(2.61,744,379,.108,.085,-.01,.003)
      break
    case 'bolt':
      for(const [i,a] of [.048,.172,.51,.698].entries()){
        const v=i%2?.56:1
        hiss(a,1060,472,.247*v,.179,.033,.003)
        ping(a,626,487,.034*v,.193,.018)
        ping(a+.017,201,138,.051*v,.225,-.05)
      }
      hiss(.124,91,69,.562,.339,.078,.016)
      hiss(.626,144,82,.601,.483,-.062,.019)
      break
    case 'lineClick':
      // A biased reed and a short trace of line noise. The next
      // sound to reach the earpiece is the pool, without a voice.
      hiss(.0,2791,1830,.147,.089,.0,.001,1.56)
      ping(.002,662,607,.041,.093)
      ping(.004,1920,1639,.011,.078)
      hiss(.036,1210,846,.162,.109,.0,.002,1.11)
      ping(.042,351,306,.069,.174)
      hiss(.063,1553,2322,.037,2.47,.0,.074,1.37)
      break
    case 'washBack':
      // A low push-off, a moving wash and the distinctly later slap
      // against the far tile. Never a breath or a visible swimmer.
      hiss(.19,302,119,.423,.96,.04,.067,.71)
      for(const [j,a] of [.36,1.17,2.04,2.72,3.48,4.27].entries()){
        const s=j%2?-.18:.18
        hiss(a,622+33*j,219,.214,1.6,s,.224,.69)
        hiss(a+.15,1981,753,.093,1.32,-s,.29,.74)
      }
      hiss(5.24,573,136,.59,1.47,-.09,.042,.8)
      hiss(5.39,1358,572,.316,1.22,.11,.09,.73)
      for(const a of [5.66,6.18,6.88,7.76]){
        hiss(a,451,257,.152,.7,.08,.063,1.34)
        ping(a+.132,392,793,.016,.092,-.18,.007)
      }
      break
    case 'water':
      hiss(.09,374,117,.61,.77,.1,.047,.61)
      hiss(1.72,516,139,.56,.67,-.16,.031,.74)
      ping(1.791,399,856,.043,.249,-.117,.012)
      hiss(.103,1481,677,.245,.74,-.12,.09,.77)
      hiss(.176,3930,1657,.172,.84,.019,.106,.67)
      for(let j=0;j<13;j++){
        const f=uni(361,1377),a=uni(.197,1.078)
        ping(a,f,f*1.72,uni(.006,.016),.135,uni(-.317,.3))
      }
      break
  }
}
