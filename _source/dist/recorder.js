import {continuousNoise} from './room-tone.js'
// The cassette camera has two sound paths. Forces through the shell reach
// the capsule directly. Footfalls, voices and objects also excite the room.
const unit=x=>Math.max(0,Math.min(1,x))
export function lensDrive(){
  let prior=null,running=false,coast=0,latch=-1,direction=0
  let held=false,lastShift=-1,side=1
  return function measure(f,t,reset=false){
    const zoom=Math.log(Math.max(.12,f.zoom??1))
    const focus=f.focus||0
    const dt=t-(prior?.t??t)
    const cut=reset||dt<=0||dt>.28
    const change=cut?0:(zoom-prior.zoom)/dt
    const hunt=cut?0:(focus-prior.focus)/dt
    prior={zoom,focus,t}
    // Below the hysteresis band the lens can coast to a stop. A single
    // reverse under power can take up the backlash, never one per frame.
    // Focus and a rocker request alone never drive the zoom train.
    // Tiny optical breathing is below the backlash of the gears.
    const load=Math.abs(change)
    const sign=Math.sign(change)
    let clutch=0,shift=0
    const strain=unit((Math.hypot(f.turn||0,f.tilt||0)-.86)*.51)
    if(cut){
      running=false;held=false;direction=0
    }else{
      if(load>(running?.089:.197)){
        if((!running||direction!==sign)&&t-latch>.36){
          clutch=running?.61:1
          latch=t
        }
        direction=sign;running=true;coast=t+.146
      }else if(running&&t>coast){
        running=false
        if(t-latch>.28){clutch=.37;latch=t}
      }
      if(strain>.42){
        held=true;side=Math.sign(f.turn||f.tilt)||1
      }else if(held&&strain<.11){
        // The loose strap follows the turn. It reaches the case after
        // the operator's hand has already checked the camera.
        if(t-lastShift>2.43){shift=side;lastShift=t}
        held=false
      }
    }
    const whirr=running?unit((load-.027)*1.12):0
    const strainLevel=cut?0:strain
    const shove=f.pushTime>=0?unit(1-f.pushTime/.294):0
    const contact=unit(.64*(f.cover||0)+.71*(f.tripping||0)+.28*(f.duck||0)+.19*strainLevel+
      .24*shove+.052*(f.panic||0))
    return {whirr,hunting:whirr>0?unit(Math.abs(hunt)*.28):0,direction,clutch,shift,strain:strainLevel,contact}
  }
}

export function makeRecorder({noise,filter,gain,pan,oscillator,wobble,ring,rush,uni,
                                   master,treble,atmo,ballast,early,glow,nudge}){
  const measure=lensDrive()
  const body=gain(1,master)
  const motor=gain(0,pan(.09,body))
  const pin=oscillator('sine',371,gain(.00229,motor))
  const tooth=oscillator('sine',1580,gain(.00091,motor))
  const gear=filter('bandpass',1970,3.8,gain(.0234,motor))
  const strap=gain(0,pan(-.193,body))
  const fabric=filter('bandpass',967,.79,strap)
  const movement=noise(gear)
  const splice=uni(0,4),gearing=.963+splice*.0185
  movement.connect(fabric);movement.start(0,splice)
  // The externally audible air and motor are tied to the nearest
  // ventilation grille or opening. The pressure and rotor share a
  // slow cyclic shiver with no distinct beat at a walking pace.
  const windEar=pan(0,atmo),wind=gain(0,windEar)
  const duct=filter('bandpass',431,.91,gain(.133,wind))
  const blades=gain(.027,wind)
  const grille=filter('bandpass',1520,1.66,blades)
  const pressure=noise(duct)
  pressure.connect(grille);pressure.start(0,uni(0,4))
  const rotor=gain(0,wind)
  oscillator('sine',117.64,rotor)
  wobble(duct.frequency,uni(.31,.48),23)
  wobble(duct.Q,uni(.57,.74),.17)
  const raspy=gain(0,glow)
  const transformer=noise(filter('bandpass',2456,3.8,raspy))
  transformer.start(0,uni(0,4))
  const flow=continuousNoise(pressure,73031),cloth=continuousNoise(movement,91261)
  const buzz=continuousNoise(transformer,634161)
  let active=false,press=null
  function request(t,span,offset){
    // A thumb can rest on the pad without the motor ever engaging.
    press={until:t+.243+unit(span||0)*.417,depth:unit(span||0),offset}
  }
  function update(f,t,field,power,reset){
    flow(t);cloth(t);buzz(t)
    const m=measure(f,t,reset)
    if(reset||press&&t>press.until)press=null
    if(m.whirr>0||active){
      const rpm=gearing*(268+92*Math.sqrt(m.whirr)+m.direction*9-19*m.hunting)
      nudge(motor.gain,Math.sqrt(m.whirr)*(.72+.12*m.hunting),m.whirr>0?.031:.034,.007)
      nudge(pin.frequency,rpm,.043,2)
      nudge(tooth.frequency,rpm*4.997,.035,6)
      nudge(gear.frequency,rpm*6.37+344*m.hunting,.033,13)
      active=m.whirr>0
    }
    if(m.clutch){
      const s=.68+.32*uni(0,1),k=m.clutch
      if(press&&m.whirr>0){
        rush(t+.001,714,316,.89,.018+.014*press.depth,.007,.084,.026,body,press.offset)
        press=null
      }
      rush(t+.007,2352,1070,1.31,.032*k,.0024,.086,.073,body,uni(0,4))
      ring(t+.011,684*s,527*s,.0052*k,.094,.091,body,.003)
      rush(t+.034,857,470,1.74,.022*k,.005,.083,.051,body,uni(0,4))
    }
    if(m.shift){
      const at=t+uni(.054,.13),p=-m.shift*.138
      const strength=uni(.49,1)*(.78+.36*(f.stress||0))
      rush(at,635,285,.93,.12*strength,.007,.189,p,body,uni(0,4))
      ring(at+.005,183,117,.017*strength,.197,p,body,.008)
      rush(at+uni(.046,.089),2310,816,1.36,.06*strength,.016,.176,p,body,uni(0,4))
    }
    const tug=(f.panic||0)*(.005+.013*Math.abs(Math.sin((f.step||0)*Math.PI)))
    nudge(strap.gain,(.038*m.strain+.019*m.contact+tug)*(1-.91*(f.sleep||0)),.061,.0011)
    nudge(fabric.frequency,1190-647*m.strain,.057,39)
    nudge(treble.frequency,9780-6690*m.contact,.092,94)
    if(!field)return
    const v=field.draft
    nudge(windEar.pan,field.ventPan*.74,.127,.013)
    const slats=field.register||0,shade=field.shade||0
    // Through the projecting lips the upper edge of the air stream
    // is clearer. A closed angle leaves the low rumble and rotor.
    nudge(wind.gain,v*(1-.196*slats-.148*shade),.18,.007)
    nudge(duct.frequency,field.windHz,.31,12)
    nudge(blades.gain,.027*(1-.112*slats-.386*shade),.137,.00018)
    nudge(grille.frequency,(997+field.windHz*1.27)*(1+.19*slats-.32*shade),.18,13)
    nudge(rotor.gain,.012*field.rotor,.19,.00024)
    nudge(early.frequency,field.earlyHz,.272,53)
    nudge(glow.pan,field.lampPan*.56,.098,.017)
    nudge(raspy.gain,.0167*field.rough*field.lamp*power,.084,.00037)
    nudge(ballast.gain,(.24*field.diffuse+.67*field.lamp)*power,.041,.013)
  }
  return {body,request,update}
}
