// The recorder, not a screen overlay. Expose a high-resolution scene,
// sample the camera aperture, then encode a bandwidth-limited Y/C pair.
// Preserve both line estimates at every field time. This lets a modern
// transfer follow moving edges without alternating unfiltered scan rows.
import {shutterMotion,shutterTime} from './shutter.js'
import {makeFilm} from './film.js'
import {filmStock} from './stock.js'
import {newWell,spillFS} from './ccd.js'
import {gatherVisibilityFS} from './obscurance.js'

export const fieldTime=1001/60000
export function tapeSize(w,h){
  // 704 active NTSC samples across a 4:3 gate. Extend the gate for W.
  return [2*Math.max(108,Math.min(726,Math.round(264*w/Math.max(1,h)))),480]
}

const sensorFS=`#version 300 es
precision highp float;
uniform highp sampler2D depthTex,base;
uniform vec2 size,gate;
uniform vec4 spin;
uniform vec3 advance;
uniform vec2 focal;
// Project the full velocity of a point in the lens, in UV per half
// exposure. Rotation spreads out towards the corners. Only translation
// depends on depth. A turn at the foot of a stair can contain both.
vec2 sweep(vec2 centre){
  vec2 q=(centre-.5)/focal;
  float invZ=clamp((2.00004-2.*textureLod(depthTex,centre,0.).x)/.080002,0.,3.74);
  vec3 omega=vec3(spin.xy+vec2(-q.y,q.x)*spin.z,-dot(spin.xy,q));
  vec3 prior=omega+advance*invZ;
  vec2 ray=focal*(prior.xy+q*(spin.w-prior.z));
  // A violent jolt should not pull colour across the whole picture.
  // Limit the vector length, preserving the angle of a banked horizon.
  float limits=dot(ray,ray)/.00362;
  return ray*inversesqrt(1.+limits);
}
// A moving light deposits charge throughout the shutter interval.
// Gather paired samples in linear light rather than fading in an old
// frame. Keep the cross direction sharp as the streak lengthens.
vec3 exposeLine(vec3 core,vec2 c,vec2 trace,float run,float lod,vec2 radius){
  float level=max(lod,log2(max(1.,run*.145))-.16);
  vec3 avg=core*core;
  for(int j=1;j<=6;j++){
    float s=float(j);
    vec2 shift=trace*(s*(1./6.62))+radius*vec2(sin(s*2.39),cos(s*2.39));
    vec3 a=textureLod(base,c-shift,level).rgb;
    vec3 b=textureLod(base,c+shift,level).rgb;
    avg+=a*a+b*b;
  }
  return sqrt(avg*(1./13.));
}
uniform float focus;
uniform float generation;
uniform bool clean;
in vec2 uv;
out vec4 fragColor;
${gatherVisibilityFS}

// Tape Lab's local correction, applied after temporal reconstruction.
// Only the ungraded exposure enters the history, including in split view.
uniform float grade,splitX,filmLod;
uniform sampler2D corrA;
vec3 develop(vec2 tc,vec3 coreColor){
  if(grade<=0.||tc.x<splitX)return vec3(0.);
  vec4 field=textureLod(corrA,tc,0.);
  vec3 guide=textureLod(base,tc,filmLod).rgb;
  vec3 textureGain=(field.a-.25)*clamp(coreColor-guide,vec3(-.12),vec3(.12));
  vec3 result=(field.rgb-.5)*.4+textureGain;
  return grade*clamp(result,vec3(-.17),vec3(.17));
}
const vec3 weights=vec3(.299,.587,.114);
${spillFS}
// A consumer single-chip colour camera. The electronic detail circuit
// sees a narrow luma aperture. Its two colour-difference channels see
// a wider, displaced sample through the complementary colour filters.
// The fourth component carries blue/yellow registration to the encoder.
vec4 handheld(vec3 signal,vec2 centre,float lod,float r,vec3 halo,vec3 glow,vec3 veil){
  float copy=max(0.,generation-1.);
  float level=dot(textureLod(base,vec2(.5),log2(size.y)-1.4).rgb,weights);
  float gain=1.-smoothstep(.064,.55,level);
  float Y=dot(signal,weights);
  float h=dot(halo,weights);
  float energy=dot(glow,weights);
  float broad=dot(veil,weights);
  // Charge spreads around a clipped source. A bright panel also throws
  // a weaker, wider veil. A uniformly bright wall needs neither boost.
  float flare=max(0.,h-Y)*(.055+.31*smoothstep(.46,.93,h));
  flare+=max(0.,energy-Y)*(.075+.26*smoothstep(.38,.84,energy));
  flare+=.069*max(0.,broad-Y)+.026*broad;
  float spot=smoothstep(.145,.39,h-broad)*smoothstep(.37,.73,h);
  float surround=smoothstep(.021,.34,energy-broad)*smoothstep(.245,.73,energy);
  float bright=spot+.51*surround*(1.-spot);
  flare+=(.125+.18*gain)*bright;
  float lamp=smoothstep(.68,.982,Y);
  float spill=.144*lamp+.049*smoothstep(.74,.97,h);
  vec3 colour=signal-Y;
  colour*=.87-.18*gain-.14*lamp;
  float density=.921+.208*gain-.235*smoothstep(.46,.79,level);
  float falloff=1.087-.32*r-1.08*r*r;
  float luma=(Y+.075*(Y-h)+spill+flare)*density*falloff;
  float pedestal=1.-smoothstep(.084,.38,luma);
  vec3 body=vec3(luma)+colour*density*falloff;
  // Master black and the gain of the blue channel are coupled. In
  // dim passages the floor rises and shadow chroma is attenuated.
  vec3 black=vec3(.074,.086,.109)+vec3(.037,.045,.053)*gain;
  body*=vec3(.998,.986,1.029)+vec3(-.015,-.002,.078)*gain;
  body=max(vec3(0.),body-.006);
  body=sqrt(body*body+black*black*pedestal);
  body=mix(body,black,.013+.029*copy);
  body+=vec3(.84,.9,1.32)*(.012*energy+.017*bright);
  // A mismatch in image registration is most visible at a point light.
  // Integrate over the optical spot instead of tinting screen edges.
  vec2 offset=(vec2(2.96,1.17)+(.91*gain+.27*copy)*vec2(1.,.39))/gate;
  float lead=dot(textureLod(base,centre+offset,lod+1.47).rgb,weights);
  float lag=dot(textureLod(base,centre-offset,lod+1.47).rgb,weights);
  float contrast=lead-lag;
  float hot=smoothstep(.42,.88,max(lead,lag));
  float registration=contrast*(.234+.129*gain+.36*hot+.27*hot*gain+.15*spot);
  // The lens scatters more of a point source towards the blue fringe.
  // The additional lobe broadens with gain. Keep it away from mid-tones.
  float blue=max(lead-broad,0.)*smoothstep(.34,.86,lead)*(.061+.18*gain);
  registration+=blue;
  vec3 knee=max(body-.884,vec3(0.));
  body-=knee*knee/(knee+.126);
  return vec4(body,.5+.5*registration);
}

void main(){
  vec2 pixel=1./size;
  if(clean){
    vec3 clear=textureLod(base,uv,.0).rgb;
    if(dot(abs(spin),vec4(1.))+dot(abs(advance),vec3(1.))>1.e-7){
      vec2 trace=sweep(uv);
      float pixels=length(trace*size);
      if(pixels>.17)clear=mix(clear,exposeLine(clear,uv,trace,pixels,0.,vec2(0.)),smoothstep(.17,.95,pixels));
    }
    clear+=develop(uv,clear);
    fragColor=vec4(clear*mix(obscurance(uv,pixel),1.,smoothstep(.68,1.,clear.g)*.79),1.);
    return;
  }
  vec2 p=uv-.5;
  float r=dot(p,p);
  vec2 centre=.5+p*(.976+.049*r);
  float lp=step(2.,generation);
  if(lp>0.)centre=.5+p*(.962+.089*r+.003*sin(seconds*1.41));
  vec2 trace=sweep(centre);
  float travel=length(trace*gate);
  float focusWidth=1.+1.97*clamp(focus,0.,1.)+.553*generation;
  if(lp>0.){
    float hunt=max(0.,sin(.87*seconds+.58*sin(.39*seconds))-.57);
    focusWidth*=1.028+.624*r+.682*hunt*hunt+.064*cos(1.13*seconds);
  }
  float lod=max(0.,log2(max(size.x/gate.x,size.y/gate.y)*focusWidth)-.39);
  float shutter=lod+max(0.,log2(min(5.,travel)*.245+.39));
  // Integrate an elliptical aperture. The alternating taps here are
  // spatially paired in the *same* exposure, independent of field index.
  vec2 lens=vec2(.59,.62)*focusWidth*(1.+.49*r)/gate;
  vec3 core=textureLod(base,centre,lod).rgb;
  vec3 sum=core*.16;
  vec2 a=trace*.20+lens*vec2(1.,-.91);
  vec2 b=trace*.57-lens*vec2(1.,.73);
  vec2 c=trace*.91+lens*vec2(.09,.97);
  sum+=.15*(textureLod(base,centre-a,shutter).rgb+textureLod(base,centre+a,shutter).rgb);
  sum+=.15*(textureLod(base,centre-b,shutter).rgb+textureLod(base,centre+b,shutter).rgb);
  sum+=.12*(textureLod(base,centre-c,shutter).rgb+textureLod(base,centre+c,shutter).rgb);
  float streak=smoothstep(2.4,6.53,travel);
  if(streak>0.)sum=mix(sum,exposeLine(core,centre,trace,length(trace*size),lod,lens*.83),streak);
  float ao=obscurance(centre,pixel);
  sum*=mix(ao,1.,smoothstep(.68,1.,sum.g)*.79);
  sum+=develop(centre,core);
  // Glass flare and charge spreading, before the recorder's white clip.
  // Local sources affect their immediate surroundings, never the noise.
  vec3 halo=textureLod(base,centre,lod+1.67).rgb;
  vec3 glow=textureLod(base,centre,lod+3.26).rgb;
  vec3 veil=textureLod(base,centre,lod+5.25).rgb;
  if(generation>0.){
    vec4 raw=handheld(sum,centre,lod,r,halo,glow,veil);
    fragColor=lp>0.?overload(raw,centre,trace,r):raw;
    return;
  }
  sum+=.063*halo*halo*halo+.110*glow*glow*glow+.032*veil;
  sum+=.26*max(halo-.64,vec3(0.))+.16*max(glow-.66,vec3(0.));
  sum*=1.096-.295*r-.379*r*r;
  sum+=.041*(sum-halo);
  sum+=vec3(.026,.026,.037)*(1.-smoothstep(.055,.37,sum.g));
  sum*=vec3(1.,1.012,.984);
  // Ease the last few levels into the knee of the video amplifier.
  vec3 knee=max(sum-.914,vec3(0.));
  sum-=knee*knee/(knee+.092);
  fragColor=vec4(sum,1.);
}`

const recordFS=`#version 300 es
precision highp float;
uniform highp sampler2D camera;
uniform sampler2D memory;
uniform float remanence;
uniform float seconds,field,dropOut,generation;
in vec2 uv;
out vec4 fragColor;
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float coloured(vec2 p){
  vec2 s=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(s),hash(s+vec2(1.,0.)),f.x),mix(hash(s+vec2(0.,1.)),hash(s+1.),f.x),f.y)-.5;
}
const vec3 weights=vec3(.299,.587,.114);
vec3 tap(vec2 p,float x){
  return textureLod(camera,p+vec2(x/float(textureSize(camera,0).x),0.),0.).rgb;
}
void main(){
  float row=floor(gl_FragCoord.y);
  float copy=max(0.,generation-1.);
  float home=min(1.,generation);
  float lp=step(2.,generation);
  float stamp=mod(field,1031.);
  float phase=mod(seconds,1024.);
  vec2 px=1./vec2(textureSize(camera,0));
  float timing=coloured(vec2(row*.052,phase*2.7));
  float line=hash(vec2(row,stamp))-.5;
  // A small residual time-base error and the actual head change at
  // the lower overscan edge. Only authored faults disturb the picture.
  float splice=1.-smoothstep(1.,4.7+timing,gl_FragCoord.y);
  if(lp>0.)splice=1.-smoothstep(2.,8.+3.6*timing,gl_FragCoord.y);
  float roll=clamp(dropOut,0.,1.)*(1.-smoothstep(.003,.084,abs(.52+.403*cos(phase*12.7)-uv.y)));
  float skew=.215*timing+.076*line+.092*sin(phase*2.25)
      +splice*(4.4*line-2.6)+roll*(8.1+2.9*timing);
  skew+=generation*(.46*timing+.145*line+.125*sin(phase*4.23));
  skew+=copy*(1.71*timing+line*.33);
  // A stretched length near the edge of the reel momentarily pulls
  // a narrow band out of lock. The capstan catches it within a second.
  float snag=0.;
  if(lp>0.){
    float sector=floor((seconds+5.)/12.3);
    float a=mod(seconds+5.,12.3)-7.*hash(vec2(sector,414.));
    float stop=smoothstep(.0,.13,a)*(1.-smoothstep(.16,.88,a));
    snag=stop*(1.-smoothstep(.004,.045,abs(uv.y-(.31+.47*hash(vec2(sector,19.5))-.31*a))));
    skew+=2.54*coloured(vec2(row*.011,phase*1.14))+1.01*sin(4.3*phase)
      +snag*(11.+9.*line)+splice*(21.*timing-.95);
  }
  vec2 head=uv+vec2(px.x*skew,0.);

  // Luminance low pass near 3 MHz on a 13.5 MHz clock. Fold adjacent
  // taps into linear interpolation. The small negative outer lobes
  // give ink and backlit edges a restrained analogue overshoot.
  float width=1.+.28*home+copy*.59;
  vec3 mid=tap(head,0.);
  vec3 inner=tap(head,-1.19*width)+tap(head,1.19*width);
  vec3 outer=tap(head,-3.35*width)+tap(head,3.35*width);
  float Y=dot((.412-.112*home)*mid+(.334+.033*home)*inner+(-.040+.023*home)*outer,weights);
  if(lp>0.)Y=mix(Y,dot(.58*mid+.32*tap(head,-5.7)+.10*tap(head,-11.2),weights),.29);
  // Colour under. Substantially less bandwidth than Y, delayed a little
  // by the two filters. Centre chroma sits exactly on code 128.
  float lag=1.47+.31*timing+generation*(.74+.68*timing);
  float spread=1.+.36*home+.9*copy;
  vec3 rgb=tap(head,-lag)*.202;
  rgb+=.179*(tap(head,-lag-2.*spread)+tap(head,-lag+2.*spread));
  rgb+=.123*(tap(head,-lag-4.*spread)+tap(head,-lag+4.*spread));
  rgb+=.067*(tap(head,-lag-6.*spread)+tap(head,-lag+6.*spread));
  rgb+=.030*(tap(head,-lag-8.*spread)+tap(head,-lag+8.*spread));
  vec2 chroma=(rgb.br-dot(rgb,weights))*vec2(.564,.713);
  if(generation>0.){
    // The displaced colour component is filtered on adjacent lines
    // before being laid back under Y. Keep it bi-directional at lamps.
    vec2 side=vec2(2.67*spread,.84)*px;
    float shift=textureLod(camera,head,0.).a*.466
      +.267*(textureLod(camera,head-side,0.).a+textureLod(camera,head+side,0.).a);
    float phaseError=coloured(vec2(row*.035,phase*1.14))*(.094+.24*copy);
    chroma+=vec2(.632,-.203)*(2.*shift-256./255.);
    chroma+=phaseError*vec2(-chroma.y,chroma.x);
    chroma*=(.796+.188*smoothstep(.11,.38,Y))*(1.-.3*min(copy,.77));
  }
  chroma*=(.961-.66*splice-.35*roll)*(1.-.68*smoothstep(.864,1.038,Y));
  // Line noise is horizontally correlated. Most of it is under a
  // luma code in a lit room. Chrominance meanders more slowly.
  vec2 seed=floor(gl_FragCoord.xy)+vec2(9.317,17.093)*stamp;
  float grain=hash(seed)+hash(seed+vec2(19.,5.))-1.;
  float hiss=coloured(seed*vec2(.47,.98));
  float dark=1.-smoothstep(.045,.427,Y);
  Y+=grain*(.008+.004*dark+splice*.157+roll*.195)+(.010+.004*dark)*hiss+.0055*line;
  vec2 air=gl_FragCoord.xy*vec2(.039,.35)+vec2(.97,.67)*phase*9.5;
  chroma+=vec2(.010,.008)*vec2(coloured(air),coloured(air+91.3))+.003*line;
  if(generation>0.){
    Y+=generation*((.007+.006*dark)*hiss+(.003+.006*dark)*grain+.003*line);
    vec2 noise=vec2(coloured(air*.4+31.),coloured(air*.6-17.));
    chroma+=(.012+.011*dark)*noise*(1.+copy);
  }
  if(lp>0.){
    float weak=snag+splice*.22;
    float burst=coloured(vec2(row*.0044,phase*1.11));
    float pulse=hash(vec2(row,stamp*1.17));
    float flaw=smoothstep(.997,1.,pulse)*max(0.,coloured(vec2(head.x*5.,stamp+row*2.)));
    Y+=.019*hiss+.013*grain+.015*line+.006*burst+.11*weak*hiss+flaw*.66;
    chroma*=1.-.64*weak;
    chroma+=vec2(.016,-.014)*burst+vec2(.018,.016)*vec2(coloured(air*.17+45.),coloured(air*.15+13.));
    if(remanence>0.){
      vec3 old=textureLod(memory,uv,0.).rgb;
      float hot=smoothstep(.53,1.,old.x);
      Y=mix(Y,old.x,remanence*(.17+.265*hot));
      chroma=mix(chroma,old.yz-vec2(128./255.),remanence*(.37+.133*hot));
    }
  }
  // The bottom of the signal briefly loses the pedestal as heads switch.
  Y*=1.-.47*splice*(.56+.86*line);
  fragColor=vec4(Y,chroma+128./255.,1.);
}`

const monitorFS=`#version 300 es
precision highp float;
uniform highp sampler2D present,previousField;
uniform float history;
in vec2 uv;
out vec4 fragColor;
void main(){
  vec3 fresh=texture(present,uv).rgb;
  vec3 prior=texture(previousField,uv).rgb;
  // Motion-adaptive transfer. Retain the current full-height aperture
  // wherever the fields disagree. Do not mix across a skipped exposure.
  float moving=smoothstep(.009,.058,abs(fresh.r-prior.r));
  vec3 yc=mix(fresh,prior,history*(1.-moving)*vec3(.39,.46,.46));
  float y=yc.x;
  vec2 chroma=yc.yz-vec2(128./255.);
  vec3 rgb=vec3(y+1.403*chroma.y,y-.344*chroma.x-.714*chroma.y,y+1.773*chroma.x);
  fragColor=vec4(rgb,1.);
}`

export function recorder(gl,program,vs,film){
  let network,meter,unavailable=false,priorLook,priorGain,priorSplit,priorTransfer,priorShutter
  const enabled=clean=>!unavailable&&filmStock(film,clean)!=='original'&&film.strength>0
  function changed(){
    return priorLook!==film?.look||priorGain!==film?.strength||priorSplit!==film?.split||priorTransfer!==film?.transfer||priorShutter!==film?.shutter
  }
  const sensor=program(vs,sensorFS),write=program(vs,recordFS),display=program(vs,monitorFS)
  const [camera,...tape]=Array.from({length:3},()=>({image:gl.createTexture(),buffer:gl.createFramebuffer()}))
  let cols=0,rows=0,last=-100,slot=0,history=0
  function unavailableStock(error){
    if(unavailable)return
    unavailable=true
    network=null
    console.warn('Tape Lab unavailable',error)
    film.onError?.()
  }
  function prepareStock(clean){
    // Submit only the processing stages selected for the opening field.
    // Tape Lab remains optional when a driver rejects a shader or MRT.
    const layers=[]
    if(enabled(clean)){
      try{
        network=makeFilm(gl,(a,b)=>{
          const layer=program(a,b,true)
          layers.push(layer)
          return layer
        },vs)
      }catch(error){unavailableStock(error)}
    }
    if(!clean&&film?.transfer==='potato')meter=newWell(gl,program,vs)
    return finish=>{
      try{if(!unavailable)layers.forEach(finish)}
      catch(error){unavailableStock(error)}
      if(unavailable)for(const layer of layers){
        if(layer.shaders)for(const shader of layer.shaders)gl.deleteShader(shader)
        gl.deleteProgram(layer.id)
      }
      layers.length=0
    }
  }
  function resize(w,h){
    const [width,height]=tapeSize(w,h)
    last=-100;slot=0
    if(width===cols&&height===rows)return
    gl.activeTexture(gl.TEXTURE12)
    cols=width;rows=height
    for(const store of [camera,...tape]){
      gl.bindTexture(gl.TEXTURE_2D,store.image)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,cols,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
      gl.bindFramebuffer(gl.FRAMEBUFFER,store.buffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,store.image,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Recorder buffer unavailable')
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,null)
  }
  function show(w,h){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
    gl.useProgram(display.id)
    gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,tape[slot].image)
    gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tape[1-slot].image)
    gl.uniform1i(display.present,12);gl.uniform1i(display.previousField,13)
    gl.uniform1f(display.history,history)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function repeated(t,w,h){
    if(changed()||last!==Math.floor(t/fieldTime))return false
    show(w,h)
    return true
  }
  function expose(w,h,frame,shot,previous){
    const {focus,dropOut,t}=frame
    const {clean}=shot
    const field=Math.floor(t/fieldTime)
    const dt=t-(previous?.t??t)
    const valid=previous&&previous.id===shot.id&&previous.clean===clean&&dt>0&&dt<.072
    let lod=0
    if(changed())last=-100
    priorLook=film?.look;priorGain=film?.strength;priorSplit=film?.split
    priorTransfer=film?.transfer;priorShutter=film?.shutter
    const generation=clean||priorTransfer==='direct'?0:priorTransfer==='copy'?1.61:priorTransfer==='potato'?2.29:1
    if(enabled(clean)){
      try{
        if(!network)network=makeFilm(gl,program,vs)
        lod=network(w,h,filmStock(film,clean)==='tungsten'?1:0)
      }catch(error){
        // Keep the walk and the recorder alive if a driver rejects MRT.
        unavailableStock(error)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.viewport(0,0,w,h)
    }
    if(generation>2){
      if(!meter)meter=newWell(gl,program,vs)
      meter(cols,rows)
    }
    gl.useProgram(sensor.id)
    gl.uniform1i(sensor.wells,generation>2?13:4)
    gl.uniform1f(sensor.seconds,t)
    // An unused sampler still needs a complete texture in WebGL.
    gl.uniform1i(sensor.corrA,enabled(clean)?15:4)
    gl.uniform1f(sensor.generation,generation)
    gl.uniform1f(sensor.grade,enabled(clean)?film.strength:0)
    gl.uniform1f(sensor.splitX,film?.split?.5:-1)
    gl.uniform1f(sensor.filmLod,lod)
    gl.uniform1i(sensor.ambient,6);gl.uniform1i(sensor.clean,clean?1:0)
    gl.uniform1i(sensor.depthTex,5);gl.uniform1i(sensor.base,4)
    gl.uniform2f(sensor.size,w,h);gl.uniform2f(sensor.gate,cols,rows)
    const motion=shutterMotion(frame,shot,priorShutter,generation)
    gl.uniform4f(sensor.spin,...motion.spin)
    gl.uniform2f(sensor.focal,...motion.scale)
    gl.uniform3f(sensor.advance,...motion.advance)
    gl.uniform1f(sensor.focus,focus)
    if(!clean){
      gl.bindFramebuffer(gl.FRAMEBUFFER,camera.buffer)
      gl.viewport(0,0,cols,rows)
    }
    gl.drawArrays(gl.TRIANGLES,0,3)
    if(clean){last=-100;return}
    slot=1-slot
    gl.bindFramebuffer(gl.FRAMEBUFFER,tape[slot].buffer)
    gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,camera.image)
    gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tape[1-slot].image)
    gl.useProgram(write.id)
    const carry=valid&&field>last&&field-last<=4&&Math.abs(shot.blackout-previous.blackout)<.011
    gl.uniform1i(write.memory,13)
    gl.uniform1f(write.remanence,carry&&generation>2?Math.pow(.68,field-last-1):0)
    gl.uniform1f(write.generation,generation)
    gl.uniform1i(write.camera,12);gl.uniform1f(write.seconds,t)
    gl.uniform1f(write.field,field);gl.uniform1f(write.dropOut,dropOut)
    gl.drawArrays(gl.TRIANGLES,0,3)
    history=valid&&field-last===1&&Math.abs(shot.blackout-previous.blackout)<.011?1:0
    last=field
    show(w,h)
  }
  const pyramid=clean=>!clean||enabled(clean)||shutterTime(film?.shutter,clean,1,0)>0
  return {resize,repeated,expose,enabled,pyramid,prepareStock}
}
