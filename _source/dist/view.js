import {tagPosition} from './bath-tag.js'
import {staging,stageBuffers,shaderTables} from './staging.js'
import {wheatFinish,napSample,broadloomFinish} from './paper.js'
import {classVS,classFS} from './class-skin.js'
import {rasterGain} from './enfilade-tube.js'
import {tableSetFinish} from './table-set-finish.js'
import {flangeFinish,acousticFinish,ceilingFinish} from './ceiling-finish.js'
import {flatFS,flatVS} from './enfilade-finish.js'
import {lotProgram,lotUpload} from './lot-view.js'
import {overflowFS} from './overflow-finish.js'
import {promenadeVS,promenadeFS} from './promenade-light.js'
import {cinemaVS,cinemaFS,portableFS} from './cinema-light.js'
import {readFilm} from './stock.js'
import {press,pressShader} from './press.js'
import {showroomVS,showroomFS} from './showroom.js'
import {mediaShader,mediaVS} from './media-deck.js'
import {pictureShader} from './picture-tube.js'
import {receiverShader} from './receiver.js'
import {plantShader} from './plants.js'
import {lampShader} from './lamps.js'
import {cloakVS,cloakFS} from './cloakroom.js'
import {recorder} from './tape.js'
import {silverPlan,silverTarget,silverFS,throughCamera} from './silver.js'
import {visibilityFS,ambientTarget} from './obscurance.js'
import {surveyVS,surveyFS} from './survey.js'
import {reflectionPlan,reflectiveFloor,varnishFS} from './varnish.js'
import {exposureWindow,monitorShot,officeAttention} from './exposure.js'
import {hasPrinting,finishSource} from './palette.js'
import {glassShader} from './gym-door.js'
import {banquetVS,banquetFS} from './banquet.js'
import {hearthFS} from './hearth.js'
import {salonVS,salonFS} from './salon.js'
import {mallVS,mallShader} from './mall-surface.js'
import {libraryVS,libraryShader} from './library-surface.js'
import {stacksVS,stacksFS} from './stacks-surface.js'
import {municipalShader} from './municipal.js'
import {civicVS} from './civic-service.js'
import {officeDyes,dyeFS} from './dyes.js'
import {specification,trimFS} from './interiors.js'
import {officeEquipmentShader} from './office.js'
import {formsShader} from './forms.js'
import {caseworkShader} from './casework.js'
import {seatingShader} from './chair.js'
import {contentsFS} from './contents.js'
import {bathroomShader} from './bathroom.js'
import {houseShader} from './house.js'
import {schoolLens} from './gym-lens.js'
import {learnerLens} from './learner-lens.js'
import {visibleRuns,lensPlanes} from './frustum.js'
import {flapsShader} from './flaps.js'
import {stationFS,terminalFS} from './station.js'
import {stationVS} from './gate.js'
import {apronFS} from './apron.js'
import {washerShader} from './washer.js'
import {terryFS} from './terry.js'
import {drumVS,drumFS} from './drum.js'
import {slingVS,shopFS} from './linen-shop.js'
import {laundryShader} from './laundry.js'
import {sortingShader,sortingMotion} from './post-finish.js'
import {hotelFS} from './hotel.js'
import {venueTimes} from './venue.js'
import {glasshouseVS,glasshouseFS} from './glasshouse.js'
import {bowlingVS,bowlingFS} from './bowling.js'
import {schoolFS,schoolVS} from './school.js'
import {poolVS,poolFS,poolWaterFS} from './pool-surfaces.js'
import {atriumShader} from './atrium.js'
import {rampShader} from './ramp.js'
const vs = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 textCoord;
layout(location=5) in float material;
layout(location=3) in vec3 energy;
layout(location=4) in vec4 banks;
uniform vec4 power,gameBall,tuckedChair,bathTag;
uniform float encounter,seconds;
uniform vec2 hatchSlide;
uniform vec3 story;
uniform vec3 splash,courtTime;
uniform vec3 eye,rt,up,forward;
uniform vec2 lens,jitter;
uniform float offset,phaseY,mirrorZ;
uniform vec3 contact;
uniform bool reflected,recording,backView;
uniform vec4 cabinet,aperture;
uniform vec2 glassAxis;
out vec3 P,N,L,local;
out vec2 uv;
flat out int kind;
void main(){
  vec3 coord=vec3(material,textCoord);
  local=point+vec3(0.,phaseY,0.);P=point+vec3(0.,offset,0.);N=norm;L=energy;uv=coord.yz;kind=int(coord.x+.1);
#ifdef NTW_WASH
  ${drumVS}
  ${slingVS}
#endif
#ifdef NTW_STATION
  ${stationVS}
#endif
#ifdef NTW_FREIGHT
  ${sortingMotion}
#endif
  if(kind==53){
    if(contact.z>0.&&distance(P.xy,contact.xy)<.36){
      // Door handle rotates about the end next to the spindle.
      float moment=contact.z;
      float push=(smoothstep(.0,.13,moment)-smoothstep(.23,.39,moment))
        +.83*(smoothstep(.47,.59,moment)-smoothstep(.71,.81,moment));
      // Rotate the shaft and escutcheon cap about the spindle, keeping
      // the moving lever cylindrical through both attempts.
      float side=sign(P.x-eye.x),a=-.37*push*side;
      vec2 pivot=vec2(contact.y-.076*side,.996);
      mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
      P.yz=pivot+turn*(P.yz-pivot);
      N.yz=turn*norm.yz;
    }
    kind=211;
  }else if(kind==54||kind==55){
    if(contact.z>0.){
      float a=contact.z;
      float dt=max(0.,a-.605);
      float swing=sin(21.*a)*exp(-3.41*a)+.77*sin(21.*dt)*exp(-3.37*dt);
      float lever=max(0.,1.112-P.z);
      P.x+=lever*swing*.51;
      P.z+=lever*swing*swing*.15;
    }
    kind=kind==55?31:43;
  }
  if(kind<=2){
    if(abs(norm.x)>.5)uv.x+=mod(phaseY,4.8);
    if(abs(norm.z)>.5)uv.y+=mod(phaseY,4.8);
  }
  // The worker has already traced the bank contributions through each
  // partition. Removing current changes the direct light and bounced spill.
  float current=clamp(1.-dot(banks,1.-power),0.,1.);
#ifdef NTW_OFFICE
  if(kind==752||kind==753){
    P.xy+=hatchSlide;
    kind=kind==752?745:747;
  }
  if(kind==725&&uv.x<-.5){
    // A few millimetres of movement under the air return. Both ends of
    // the cable stay fixed, including after rebasing a long recording.
    float u=clamp(-1.-uv.x,0.,1.),taut=4.*u*(1.-u),phase=6.283185*uv.y;
    float drift=sin(seconds*(2.94+.54*uv.y)+phase)+.315*sin(5.31*seconds-phase);
    P.xy+=vec2(.00161,.0045)*taut*drift;
    P.z+=.000114*taut*drift*drift;
  }
  if(current<.045&&(kind==720||kind==722||kind==726||kind==732||kind==734||kind==738)){
    kind+=1;
    L=vec3(.11,.104,.084);
  }else
#endif
  if(kind==6&&current<.045){
    kind=7;
    L=vec3(.11,.104,.084);
  }else L*=current;
  if(kind==61||kind==62){
    float openDoor=smoothstep(.82,1.94,encounter)*(1.-smoothstep(2.61,2.96,encounter));
    P.x+=(kind==61?-.225:.225)*openDoor;
    // Keep the leaf IDs. local follows the steel as the doors slide.
  }
  if(kind==114||kind==115){
    float y=point.y;
    float wave=.004*sin(y*3.93-2.59*seconds)+.0023*cos(y*5.12+3.03*seconds);
    float radius=distance(P.xy,splash.xy);
    float t=splash.z-radius*.84;
    if(t>0.)wave+=.009*sin(t*16.)*exp(-t*1.6-.32*radius);
    P.z+=wave;
    kind=kind==114?44:43;
  }
#ifdef NTW_POOLS
  ${poolVS}
#endif
  if(kind==74)P.z+=5.4*smoothstep(.04,2.81,encounter);
#ifdef NTW_AV
  ${mediaVS}
#endif
#ifdef NTW_GLASSHOUSE
  ${glasshouseVS}
#endif
#ifdef NTW_BOWLING
  ${bowlingVS}
#endif
#ifdef NTW_GYM
  ${schoolVS}
#endif
#ifdef NTW_CINEMA
  ${cinemaVS}
#endif
#ifdef NTW_SHOWROOM
  ${showroomVS}
#endif
#ifdef NTW_SURVEY
  ${surveyVS}
#endif
#ifdef NTW_CLOAK
  ${cloakVS}
#endif
#ifdef NTW_BANQUET
  ${banquetVS}
#endif
#ifdef NTW_FLAT
  ${flatVS}
#endif
#ifdef NTW_SALON
  ${salonVS}
#endif
#ifdef NTW_CLASSES
  ${classVS}
#endif
#ifdef NTW_REGISTRY
  ${civicVS}
#endif
#ifdef NTW_LIBRARY
  ${libraryVS}
#endif
#ifdef NTW_STACKS
  ${stacksVS}
#endif
#ifdef NTW_PROMENADE
  ${promenadeVS}
#endif
#ifdef NTW_MALL
  ${mallVS}
#endif
  if(tuckedChair.w>0.&&kind>2&&point.z<.96&&distance(point.xy,tuckedChair.xy)<.82)P.xy+=tuckedChair.zw;
  vec3 ray=P-eye;
  if(reflected)ray.z=mirrorZ-P.z-eye.z;
  if(backView)ray.xy-=2.*dot(P.xy-cabinet.xy,glassAxis)*glassAxis;
  float d=dot(ray,forward);
  gl_Position=vec4(dot(ray,rt)*lens.x,dot(ray,up)*lens.y,d*1.00004-.080002,d);
  if(!recording)gl_Position.xy+=d*jitter;
  if(backView)gl_Position.xy=(gl_Position.xy-d*aperture.xy)*aperture.zw;
}`
// Keep material branches shallow. Giant if/else chains in a single
// fragment shader can exceed the compiler's nesting limit on GLES.
function surfaces(...groups){
  return groups.map(src=>src.replace(/^\s*}else if/,'if')+'\n  }').join('\n  ')
}
const fs=`#version 300 es
precision highp float;
in vec3 P,N,L,local;
in vec2 uv;
flat in int kind;
uniform sampler2D wallpaper,carpet,ceiling,wear,patina,mirrorMap,monitorMap,plaster,crt,diffuser,glyphAtlas,brocade;
uniform bool recording;
uniform vec3 signalShadow;
uniform bool reflected,backView;
uniform vec4 cabinet,aperture;
uniform vec2 glassAxis;
uniform sampler2D cabinetMap;
uniform sampler2D printed;
uniform vec4 pane;
uniform float mirrorZ,coatAmount;
uniform vec2 viewport;
uniform vec4 tubes[6];
uniform int bulbCount;
uniform vec3 tones[6],bulbSize[6];
uniform float seconds,exposure,blackout,encounter;
uniform vec3 eye,rt,up,forward;
uniform vec2 lens;
uniform vec4 shade,rampEvent,gameBall,imprint;
uniform sampler2D bedMap,bedDepth;
uniform bool bath;
uniform float underTime;
uniform vec3 story;
uniform vec4 guest,finishBand,upkeep;
uniform vec4 wallDye,railDye,floorDye;
uniform vec3 stock;
uniform vec3 splash,courtTime;
out vec4 outColor;
float line(float v,float w){
  // Integrate a stripe over the footprint. A subpixel stripe must lose
  // energy as the image recedes, even if its centre falls on a pixel.
  float r=max(fwidth(v)*.553,.00012);
  return clamp((min(w,v+r)-max(-w,v-r))/(2.*r),0.,1.);
}
float edge(vec2 a){return min(a.x,a.y);}
float sqr(float x){return x*x;}
vec3 tex(sampler2D t,vec2 p){return texture(t,p,-.08).rgb;}
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1077,.1089,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
#ifdef NTW_OFFICE
${napSample}
#endif
// Record a single material lobe. Evaluate the area lights once after
// shading. The desktop and mobile drivers otherwise inline the loop
// at each site, including every finish on an object outside this shot.
vec4 lobe=vec4(0.);
float polished=0.;
float lobeGain=0.;
vec3 lobeTint=vec3(1.);
void highlight(vec3 ray,float rough,float amount){
 lobe=vec4(ray,rough);
 lobeGain=amount;
}
// Evaluate the highlights of the six nearest actual light fittings.
// Test the reflected ray against each area, with a lobe that grows with distance.
vec3 sheen(vec3 ray,float rough){
 vec3 result=vec3(0.);
 for(int i=0;i<bulbCount;i++){
   vec3 dir=tubes[i].xyz-P;
   float t=dot(dir,ray);
   vec3 diff=abs(ray*t-dir);
   diff=max(vec3(0.),diff-bulbSize[i]);
   float sigma=.035+rough*max(.1,t);
   float b=dot(diff,diff)/(sigma*sigma);
   float fall=smoothstep(.03,.25,t)/((1.+b)*(1.+b)*(1.+sigma*sigma*4.8));
   result+=fall*tones[i]*tubes[i].w;
 }
 return result;
}
void main(){
  if(reflected&&(kind==24||kind==269||kind==270||P.z<mirrorZ*.5+.002))discard;
  if(backView&&((kind==116&&uv.x<3.5&&fract(pane.w)<.1)||kind==118||kind==24||kind==329||kind==880||kind==262||kind==310||dot(P.xy-cabinet.xy,glassAxis)<=.003))discard;
  vec3 n=normalize(N),e=eye-P;
  if(backView)e.xy-=2.*dot(eye.xy-cabinet.xy,glassAxis)*glassAxis;
  if(reflected)e.z=mirrorZ-eye.z-P.z;
  float dist=length(e);vec3 v=e/dist;float facing=min(1.,abs(dot(n,v)));
  vec3 c=vec3(.8);
  vec2 u=uv;
  vec2 box=abs(uv-.5);
  vec2 plane=abs(n.z)>.7?local.xy:vec2(local.x+local.y,P.z);
  vec3 dirt=tex(wear,plane*.14+vec2(.46,.228));
  float soil=1.-upkeep.x;
  float abrasion=upkeep.z;
  float muck=min(1.,clamp(1.24-dirt.g*1.99,0.,1.)*soil*1.76);
  vec3 finish=tex(patina,plane*.311+vec2(.17,.135));
  finish.r*=min(1.27,soil*1.33+.36*abrasion);
  float nearEdge=min(P.z,2.76-P.z);
  float lower=1.-smoothstep(.0,.48,P.z);
  float hum=.994+.005*sin(113.*seconds+floor(P.x*.3));
  vec3 irradiance=L,spec=vec3(0.);
  float flash=0.;
  if(rampEvent.z==0.&&encounter>=.18&&encounter<3.36){
    float age=mod(encounter-.18,1.2);
    flash=smoothstep(.0,.115,age)*(1.-smoothstep(.225,.52,age));
  }
  // The door aperture and its projected patch use one occlusion field.
  // Distances are in room coordinates, including when looking back.
  float gap=0.;
  if(kind==26||kind==96||kind==216){
    float outwards=(guest.x-P.x)*guest.z-.09;
    float along=P.y-guest.y;
    float penumbra=.012+.083*max(0.,outwards);
    float slit=1.-smoothstep(.48-penumbra,.5+penumbra,abs(along));
    float a=encounter;
    float stepA=smoothstep(.55,1.71,a);
    float stepB=smoothstep(1.43,2.14,a);
    float shadowA=1.-smoothstep(.05,.101+penumbra,abs(along-(-.72+.57*stepA)));
    float shadowB=1.-smoothstep(.049,.116+penumbra,abs(along-(.8-.67*stepB)));
    float switchOff=1.-smoothstep(2.56,2.68,a);
    gap=slit*(1.-.979*max(shadowA,shadowB))*switchOff*step(-.006,outwards)*abs(guest.z);
    gap*=exp(-max(0.,outwards)*3.94);
  }
  float coverage=1.;
  // Keep the material groups shallow. A long else-if ladder can overflow
  // a driver compiler's nesting limit even when the GLSL program links.
  if(kind==129){
    // Full coverage at reading distance, signed edge distance in closeup.
    // The alpha pass keeps transparent corners out of contact shadows.
    vec2 sampleInk=texture(glyphAtlas,uv).rg;
    float pen=max(fwidth(sampleInk.g)*.55,.006);
    float footprint=length(fwidth(uv)*vec2(textureSize(glyphAtlas,0)));
    coverage=mix(smoothstep(.5-pen,.5+pen,sampleInk.g),sampleInk.r,smoothstep(.5,1.8,footprint));
    c=vec3(.983+.035*finish.g);
#ifdef NTW_OFFICE
  }else if(kind==0){
    float seed=abs(n.x)>.7?P.x:local.y;
    if(abs(n.z)>.5){c=tex(ceiling,uv/4.8)*.89;}
    else {
      ${wheatFinish}
      float age=tex(patina,vec2(plane.x*.116+seed*.036,plane.y*.216+seed*.195)).r;
      // Measure tide marks above the local basement landing. The
      // absolute zero used to smear the bottom texel down the whole wall.
      float wallZ=P.z-(story.z==2.||story.z==3.?gameBall.z:0.);
      float foot=1.-smoothstep(.0,.48,wallZ);
      float leak=clamp(.19+foot*1.1+smoothstep(1.47,2.74,P.z)*.84,0.,1.16);
      float damp=clamp(age*.82+finish.r*.36,0.,1.)*leak*(.36*upkeep.y+1.06*soil);
      c*=vec3(1.+.037*upkeep.y,1.023-.06*upkeep.y,1.071-.222*upkeep.y);
      c*=1.-damp*vec3(.55,.65,.79);
      c*=1.+.117*(finish.b-.5)-.22*line(wallZ-.127,.007);
      vec2 ridge=emboss+vec2(.058*(finish.b-.5)+.086*side*sign(lift),.052*(finish.g-.5));
      vec3 bump=normalize(n-vec3(abs(n.yx)*ridge.x,ridge.y));
      float bloom=.028+.041*smoothstep(.57,.74,ink)+.048*sqr(1.-facing);
      highlight(reflect(-v,bump),.171+.059*abrasion,bloom*smoothstep(.05,.4,L.g));
      c*=1.+.12*(tex(patina,plane*vec2(.87,.037)).g-.5);
      float stain=muck*smoothstep(.03,.61,muck)*(.47+foot*.86+smoothstep(2.07,2.71,P.z)*.59);
      c*=1.-stain*vec3(.4,.65,.82);
      c*=1.-.25*exp(-abs(wallZ-.108)*13.)-.39*exp(-abs(P.z-2.755)*10.)-.046*foot;
      // Stretch the plaster blemishes across one storey. Vary their
      // alignment independently of the paper. Darken a band of exposed
      // glue at the torn edges. Fade the ink where the backing is bare.
      vec2 surface=vec2(plane.x*.161+fract(seed*.315),clamp(1.-abs(wallZ-.119)/2.63,.023,.953));
      surface.y+=.072*(finish.g-.5)*sin(surface.y*3.14);
      vec2 sd=dFdx(surface),td=dFdy(surface);
      surface.x=.045+.91*(1.-abs(2.*fract(surface.x*.5)-1.));
      vec3 salt=textureGrad(plaster,surface,sd,td).rgb;
      float damage=clamp((.88-salt.g)*2.1,0.,1.);
      float gone=smoothstep(.35,.8,damage);
      float scale=(.76+.24*sin(seed*3.3))*min(1.,1.69*abrasion);
      c*=1.-vec3(.42,.51,.66)*damage*scale;
      c=mix(c,salt*vec3(.618,.544,.471),gone*scale);
      c*=1.+.38*(salt.g-.861)*scale;
      float scratch=tex(patina,vec2(plane.x*.51,plane.y*2.7)).r;
      c*=1.-.48*abrasion*scratch*lower;
      c*=1.-.081*pow(abs(dot(n.xy,v.xy)),2.)*smoothstep(.56,1.05,L.g);
      c+=.045*(1.-facing)*vec3(.99,.88,.62);
    }
  }else if(kind==1){
    ${broadloomFinish}
    rug*=1.+.89*(rug.g-.493)+.98*(fibre.r-.59);
    rug=max(rug,vec3(.033));
    vec3 fibres=tex(patina,uv*vec2(.59,.51));
    vec3 stain=tex(patina,plane*vec2(.113,.097)+.216);
    float wearLevel=mix(.525,tex(wear,uv*.575).r,min(1.,abrasion*1.38));
    float nap=(stain.g-.5)*.51+.27*(fibres.g-.5)+.24*(finish.g-.5);
    stain.r*=1.43*soil;
    float tracks=smoothstep(.108,.29,stain.r+.13*finish.r);
    float pressed=1.-.18*tracks;
    c=rug*vec3(.585,.558,.481)*(.79+wearLevel*.538);
    // Opposing nap on adjacent broadloom rolls.
    float run=uv.x*.416667+.17+.003*(fibres.b-.5);
    float seam=abs(fract(run)-.5);
    c*=1.+.053*(step(.5,fract(.5*run+.25))-.5)*v.y-.15*line(seam,.00125);
    c*=1.-vec3(.36,.43,.45)*muck;
    c*=1.-vec3(.58,.65,.71)*stain.r;
    c*=1.+nap*(.62+.37*v.y)+.17*(fibres.b-.5);
    c+=pressed*(.083+.075*nap)*sqr(1.-facing)*vec3(1.,.959,.83);
    float tide=stain.r*(.75+.42*finish.b);
    highlight(reflect(-v,n),.153,tide*.137);
#endif
  }else if(kind==2||kind==730||kind==737){
    ${acousticFinish}
#ifdef NTW_OFFICE
  }else if(kind==38){
    float rubbed=tex(patina,vec2(.612*plane.x,local.z*1.94)).r;
    float dent=smoothstep(.42,.91,finish.g+rubbed*.5);
    c=vec3(.661,.55,.31)*(.98+.37*(finish.b-.5)-.53*dent);
    c+=vec3(.084,.065,.028)*smoothstep(.16,.47,uv.x)*(1.-smoothstep(.52,.92,uv.x));
    c*=1.-.57*lower;
    highlight(reflect(-v,n),.186,.03);
#endif
  }else if(kind==39||kind==729){
    ${flangeFinish}
  }else if(kind==3||kind==4){
    c=kind==3?vec3(.108,.077,.047):vec3(.22,.172,.12);
    vec2 lumber=vec2(plane.x*.25,plane.y*3.);
    vec3 scratch=tex(patina,lumber);
    c*=.48+dirt.r+.27*scratch.g;
    c*=1.-.25*line(P.z-.023,.004);
    c+=vec3(.063,.043,.018)*smoothstep(.69,.94,scratch.b)*smoothstep(.41,.69,finish.g);
    highlight(reflect(-v,n),.15,.037);
    c*=.66+.48*smoothstep(0.,.079,P.z);
    c*=1.+.62*line(P.z-.1,.002);
    if(abs(n.z)>.9)c*=1.8;
  }else if(kind==5){
    float h=edge(.5-box);c=vec3(.66,.612,.486)*(.38+.65*smoothstep(.01,.055,h));
    c*=.67+.26*finish.g+.22*finish.b;
    float screw=length((uv-.5)*vec2(.72,1.));
    c+=.22*line(screw-.025,.01);
    c*=1.-.82*(1.-smoothstep(.012,.025,screw));
    vec2 t=vec2(uv.x-.5,mod(uv.y,.5)-.25);
    if(length(t*vec2(.8,1.))<.2)c*=.74;
    if(abs(t.y-.021)<.069&&abs(abs(t.x)-.086)<.024||length(t-vec2(0,-.116))<.042)c*=.06;
  }else if(kind>=6&&kind<=9){
    vec2 p=box*vec2(1.174,.578);
    float rim=edge(vec2(.587,.289)-p),outer=smoothstep(.021,.026,rim);
    c=vec3(.178,.152,.113)*(1.+2.54*line(rim-.015,.006));
    if(kind==6||kind==7){
      vec2 lensUV=uv;
      float index=hash(floor(local.xy-uv*vec2(1.174,.578)+.01));
      if(index<.5)lensUV.x=1.-lensUV.x;
      if(index>.77)lensUV.y=1.-lensUV.y;
      vec3 lens=tex(diffuser,lensUV);
      float fw=clamp(fwidth(rim)*.47,.0006,.036);
      float lit=smoothstep(.018-fw,.018+fw,rim);
      vec3 flange=vec3(.195,.183,.148)*(.31+lens.g+.29*finish.b);
      if(kind==6){
        float age=tex(patina,plane*.62).r;
        float dim=1.-.43*age*soil-.65*upkeep.y*smoothstep(.74,.96,index)*smoothstep(.59,.76,uv.y);
        vec3 t=pow(lens,vec3(3.43))*vec3(4.18,4.02,5.51);
        t*=dim*(.77+.47*facing)*(.68+.32*smoothstep(.012,.124,rim));
        c=mix(flange,t,lit);

      }else{
        c=mix(flange,.063+.344*lens,lit)*(.83+.27*finish.g);
        highlight(reflect(-v,n),.165,.064);
      }
    }
    else if(kind==8){
      float m=max(p.x,p.y),q=fract(m*31.);
      c=m>.284?vec3(.54,.51,.404):vec3(.52,.48,.385)*(.14+.97*smoothstep(.0,.8,q));
      if(m<.044)c*=.1;
    }else{
      c=mix(c,vec3(.007,.0065,.005)*(1.+7.*line(fract(uv.x*4.+v.x*.33)-.5,.036)),outer);
    }
  }
#ifdef NTW_OFFICE
  ${surfaces(seatingShader,caseworkShader)}
#endif
  if(kind==11){
    vec3 r=reflect(-v,n);
    float gloss=.027+.031*finish.g+.063*finish.r;
    c=mix(vec3(.12,.088,.06),vec3(.51,.488,.424),smoothstep(.21,.415,r.z));
    c*=.38+.58*smoothstep(-.167,.126,r.z)+.68*smoothstep(.72,.93,r.z);
    float brush=tex(wear,vec2(uv.x*3.,uv.y*.73)).g;
    c+=vec3(.29)*pow(abs(r.x),17.)+vec3(.61)*pow(max(0.,r.z),16.);
    c*=.81+.47*brush;
    gloss*=.93+.37*brush;
    c*=.47+smoothstep(0.,.34,P.z)*.64;
    highlight(r,gloss,2.31*smoothstep(.013,.52,L.g+.16));
  }else if(kind==12)c=vec3(.017,.014,.01);
  else if(kind==13)c=vec3(.104,.062,.024);
  else if(kind==14){
    c=vec3(.155,.081,.036)*(.27+tex(wear,uv*vec2(5.,.66)).r);
    if(uv.y<.006)c=vec3(8.,4.,.94)*(.57+.43*smoothstep(-.4,.4,sin(seconds*1.73+uv.x*3.5)));
  }
  if(kind==46){
    float angle=uv.x*6.2831853;
    float folds=uv.x*64.;
    float weave=tex(carpet,uv*vec2(4.3,1.42)).g;
    float scallop=.5+.5*cos(folds*6.283);
    float lit=1.-.53*pow(abs(uv.y-.48)*1.84,1.33);
    lit*=.75+.32*scallop-.063*sin(12.566*folds);
    lit*=.62+.77*weave+.084*finish.b-.097*finish.r;
    lit*=.81+.21*smoothstep(.0,.071,.5-box.y);
    c=vec3(.88,.81,.65)*lit;
    c+=.052*sin(angle*3.1+uv.y);
#ifdef NTW_OFFICE
  }else if(kind==52){
    // Backlit wired glass. Fade the diamond wire into its mean density
    // below the tape resolution so it cannot produce travelling moire.
    vec2 grid=vec2(plane.x+P.z,plane.x-P.z)*27.3;
    vec2 pix=fwidth(grid);
    vec2 wire=1.-smoothstep(vec2(.019),.025+.79*pix,abs(fract(grid)-.5));
    wire=mix(wire,vec2(.045),smoothstep(vec2(.055),vec2(.54),pix));
    float border=smoothstep(.0,.058,edge(.5-box));
    float haze=tex(plaster,plane*1.47).r;
    float lamp=1.-smoothstep(.0,1.08,length((uv-vec2(.67,.87))*vec2(.59,1.11)));
    c=vec3(.39+.59*lamp+.113*haze+.071*finish.b-.137*muck);
    c*=(.46+.54*border)*(1.-.33*max(wire.x,wire.y));
    highlight(reflect(-v,n),.192+.075*finish.r,.015);
  }else if(kind==47){
    vec2 disc=2.*(uv-.5);
    float r=length(disc);
    float blade=sin(5.*atan(disc.y,disc.x)-seconds*11.37+3.1*r*r);
    float soft=.07+min(.83,fwidth(blade));
    float slit=smoothstep(.04-soft,.04+soft,blade)*(1.-smoothstep(.88,.96,r))*smoothstep(.19,.28,r);
    c=vec3(.011+.034*finish.g+.58*slit*(.8+.41*finish.b));
    c*=1.-smoothstep(.95,.998,r);
  }else if(kind==50){
    ${portableFS}
  }else if(kind==51){
    float onAir=step(0.,story.x)*(1.-step(1.05,mod(story.x,3.)));
    c=vec3(.032+2.71*onAir);
  }else if(kind==45){
    vec3 absPanel=tex(crt,uv);
    c=pow(absPanel,vec3(1.88))*1.36;
    highlight(reflect(-v,n),.092+.101*finish.r,(.016+.044*finish.g));
#endif
  }else if(kind==42){
    vec3 scar=tex(plaster,vec2(plane.x*.83+P.z*.16,.91-uv.y*.327));
    float wearMark=smoothstep(.29,.64,.78-scar.g+finish.r*.27);
    float chipped=wearMark*(.48+.52*finish.g);
    c=vec3(.73+.32*finish.b+.21*finish.g-.17*finish.r);
    c=mix(c,vec3(1.31,.91,.47),chipped);
    vec3 r=reflect(-v,n);
    highlight(r,.067+.067*finish.r,(.13+.073*finish.g+.29*chipped));
    spec+=vec3(.058,.046,.024)*pow(1.-facing,3.)*smoothstep(.02,.14,L.g);
  }else if(kind==43){
    vec3 r=reflect(-v,n);
    float lines=tex(wear,vec2(uv.x*3.,uv.y*.27)).g;
    float gloss=.082+.076*finish.g+.055*lines;
    float low=1.-smoothstep(-.19,.13,r.z);
    c=mix(vec3(.39,.396,.384),vec3(.119,.112,.099),low);
    c*=.47+.52*finish.b+.34*lines+.38*smoothstep(.17,.57,r.z);
    highlight(r,gloss,(.76+.74*lines)*smoothstep(.012,.21,L.g+.08));
    spec+=vec3(.044,.045,.04)*pow(1.-facing,3.)*(1.-.45*low);
  }else if(kind==44){
    // Project the cool cab aperture onto the warm tiled sill and floor.
    if(story.z==2.){
      float opening=smoothstep(.82,1.94,encounter)*(1.-smoothstep(2.61,2.96,encounter));
      vec2 p=vec2(P.x-gameBall.x,gameBall.y-P.y);
      float side=abs(p.x)-opening*.225*(1.+p.y*.65);
      float spread=.024+.19*max(0.,p.y);
      float beam=(1.-smoothstep(-spread,spread,side))*opening*step(.0,p.y);
      irradiance+=vec3(.13,.41,.42)*beam*exp(-1.54*p.y);
    }
    float mortar=1.-smoothstep(.0,.034,edge(.5-box));
    c=vec3(.895+.205*finish.b-.23*finish.r-.25*mortar);
    highlight(reflect(-v,n),.084+.071*finish.r,.137*smoothstep(.02,.13,L.g));
  ${contentsFS}
  }
  if(kind==20){
    float edgeLight=1.-smoothstep(.0,.017,edge(.5-box));
    float tooth=.167*(finish.b-.5)+.081*(finish.g-.5);
    c=vec3(.851+.21*dirt.g+tooth+.18*edgeLight);
    c*=.91+.135*max(n.z,0.)+.058*dot(n.xy,vec2(.6,-.4));
    highlight(reflect(-v,n),.176,.059*smoothstep(.02,.16,L.g));
  }else if(kind==28){
    c=vec3(.59,.55,.49)*(.86+.27*finish.g);
    highlight(reflect(-v,n),.094,.072);
  }else if(kind==29){
    // Worn stained wood, with pores along the grain and polished edges.
    vec2 q=vec2(plane.x*1.41,plane.y*.181);
    q.x+=.029*sin(plane.y*1.41+sin(plane.x*4.))+.067*finish.g;
    vec3 veneer=tex(patina,q);
    float varnish=.83+.36*veneer.g+.19*veneer.b-.25*veneer.r;
    float oak=sin(q.x*173.+veneer.g*3.14+veneer.b*.77);
    float split=1.-smoothstep(.0,.28,abs(oak-.43));
    float pores=tex(carpet,q*vec2(.48,.035)).g;
    c=vec3(varnish)*(1.-.17*finish.r)*(.594+.79*pores-.096*split+.061*oak);
    c+=.26*line(edge(.5-box)-.008,.007);
    highlight(reflect(-v,n),.11+.088*veneer.r,.11);
  }else if(kind==30){
    vec3 fabric=tex(patina,plane*.923);
    vec3 weave=tex(carpet,plane*1.47);
    c=vec3(.51+.22*fabric.b+.19*fabric.g-.43*fabric.r+.682*weave.g);
    c*=.74+.28*smoothstep(.0,.073,edge(.5-box));
    c+=.18*pow(1.-facing,3.);
  }else if(kind==31){
    c=vec3(.81+.29*finish.b);
    vec3 ray=reflect(-v,n);
    lobeTint=vec3(1.,.818,.49);
    highlight(ray,.066,.716);
    spec=lobeTint*(.11*pow(abs(ray.z),4.));
  }else if(kind==32){
    // Night glazing reflects the practical lights inside the lounge.
    vec3 ray=reflect(-v,n);
    c=vec3(.82+.21*finish.g);
    highlight(ray,.042,.17+.37*pow(1.-facing,3.));
    spec=vec3(.008*finish.b);
#ifdef NTW_OFFICE
  }else if(kind==34){
    c=mix(vec3(.71,.61,.41),vec3(.276,.18,.094),smoothstep(.025,.076,u.x));
    c*=.81+.41*finish.b-.37*finish.r;
    c*=1.-.74*smoothstep(.54,.91,u.x);
  }else if(kind==35){
    c=vec3(.776,.682,.477)*(.776+.44*finish.g+.22*finish.b);
    c+=.126*line(uv.x-.94,.054);
    c*=.56+.44*smoothstep(.014,.22,uv.x);
  }else if(kind==61||kind==62){
    // Satin stainless over a slightly bowed panel. The jamb and the
    // unpolished kick strip reflect a wider, duller strip of the landing.
    float h=P.z-gameBall.z;
    float x=abs(local.x-gameBall.x);
    vec2 sheet=vec2(local.x,h);
    vec3 grain=tex(wear,sheet*vec2(4.7,.16));
    float swipe=tex(patina,sheet*vec2(.73,.88)).r;
    float scuff=smoothstep(.22,.62,swipe+.09*grain.r)*(1.-smoothstep(.0,.58,abs(h-1.11)));
    float bow=.056*sin(x*6.7+.35*h)+.025*(grain.g-.51);
    vec3 refl=reflect(-v,normalize(n+vec3(bow*sign(local.x-gameBall.x),0.,.013*sin(h*9.))));
    float view=local.x-gameBall.x+refl.x*1.72;
    float shaft=.53*exp(-abs(view+.63)*2.8)+.39*exp(-abs(view-.94)*2.3);
    float head=exp(-abs(h-2.52)*2.35);
    float edgeShade=smoothstep(.0,.09,x)*(1.-.39*smoothstep(.59,.79,x));
    float kick=1.-smoothstep(.265,.31,h);
    c=mix(vec3(.54,.55,.57),vec3(.85,.89,.92),edgeShade);
    c*=.81+.34*grain.g-.27*scuff+.09*sin(2.94*h);
    c*=1.-.52*exp(-h*6.)-.21*kick;
    float sheenMask=smoothstep(.012,.13,L.g)*(.53+.47*edgeShade)*(1.-.48*scuff);
    spec=(vec3(.074,.084,.085)*shaft+vec3(.22,.123,.039)*head)*sheenMask;
    highlight(refl,.142+.081*grain.g,.31*sheenMask);
    spec+=vec3(.028,.057,.061)*exp(-x*39.)*smoothstep(.81,1.91,encounter)*(1.-smoothstep(2.59,2.95,encounter));
#endif
  }
  if(kind==40){
    // Powder coated steel, worn through along the rolled shelf lips.
    vec3 scab=tex(plaster,vec2(plane.x*1.78,1.-uv.y*.57));
    float chip=smoothstep(.28,.65,.86-scab.g+.22*finish.r);
    float buff=smoothstep(.74,.97,abs(n.z));
    c=vec3(.65+.38*buff+.24*finish.b+.21*finish.g-.37*finish.r);
    c+=chip*vec3(.46,.29,.135);
    highlight(reflect(-v,n),.064+.052*finish.g,(.127+.27*chip));
  }else if(kind==41){
    float lip=edge(.5-box);
    float f=.82+.17*sin(uv.y*6.28-1.57);
    c=vec3(.94,.864,.72)*f*(.36+.7*smoothstep(.0,.081,lip));
    c*=.93+.09*finish.b+.043*sin(uv.x*111.);
#ifdef NTW_OFFICE
  }else if(kind==33){
    // Pressure-moulded monitor casing.
    float rim=1.-smoothstep(.0,.015,edge(.5-box));
    vec3 rubbed=tex(plaster,vec2(plane.x,1.-uv.y*.64));
    c=vec3(.85+.26*finish.b-.32*finish.r+.2*rim)*(.53+.55*rubbed);
    c*=1.-.23*line(uv.y-.012,.009);
    c*=.78+.22*smoothstep(.0,.066,uv.y);
    highlight(reflect(-v,n),.143,.038);
  }else if(kind==111||kind==112||kind==113){
    // Button goes out at the first gong. The car runs DOWN after the
    // up call. A fraction of dark glass remains on unpowered segments.
    float change=smoothstep(4.99,5.08,encounter)*story.x;
    float lamp=kind==113?1.-smoothstep(.085,.19,encounter):kind==111?1.-change:change;
    c=vec3(.012+1.12*lamp);
    spec=vec3(.017,.014,.01)*(1.-lamp);
#endif
  }else if(kind==21){
    c=vec3(1.13);
    if(L.b>L.r*1.6||L.g>L.r*2.35)c*=.978+.022*sin(181.*P.z+seconds*4.5);
#ifdef NTW_OFFICE
  }else if(kind==27||kind==63){
    // A separate view of a real corridor, through bowed cathode ray glass.
    vec2 k=(uv-.5);
    float t=seconds,field=floor(t*30.);
    float rf=hash(floor(k*vec2(178.,134.))+field);
    float roll=fract(uv.y-t*.61);
    float fly=hash(vec2(floor(uv.y*137.),field))-.5;
    float bend=dot(k,k);
    vec2 scan=k*(1.+.179*bend)+.5;
    scan.x+=.003*sin(k.y*36.+t*19.)+.0038*fly;
    vec2 tubeCorner=abs(scan-.5)-.429;
    float lit=1.-smoothstep(.063,.082,length(max(tubeCorner,vec2(0.))));
    vec3 incoming=texture(monitorMap,clamp(scan,vec2(.004),vec2(.996))).rgb;
    float luma=dot(incoming,vec3(.3,.59,.11));
    float signal=.025+1.23*luma*luma+.086*rf+.114*line(roll-.5,.04);
    signal*=.88+.12*sin(813.*uv.y+field)*(1.-smoothstep(.003,.011,fwidth(uv.y)));
    signal*=.97+.1*fly;
    if(kind==63){
      float burst=smoothstep(2.52,2.71,encounter)*(1.-smoothstep(3.08,3.54,encounter));
      signal=mix(signal,.021+.78*rf,burst);
      if(encounter>3.54)signal=.029+.014*rf;
    }
    if(story.z<-.5){
      signal*=1.33;
      if(encounter>2.66&&encounter<2.82)signal=.065+rf*.43;
      if(encounter>=2.82)signal=.01+.018*rf;
    }
    if(story.z<-.5&&story.x>=0.){
      // A sequence of failed channel changes before the receiver
      // locks onto the room. One last burst eats the returning picture.
      float a=story.x;
      float burst=min(min(abs(a-.04),abs(a-.71)),min(abs(a-1.56),abs(a-3.68)));
      float vlock=abs(fract(uv.y+1.23*a)-.5);
      signal+=.337*(1.-smoothstep(.0,.121,vlock))*(1.-smoothstep(1.48,1.81,a));
      signal=mix(signal,.047+.83*rf,1.-smoothstep(.047,.23,burst));
      if(a>3.74)signal*=1.-smoothstep(3.74,4.06,a);
    }
    if(story.z==1.&&t>14.45&&t<14.77)signal=rf;
    if(story.z==1.&&t>=14.77&&t<29.)signal=.013+.026*dirt.r;
    vec2 sampleUV=vec2(626.,530.)/1254.+k*vec2(.788,-.622);
    vec3 silver=tex(crt,sampleUV);
    vec3 ray=reflect(-v,n);
    float fresnel=.054+.61*pow(1.-facing,4.);
    float shadow=1.-smoothstep(.85,1.,pow(abs(k.x*2.),10.)+pow(abs(k.y*2.),10.));
    float surround=.024+.14*smoothstep(-.32,.61,ray.z);
    c=vec3(signal*lit*(1.-bend*.84)*shadow)+.017;
    c+=silver*silver*(.8+1.6*fresnel);
    spec=vec3(.95,.926,.858)*fresnel*surround;
    highlight(ray,.038+.026*finish.g,.14+fresnel);
    spec+=vec3(.013,.012,.01)*smoothstep(.31,.43,ray.z)*shadow;
#endif
#ifdef NTW_STATION
  ${flapsShader}
#endif
  }
#ifdef NTW_STATION
  ${surfaces(stationFS,terminalFS,apronFS)}
#endif
  ${surfaces(glassShader)}
#ifdef NTW_LAMPS
  ${surfaces(lampShader)}
#endif
#ifdef NTW_PLANTS
  ${surfaces(plantShader)}
#endif
#ifdef NTW_AV
  ${surfaces(pictureShader,receiverShader,mediaShader)}
#endif
#ifdef NTW_DOMESTIC
  ${surfaces(houseShader,bathroomShader)}
#endif
#ifdef NTW_WASH
  ${surfaces(washerShader,laundryShader,drumFS,terryFS,shopFS)}
#endif
#ifdef NTW_FREIGHT
  ${surfaces(sortingShader,rampShader)}
#endif
#ifdef NTW_GYM
  ${surfaces(schoolFS)}
#endif
#ifdef NTW_REGISTRY
  ${surfaces(municipalShader)}
#endif
#ifdef NTW_CLASSES
  ${surfaces(classFS)}
#endif
#ifdef NTW_LIBRARY
  ${surfaces(libraryShader)}
#endif
#ifdef NTW_STACKS
  ${surfaces(stacksFS)}
#endif
#ifdef NTW_PROMENADE
  ${surfaces(promenadeFS)}
#endif
#ifdef NTW_MALL
  ${surfaces(mallShader)}
#endif
#ifdef NTW_SURVEY
  ${surfaces(surveyFS)}
#endif
#ifdef NTW_SHOWROOM
  ${surfaces(showroomFS)}
#endif
#ifdef NTW_CINEMA
  ${surfaces(cinemaFS)}
#endif
#ifdef NTW_CLOAK
  ${surfaces(cloakFS)}
#endif
#ifdef NTW_FLAT
  ${surfaces(flatFS)}
#endif
#ifdef NTW_SALON
  ${surfaces(salonFS)}
#endif
#if defined(NTW_FLAT) || defined(NTW_SALON)
  ${surfaces(hearthFS)}
#endif
#ifdef NTW_POOLS
  ${poolFS}
  ${poolWaterFS}
#endif
#ifdef NTW_BANQUET
  ${banquetFS}
#endif
#ifdef NTW_HOTEL
  if(kind==96){
    c=vec3(.008)+gap*vec3(5.1,2.83,.94);
    irradiance=vec3(1.);
  }
  ${hotelFS}
  if(kind==26){
    vec2 k=fract(vec2(local.x+local.y,local.x-local.y)*1.6)-.5;
    float border=max(abs(k.x),abs(k.y));
    float gold=.55*line(border-.315,.021)+.4*line(border-.43,.016)+.36*line(length(k)-.142,.022);
    vec3 nap=tex(carpet,local.xy*.535);
    float path=exp(-sqr(1.17*(P.x-guest.w)+.24*(finish.g-.5)));
    float fade=smoothstep(.18,.61,finish.r+.39*path);
    float lint=.45+.95*nap.r+.31*(dirt.g-.45);
    float detail=1.-smoothstep(.08,.38,max(fwidth(k.x),fwidth(k.y)));
    gold=mix(.13,gold,detail);
    c=mix(vec3(.134,.032,.039),vec3(.348,.207,.104),gold*(1.-.48*fade));
    c=mix(c,vec3(.145,.076,.059),.31*fade)*lint;
    c*=.91+.13*finish.g-.19*muck;
    irradiance+=gap*vec3(8.7,5.96,2.13);
    spec+=gap*vec3(.38,.194,.058)*nap.g;
  }
#endif
  ${surfaces(atriumShader)}
  if(kind==15){
    // Translucent contact occlusion, feathered into the actual carpet.
    if(L.b<0.){
      vec2 d=max(vec2(.0),box-.5+L.rg)/max(L.rg,vec2(.0001));
      float penumbra=1.-smoothstep(.0,1.,length(d));
      outColor=vec4(.023,.016,.009,-L.b*penumbra);return;
    }
    float fall=1.-smoothstep(.055,.467,length(box));
    outColor=vec4(.019,.011,.003,.69*fall);return;
  }
#ifdef NTW_EQUIPMENT
  ${surfaces(officeEquipmentShader,formsShader)}
#endif
#ifdef NTW_OFFICE
  ${trimFS}
  ${surfaces(tableSetFinish)}
  ${dyeFS}
  ${surfaces(ceilingFinish)}
#endif
#ifdef NTW_OVERFLOW
  ${overflowFS}
#endif
#ifdef NTW_GLASSHOUSE
  ${glasshouseFS}
#endif
#ifdef NTW_BOWLING
  ${bowlingFS}
#endif
#ifdef NTW_PRINT
  ${pressShader}
#endif
  if(lobeGain!=0.)spec+=lobeTint*lobeGain*sheen(lobe.xyz,lobe.w);
#ifdef NTW_OFFICE
  // A dado painted across a whole wing, continuing around the bullnose.
  // Age and rough varnish follow the surface through every camera move.
  if(finishBand.w>0.&&(kind==0||kind==38)&&abs(n.z)<.1){
    float h=P.z-finishBand.w;
    float join=fract(plane.x*2.35)-.5;
    float enamel=.87+.13*finish.g+.27*tex(patina,plane*vec2(.65,1.75)).g;
    vec3 paint=finishBand.rgb*enamel;
    paint*=1.-.37*muck-.24*lower-.082*line(join,.006);
    paint+=.082*smoothstep(.71,.91,finish.r);
    float wood=1.-smoothstep(-.012,.003,h);
    c=mix(c,paint,wood);
    c*=1.-.51*line(h+.015,.014)-.14*line(h-.078,.012);
    c+=vec3(.11,.091,.058)*line(h,.006);
    spec+=.076*sheen(reflect(-v,n),.134)*wood;
  }
#endif
  if(flash>0.&&kind!=81){
    vec3 beam=vec3(rampEvent.xy,-1.43)-P;
    float d2=dot(beam,beam);
    float lit=flash*max(.04,dot(n,beam)*inversesqrt(d2+.001));
    irradiance+=vec3(.89,.253,.023)*lit*max(0.,1.-d2/10.)/(.41+d2);
  }
  if(recording&&P.y>signalShadow.y&&signalShadow.z>.0){
    // Occlude the hall on the security camera only. Screen coordinates
    // are fixed to the frame, independent of the handheld camera.
    vec2 q=gl_FragCoord.xy/vec2(384.,288.);
    float stepTime=seconds*10.9;
    float x=(q.x-.49-.30*sin((seconds-13.84)*1.61))*1.13;
    float y=(q.y-.448)*.94-.004*cos(2.*stepTime);
    if(signalShadow.x>0.){
      // A person who only exists on the recording walks towards the
      // tripod. Enlarge the angular size as the distance falls.
      float a=signalShadow.x;
      float approach=smoothstep(.86,3.78,a);
      float distanceScale=mix(1.26,.237,approach);
      x=(q.x-.501-.18*(1.-approach)-.014*sin(stepTime*.52))*distanceScale;
      y=(q.y-.437)*distanceScale-.004*cos(2.*stepTime);
    }
    x-=.017*y+.004*sin(y*31.);
    float a=length(vec2(x-.009,(y-.09)*.802))-.013;
    float b=length(vec2(x-.065*y,(y-.031)*.39))-.022;
    float depth=clamp((-y+.012)/.101,0.,1.);
    float stride=.031*sin(stepTime)*depth;
    float thigh=abs(x-stride-.007*sin(depth*3.14))-.0095+.0045*depth;
    float calf=abs(x+stride+.009*sin(depth*3.14))-.0095+.0045*depth;
    float legs=max(min(thigh,calf),abs(y+.058)-.055);
    float arms=max(abs(x+.019-.16*y+.014*sin(stepTime)*smoothstep(.0,.08,.063-y))-.006,abs(y-.022)-.046);
    float sh=1.-smoothstep(-.003,.009,min(min(a,b),min(legs,arms)));
    float glimpse=signalShadow.x>0.?1.:smoothstep(.243,.38,q.x)*(1.-smoothstep(.543,.666,q.x));
    irradiance*=1.-sh*.962*signalShadow.z*glimpse;
  }
  // Light from the service passage catches an incomplete shadow between
  // the door leaves. Its feet remain on the skirting when the head moves.
  if(shade.z>.001&&abs(P.x-shade.x)<1.07){
    float dy=shade.y-P.y;
    float x=(P.x-shade.x)*sign(shade.w);
    float lean=abs(shade.w)-1.;
    if(abs(dy)<.048&&P.z<2.31){
      float z=P.z+.069*lean*lean;
      float sway=.013*sin(seconds*2.7)+.007*cos(seconds*4.13);
      float bend=smoothstep(.71,1.79,z);
      float u=x-(lean*.285+sway)*bend;
      float head=length(vec2((u-.031-.042*lean)*1.13,(z-1.742)*.84))-.128;
      float throat=max(abs(u-.02)-.081,abs(z-1.58)-.12);
      float shoulder=length(vec2((u+.014)*.78,(z-1.426+.124*u)*1.48))-.19;
      float ribs=max(abs(u-.021*sin(5.4*z))-.167-.036*smoothstep(1.09,1.41,z),abs(z-1.154)-.354);
      float arm=max(abs(abs(u+.023)-.216-.035*(1.3-z))-.056,abs(z-1.142-.19*u)-.306);
      float lower=1.-smoothstep(.15,.83,z);
      float foot=max(abs(abs(x+.047*lower)-.087-.064*lower)-.083+.033*lower,z-.89);
      float body=min(min(shoulder,ribs),min(head,throat));
      float shape=min(body,min(arm,foot));
      float penumbra=.027+.027*z;
      float shadeEdge=1.-smoothstep(-penumbra,penumbra+.012,shape);
      float shadow=.82*shadeEdge+.16*(1.-smoothstep(-.096,.18,shape));
      irradiance*=1.-shadow*shade.z;
    }else if(dy>0.&&dy<1.32&&P.z<.016){
      float v=length(vec2(x+.1*dy,dy*.26));
      irradiance*=1.-.56*shade.z*(1.-smoothstep(.026,.31,v));
    }
  }
  if(imprint.w>0.&&imprint.w<22.&&!bath&&abs(P.z)<.027&&n.z>.97){
    // Shoe treads are in world metres. Successive left and right wet
    // prints darken the actual flooring, then lose the film of water.
    vec2 d=P.xy-imprint.xy;
    vec2 dir=vec2(sin(imprint.z),cos(imprint.z));
    float stepNo=floor(dot(d,dir)/.574+.5);
    float age=imprint.w-.627-.661*stepNo;
    if(stepNo>=0.&&stepNo<5.&&age>=0.){
      float foot=mod(stepNo,2.)*2.-1.;
      vec2 p=vec2(foot*dot(d,vec2(dir.y,-dir.x))-.106,dot(d,dir)-.574*stepNo);
      p.x-=.113*p.y;
      vec2 grain=tex(wear,P.xy*5.87).rb;
      p+=.009*(grain-.5);
      float toe=length((p-vec2(-.007,.086))/vec2(.054,.064));
      float ball=length((p-vec2(.0,.036))/vec2(.062,.066));
      float arch=length((p-vec2(.031,-.018))/vec2(.021,.069));
      float heel=length((p-vec2(-.008,-.099))/vec2(.047,.054));
      float tread=min(min(toe,ball),min(arch,heel));
      float mark=1.-smoothstep(.814,1.104,tread+.291*(grain.x-.5));
      float bars=abs(fract(41.*(p.y+.52*abs(p.x)))-.5);
      float rib=mix(.4,1.,smoothstep(.03,.16,bars+fwidth(p.y)*7.));
      float wet=mark*rib*smoothstep(.0,.107,age)*(1.-smoothstep(10.,17.,age));
      wet*=clamp(.739+grain.y*.673,.0,1.);
      c*=1.-.973*wet;
      // The wet edge catches the light. The centre of the print must
      // remain legible on a patterned floor after tape transfer.
      spec*=1.-.841*wet;
      spec+=vec3(.057,.062,.067)*wet*smoothstep(.721,1.05,tread)*(1.-smoothstep(1.,9.,age));
    }
  }
  if(bath&&(kind<790||kind>809)){
    float waterline=1.-smoothstep(.038,.062,P.z);
    c*=mix(vec3(1.),vec3(.49,.86,.94),waterline);
    c*=1.-.26*line(P.z-.047,.015);
  }
  if(P.z<-.29)irradiance*=1.-.49*smoothstep(.0,6.,underTime)*(.57+.41*cos(seconds*.47));
  vec3 a=max(vec3(.0),(c*irradiance+spec)*(1.-.984*blackout)*exposure*hum);
  // Camcorder toe and shoulder. Preserve separation in dim rooms without
  // flattening the spectral highlights of the fluorescent tubes.
  vec3 film=1.236*sqrt(a*1.31/(.842+a))-.158;
  film*=.856+.144*smoothstep(.17,.85,L.g);
  film*=vec3(1.008,1.024,.986);
#if defined(NTW_DOMESTIC) || defined(NTW_MALL) || defined(NTW_SALON) || defined(NTW_REGISTRY)
  ${silverFS}
#endif
  ${varnishFS}
  float veil=smoothstep(3.,16.,dist);
  film=mix(film,vec3(.298,.27,.15),.085*veil);
  float fog=(kind>=70&&kind<=76)?0.:smoothstep(19.,43.,dist);
#ifdef NTW_OVERFLOW
  if(kind>=620&&kind<=639||story.x>6.&&story.x<11.&&kind>=600&&kind<=602){
    float fogDistance=max(0.,dist-4.);
    film=mix(film,vec3(.272,.29,.288)*(1.-.974*blackout),1.-exp(-.0058*fogDistance));
  }else
#endif
#ifdef NTW_PROMENADE
  // A glazed crossing has a 40–60 m sightline into the far lantern.
  // Leave some skylight in the plane beyond the ordinary hallway haze.
  film=mix(film,vec3(.291,.284,.252)*(1.-.974*blackout),.743*smoothstep(29.,74.,dist));
#else
  film=mix(film,vec3(.046,.044,.024),fog);
#endif
  outColor=vec4(max(vec3(.002),film),coverage);
}`
const postVS=`#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`
// Resolve before the recorder. History contains clean scene RGB and a
// logarithmic eye depth in alpha, never tape grain, scan lines or HUD.
// Reconstruct the camera ray at this field's jittered sample, then project
// the same 3D point into the previous camera. The two rooms can have
// different local origins, so the caller supplies the eye delta in metres.
const resolveFS=`#version 300 es
precision highp float;
uniform highp sampler2D depthTex;
uniform sampler2D scene,old;
uniform vec3 axisX,axisY,axisZ,oldX,oldY,oldZ,travel;
uniform vec2 pixel,shift;
uniform float retention;
in vec2 uv;
out vec4 color;
float luma(vec3 x){return dot(x,vec3(.276,.615,.109));}
// Five bilinear samples approximate a separable Catmull-Rom filter.
// Fold the positive pair into the hardware interpolation. Omitting the
// four small corner lobes saves fetches. Renormalise for constant colour.
vec4 reconstructAt(sampler2D image,vec2 x){
  vec2 b=floor(x/pixel-.5)+.5;
  vec2 f=x/pixel-b;
  vec2 m=-.5*f*(1.-f)*(1.-f);
  vec2 p=-.5*f*f*(1.-f);
  vec2 w=1.-m-p;
  vec2 s=b+f*(.5+f*(2.-1.5*f))/w;
  vec4 a=textureLod(image,s*pixel,0.)*(w.x*w.y);
  a+=textureLod(image,vec2(b.x-1.,s.y)*pixel,0.)*(m.x*w.y);
  a+=textureLod(image,vec2(b.x+2.,s.y)*pixel,0.)*(p.x*w.y);
  a+=textureLod(image,vec2(s.x,b.y-1.)*pixel,0.)*(m.y*w.x);
  a+=textureLod(image,vec2(s.x,b.y+2.)*pixel,0.)*(p.y*w.x);
  return a/(w.x+w.y-w.x*w.y);
}
void main(){
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec2 p=uv+shift;
  vec3 C=clamp(reconstructAt(scene,p).rgb,0.,1.);
  vec3 W=textureLod(scene,p-dx,0.).rgb,E=textureLod(scene,p+dx,0.).rgb;
  vec3 S=textureLod(scene,p-dy,0.).rgb,N=textureLod(scene,p+dy,0.).rgb;
  vec3 lo=min(C,min(min(W,E),min(N,S)));
  vec3 hi=max(C,max(max(W,E),max(N,S)));
  float contrast=luma(hi-lo);
  float z=.080002/(2.00004-2.*textureLod(depthTex,p,0.).r);
  // A short filter along a diagonal. The coverage test protects lettering,
  // tape labels and long horizontal edges from a full-frame blur.
  vec2 gradient=vec2(luma(E-W),luma(N-S));
  vec2 mag=abs(gradient);
  float across=min(mag.x,mag.y)/(max(mag.x,mag.y)+.001);
  float edge=smoothstep(.046,.22,contrast);
  if(edge*across>.033){
    vec2 tangent=pixel*vec2(-gradient.y,gradient.x)*(.73/(max(mag.x,mag.y)+.001));
    vec3 wide=.5*(textureLod(scene,p+tangent,0.).rgb+textureLod(scene,p-tangent,0.).rgb);
    C=mix(C,clamp(wide,lo,hi),edge*across*.22);
  }
  float depthCode=clamp(log2(z*25.)/12.,0.,1.);
  color=vec4(C,depthCode);
  if(retention<=.0)return;
  vec2 xy=uv*2.-1.;
  vec3 ray=(axisZ+axisX*xy.x+axisY*xy.y)*z+travel;
  float D=dot(ray,oldZ);
  if(D<=.04)return;
  vec2 tc=.5+.5*vec2(dot(ray,oldX),dot(ray,oldY))/D;
  if(any(lessThan(tc,pixel))||any(greaterThan(tc,1.-pixel)))return;
  vec4 prior=reconstructAt(old,tc);
  // Reject revealed background, rapid lighting changes and animated
  // objects. Clip history toward the centre of the current colour range
  // along its RGB ray to avoid inventing saturated colours at boundaries.
  float dz=abs(prior.a-log2(D*25.)/12.);
  float valid=1.-smoothstep(.003,.016,dz);
  vec3 centre=.5*(hi+lo),radius=.5*(hi-lo)+vec3(.006);
  vec3 diff=prior.rgb-centre,dist=abs(diff/radius);
  vec3 clipped=centre+diff/max(1.,max(dist.r,max(dist.g,dist.b)));
  float stale=abs(luma(prior.rgb-C));
  float change=smoothstep(.041,.20,max(.0,stale-.47*contrast));
  float speed=length((tc-uv)/pixel);
  float stable=1.-.77*smoothstep(4.,39.,speed);
  float weight=retention*valid*stable*(1.-change)*(.69-.27*edge);
  vec3 resolved=mix(C,clipped,weight);
  // Return a little contrast on covered strokes, limited to a small
  // fraction of the local range to avoid ringing at high-contrast signs.
  vec3 detail=resolved-.25*(W+E+N+S);
  vec3 restore=min(.096*(hi-lo),vec3(.039));
  color.rgb=clamp(resolved+edge*clamp(detail*.255,-restore,restore),lo,hi);
}`
export function createView(canvas,film=readFilm()){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
  if(!gl)throw Error('WebGL 2 is unavailable')
  // The compiler removes inactive uniforms from a linked variant. A
  // null location is a defined no-op in WebGL, including sampler binds.
  const inactive={}
  for(const src of [vs,fs]){
    for(const found of src.matchAll(/uniform\s+(?:highp )?\w+\s+(.*?);/g)){
      for(const field of found[1].split(','))inactive[field.trim().split('[')[0]]=null
    }
  }
  function finishProgram(obj){
    tables?.drop(obj)
    const p=obj.id
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
      const message=obj.shaders.map(s=>gl.getShaderInfoLog(s)).filter(Boolean).join('\n')
      throw Error(message||gl.getProgramInfoLog(p)||'The graphics driver could not link the scene')
    }
    const count=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)
    for(let i=0;i<count;i++){
      const n=gl.getActiveUniform(p,i).name
      obj[n]=gl.getUniformLocation(p,n)
      if(n.endsWith('[0]'))obj[n.slice(0,-3)]=obj[n]
    }
    for(const shader of obj.shaders)gl.deleteShader(shader)
    obj.shaders=null
    return obj
  }
  // Ask for capabilities before submitting any work. Some drivers
  // drain the queue on getParameter, even for an immutable limit.
  const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES))
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic')
  const amount=aniso?Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
  const completed=gl.getExtension('KHR_parallel_shader_compile')?.COMPLETION_STATUS_KHR
  const stage=typeof WebGL2RenderingContext!=='undefined'&&typeof setTimeout==='function'&&typeof gl.fenceSync==='function'?staging(gl):null
  const tables=stage&&!completed?shaderTables(gl,p=>{if(p.users!==0)finishProgram(p)}):null
  const startup=[]
  let priming=true
  function program(a,b,late=false,background=false){
    const p=gl.createProgram(),obj=Object.create(inactive)
    obj.id=p;obj.shaders=[]
    function attach(kind,text){
      const s=gl.createShader(kind)
      gl.shaderSource(s,text);gl.compileShader(s)
      gl.attachShader(p,s);obj.shaders.push(s)
    }
    // Leave room for a picture between two large sources. Nothing
    // calls useProgram or reads a uniform on an unsubmitted program.
    if(background&&stage){
      function* submit(){
        for(const [kind,text] of [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){
          if(obj.retired)return
          attach(kind,text)
          yield
        }
        if(obj.retired)return
        gl.linkProgram(p)
        if(!completed){
          // Without parallel status polling some drivers defer linking
          // until a synchronous query. Submit a validation command now.
          // Its result depends on draw state, so only LINK_STATUS is
          // authoritative. Never bind this room over the active one.
          gl.validateProgram(p)
          gl.flush()
          tables.add(obj)
        }
        obj.pending=null
      }
      obj.pending=stage(submit())
      return obj
    }
    attach(gl.VERTEX_SHADER,a)
    attach(gl.FRAGMENT_SHADER,b)
    gl.linkProgram(p)
    if(late)return obj
    if(!priming)return finishProgram(obj)
    startup.push(obj)
    return obj
  }
  const tape=recorder(gl,program,postVS,film)
  const ambient=ambientTarget(gl,program(postVS,visibilityFS))
  const silver=silverTarget(gl)
  const target=gl.createFramebuffer(),resolve=gl.createFramebuffer(),dest=gl.createTexture()
  const color=gl.createRenderbuffer(),depth=gl.createRenderbuffer()
  const resolvedDepth=gl.createTexture(),reflection=gl.createFramebuffer(),mirror=gl.createTexture(),mirrorDepth=gl.createRenderbuffer()
  const broadcast=gl.createFramebuffer(),phosphor=gl.createTexture(),backing=gl.createRenderbuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,broadcast)
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,phosphor)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,384,288,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,phosphor,0)
  gl.bindRenderbuffer(gl.RENDERBUFFER,backing);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,384,288)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,backing)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  let lastFeed=-1,feedRoom=-1
  const dummy=gl.createTexture()
  gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,dummy)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  let mw,mh
  const ink=press(gl,aniso,dummy,amount,stage)
  const maps=['wallpaper','carpet','ceiling','wear','patina','plaster','crt','diffuser','glyphAtlas','brocade']
  const unitFor=i=>i===8?15:i>=4?i+4:i
  const vertexFor=finishSource(vs),fragmentFor=finishSource(fs)
  const byMask=new Map()
  const prefs=new URLSearchParams(globalThis.location?.search||'')
  // An extension belongs to a single context. Drop the handle on loss.
  // The transport creates a fresh view when the context is restored.
  let group=prefs.get('multi')==='0'?null:gl.getExtension('WEBGL_multi_draw')
  if(typeof group?.multiDrawElementsWEBGL!=='function')group=null
  if(group)canvas.addEventListener?.('webglcontextlost',()=>{group=null},{once:true})
  const counts=group&&new Int32Array(96),starts=group&&new Int32Array(96)
  const fullShader=prefs.get('shader')==='full'
  let glossLevel=1
  let main=null
  function preparePaint(mask,background){
    const key=fullShader||mask==null?-1:mask
    let brush=byMask.get(key)
    if(!brush){
      brush=program(vertexFor(key),fragmentFor(key),true,background)
      brush.users=0
    }else byMask.delete(key)
    byMask.set(key,brush)
    brush.users++
    // Some combinations of borrowed finishes are rare. Retain the hot
    // combinations between visits but bound the cache on a long tape.
    if(byMask.size>12)for(const [id,p] of byMask)if(!p.users){
      p.retired=true
      tables?.drop(p)
      if(p.shaders)for(const s of p.shaders)gl.deleteShader(s)
      gl.deleteProgram(p.id);byMask.delete(id);break
    }
    return brush
  }
  function usePaint(brush){
    if(brush===main)return false
    main=brush
    if(brush.shaders)finishProgram(brush)
    gl.useProgram(main.id)
    if(!brush.bound){
      brush.bound=true
      gl.uniform1i(main.cabinetMap,12)
      gl.uniform1i(main.printed,14)
      gl.uniform1i(main.mirrorMap,6);gl.uniform1i(main.monitorMap,7)
      gl.uniform1i(main.bedMap,4);gl.uniform1i(main.bedDepth,5)
      maps.forEach((name,i)=>gl.uniform1i(main[name],unitFor(i)))
    }
    return true
  }
  let wallPrint,typeMap
  const images=Promise.all(maps.map(async(name,i)=>{
    const tex=gl.createTexture()
    const unit=unitFor(i)
    if(name==='brocade')wallPrint=tex
    if(name==='glyphAtlas')typeMap=tex
    const im=new Image()
    im.src='./map'+i+'.webp';await im.decode()
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,amount)
  }))
  let w=0,h=0
  // Two independent scene histories. Read and write alternate attachment
  // sets, and replace storage in place when the canvas size changes.
  const temporal=new URLSearchParams(globalThis.location?.search||'').get('aa')!=='msaa'
  const temporalPass=temporal?program(postVS,resolveFS):null
  const clean=globalThis.document?.body?.classList?.contains?.('clean')??prefs.has('clean')
  const stockReady=tape.prepareStock(clean)
  priming=false
  // Link the recorder, contact shadows and reconstruction together.
  // Read their uniform tables only after the base images have decoded.
  const ready=images.then(()=>{
    startup.forEach(finishProgram)
    startup.length=0
    stockReady(finishProgram)
  })
  const stores=temporal?Array.from({length:2},()=>({image:gl.createTexture(),buffer:gl.createFramebuffer()})):[]
  let prior=null,writeSlot=0,sample=0
  function resetReconstruction(){
    prior=null;sample=0
    gl.activeTexture(gl.TEXTURE14)
    for(const slot of stores){
      gl.bindTexture(gl.TEXTURE_2D,slot.image)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
      gl.bindFramebuffer(gl.FRAMEBUFFER,slot.buffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,slot.image,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('History buffer unavailable')
    }
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  const offsets=[[.125,-.375],[-.125,.375],[.375,.125],[-.375,-.125],
                 [-.375,.375],[.375,-.375],[-.125,-.125],[.125,.125]]
  function reconstruct(shot,shift,confidence){
    const R=temporalPass,previous=prior||shot
    gl.bindFramebuffer(gl.FRAMEBUFFER,stores[writeSlot].buffer)
    gl.activeTexture(gl.TEXTURE14)
    gl.bindTexture(gl.TEXTURE_2D,stores[1-writeSlot].image)
    gl.useProgram(R.id)
    gl.uniform1i(R.scene,4);gl.uniform1i(R.depthTex,5);gl.uniform1i(R.old,14)
    gl.uniform2f(R.pixel,1/w,1/h);gl.uniform2f(R.shift,...shift)
    gl.uniform1f(R.retention,confidence)
    gl.uniform3f(R.travel,...shot.eye.map((a,i)=>a-previous.eye[i]))
    gl.uniform3f(R.axisX,...shot.right.map(n=>n/shot.lx))
    gl.uniform3f(R.axisY,...shot.up.map(n=>n/shot.ly))
    gl.uniform3f(R.axisZ,...shot.forward)
    gl.uniform3f(R.oldX,...previous.right.map(n=>n*previous.lx))
    gl.uniform3f(R.oldY,...previous.up.map(n=>n*previous.ly))
    gl.uniform3f(R.oldZ,...previous.forward)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    const result=stores[writeSlot].image
    prior=shot;writeSlot=1-writeSlot
    return result
  }

  function sizeAt(quality){
    const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight
    const scale=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(width*height)))*quality
    return [Math.ceil(width*scale),Math.ceil(height*scale)]
  }
  function resize(quality=1,size=sizeAt(quality)){
    w=canvas.width=size[0];h=canvas.height=size[1]
    tape.resize(w,h);resetReconstruction()
    glossLevel=prefs.get('reflections')==='0'?0:prefs.get('reflections')==='1'?1:
      Math.max(0,Math.min(1,(quality-.6)*4))
    gl.viewport(0,0,w,h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,target)
    for(const [rb,intf,attachment] of [[color,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
      gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,intf,w,h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,rb)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,resolve)
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,dest)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,dest,0)
    gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,resolvedDepth)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,resolvedDepth,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth resolve is unavailable')
    mw=Math.ceil(w*.52);mh=Math.ceil(h*.52)
    gl.bindFramebuffer(gl.FRAMEBUFFER,reflection)
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,mirror)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,mw,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror,0)
    gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,mw,mh)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Reflection target is unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  let instanceBrush
  function materials(room,after,background){
    const brush=preparePaint(room.finishes,background)
    const paper=hasPrinting(room.finishes)?ink.acquire(room.kind,after,background):null
    let lotPage,tubePage
    if(room.lots?.count){
      instanceBrush??=lotProgram((a,b)=>program(a,b,true,background))
      lotPage=room.kind==='overflow'?paper:room.lots.printed?ink.acquire('overflow',after,background):null
      if(room.lots.tubes)tubePage=ink.acquire('tube',after,background)
    }
    const pending=room.lots?.count&&instanceBrush?.pending
    const ready=brush.pending||pending||tubePage||lotPage&&lotPage!==paper?
      Promise.all([brush.pending,pending,paper?.ready,lotPage?.ready,tubePage?.ready]):paper?.ready
    function release(){
      tubePage?.drop()
      if(lotPage!==paper)lotPage?.drop()
      paper?.drop()
      brush.users--
    }
    return {brush,paper,lotPage,tubePage,ready,release}
  }
  function forecast(note,after,background){
    const ticket=materials(note,after,background)
    // An unused sheet is optional. Only the final upload reports a
    // missing print to the transport if the room still needs it.
    ticket.ready?.catch(()=>{})
    return ticket.release
  }
  function collect(brush){
    if(completed&&brush?.shaders&&!brush.pending&&gl.getProgramParameter(brush.id,completed))finishProgram(brush)
  }
  function upload(room,after,background=false){
    const sliced=background&&stage
    const parts=[]
    let live=true
    function fill(target,buffer,array,usage=gl.STATIC_DRAW){
      gl.bindBuffer(target,buffer)
      if(sliced)parts.push([buffer,array,usage])
      else gl.bufferData(target,array,usage)
    }
    const {brush,paper,lotPage,tubePage,ready,release}=materials(room,after,background)
    // Read a finished table away from the first draw.
    if(!sliced)collect(brush)
    const vao=gl.createVertexArray();gl.bindVertexArray(vao)
    const v=gl.createBuffer(),i=gl.createBuffer()
    fill(gl.ARRAY_BUFFER,v,room.v)
    fill(gl.ELEMENT_ARRAY_BUFFER,i,room.i)
    const packed=room.packed,stride=packed?32:48
    const attribute=(slot,size,type,offset,unit=false)=>{
      gl.enableVertexAttribArray(slot)
      gl.vertexAttribPointer(slot,size,type,unit,stride,offset)
    }
    attribute(0,3,gl.FLOAT,0)
    attribute(1,packed?4:3,packed?gl.INT_2_10_10_10_REV:gl.FLOAT,12,!!packed)
    attribute(2,2,gl.FLOAT,packed?16:28)
    attribute(3,3,packed?gl.HALF_FLOAT:gl.FLOAT,packed?24:36)
    attribute(5,1,packed?gl.HALF_FLOAT:gl.FLOAT,packed?30:24)
    const weights=gl.createBuffer()
    fill(gl.ARRAY_BUFFER,weights,room.banks)
    gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,4,0)
    gl.bindVertexArray(null)
    const step=room.i.BYTES_PER_ELEMENT,indexType=step===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT
    const waxed=reflectiveFloor(room,specification(room).stock)
    let lots,recording
    if(room.lots?.count){
      if(!sliced)collect(instanceBrush)
      lots=lotUpload(gl,instanceBrush,room.lots,fill)
      recording=room.lots.recording
      delete room.lots
    }
    room.mesh={vao,step,indexType,brush,waxed,paper,lots,lotPage,tubePage,recording,runs:room.runs,count:room.opaque,water:room.waterCount,decals:room.i.length-room.opaque-room.waterCount,
      free(){live=false;release();lots?.free();gl.deleteVertexArray(vao);gl.deleteBuffer(v);gl.deleteBuffer(i);gl.deleteBuffer(weights)}}
    delete room.runs;delete room.v;delete room.i;delete room.banks
    if(sliced){
      function* transfer(){
        try{yield* stageBuffers(gl,parts,()=>live&&!gl.isContextLost())}
        finally{parts.length=0}
        // A forecast can finish transferring before the shader has
        // linked. Check offscreen, never wait synchronously in a draw.
        if(completed)for(const p of [brush,lots&&instanceBrush]){
          while(live&&p?.shaders&&!gl.isContextLost()){
            collect(p)
            if(p.shaders)yield 'pending'
          }
        }
      }
      return Promise.all([ready,stage(transfer())])
    }
    return ready
  }
  function drawRoom(mesh,planes,x,y,z,mirror,mirrorZ,screen){
    gl.bindVertexArray(mesh.vao)
    if(planes&&mesh.runs){
      // Keep every selected range in index order. Submit short lists
      // together when supported, never bridging a rejected span.
      let used=0
      const flush=()=>{
        if(used===1)gl.drawElements(gl.TRIANGLES,counts[0],mesh.indexType,starts[0])
        else group.multiDrawElementsWEBGL(gl.TRIANGLES,counts,0,mesh.indexType,starts,0,used)
        used=0
      }
      visibleRuns(mesh.runs,planes,x,y,z,mirror,(first,count)=>{
        if(group){
          counts[used]=count
          starts[used++]=first*mesh.step
          if(used===counts.length)flush()
        }else gl.drawElements(gl.TRIANGLES,count,mesh.indexType,first*mesh.step)
      },mirrorZ,screen)
      if(used)flush()
    }else gl.drawElements(gl.TRIANGLES,mesh.count,mesh.indexType,0)
    if(mesh.decals){
      // A soft contact must never put a rectangular step in the depth
      // texture used by the ambient occlusion reconstruction.
      gl.depthMask(false)
      gl.drawElements(gl.TRIANGLES,mesh.decals,mesh.indexType,(mesh.count+mesh.water)*mesh.step)
      gl.depthMask(true)
    }
  }
  const dado={hotel:[.202,.097,.063],school:[.069,.183,.16],dispatch:[.251,.146,.089],
    service:[.144,.184,.17],house:[.32,.197,.101],office:[.194,.153,.102]}
  function band(room,age=-1){
    const shutter=room.lease?.shutter
    if(shutter&&age>=0){
      const {travel,span,vertical,side}=shutter
      const k=Math.min(1,age/span),t=age-span
      const stop=t>0&&t<.29?.0067*Math.sin(t*56)*Math.exp(-t*18):0
      const delta=-side*(travel*k*k*(3-2*k)-stop)
      gl.uniform2f(main.hatchSlide,vertical?0:delta,vertical?delta:0)
    }else gl.uniform2f(main.hatchSlide,0,0)
    ink.bind(room.mesh.paper)
    const p=room.profile
    gl.uniform4f(main.upkeep,p?.cleanliness??.5,p?.age??.5,p?.wear??.5,p?.ornament??.5)
    const fit=room.contract??(room.contract=specification(room))
    gl.uniform3f(main.stock,p?.complexity??.5,fit.stock,p?.style??.5)
    const palette=room.dyes??(room.dyes=officeDyes(room)||false)
    if(palette){
      const {wall,floor,rail,strength,trim}=palette
      gl.uniform4f(main.wallDye,...wall,strength)
      gl.uniform4f(main.floorDye,...floor,1)
      gl.uniform4f(main.railDye,...rail,trim)
      const band=dado[p.theme].map((c,i)=>c+(rail[i]*1.23-c)*trim*strength)
      gl.uniform4f(main.finishBand,...band,fit.cap)
    }else{
      gl.uniform4f(main.wallDye,0,0,0,0)
      if(fit.cap)gl.uniform4f(main.finishBand,...dado[p.theme],fit.cap)
      else gl.uniform4f(main.finishBand,0,0,0,0)
    }
  }
  const lampPositions=new Float32Array(24),lampColors=new Float32Array(18),bulbSize=new Float32Array(18)
  function render(frame,rooms,refresh=false){
    frame=officeAttention(frame,rooms)
    const {x,y,z,yaw,pitch,roll,t,power,exposure,blackout,zoom}=frame
    // A faster display can present the same tape field twice. There is
    // no new exposure to develop, but the default framebuffer still needs filling.
    const clean=document.body.classList.contains('clean')
    if(!clean&&!refresh&&tape.repeated(t,w,h))return
    tables?.beforeFrame()
    const previous=prior
    const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch),e=Math.sin(roll),f=Math.cos(roll)
    const fl=zoom/Math.min(.99,Math.max(.567,.645*h/w))
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(.032,.026,.008,1)
    main=null
    // The transfer reuses units 12–15. Restore both static maps before
    // drawing the CCTV feed, reflections and the next camera exposure.
    gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,typeMap)
    gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,wallPrint)
    gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,dummy)
    // Shoot a low-bandwidth closed-circuit feed from the opposite corner.
    // The receiver never samples its own active framebuffer.
    const feedView=monitorShot(frame,rooms)
    if(feedView&&(feedRoom!==feedView.receiver.id||!feedView.receiver.custom?.photo&&t-lastFeed>1/15)){
      const {receiver,camera,feed}=feedView
      gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,dummy)
      gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,dummy)
      gl.bindFramebuffer(gl.FRAMEBUFFER,broadcast);gl.viewport(0,0,384,288)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      usePaint(feed.mesh.brush)
      gl.uniform1i(main.backView,0)
      gl.uniform1i(main.reflected,0);gl.uniform1i(main.recording,1)
      gl.uniform3f(main.eye,feed.entry+.17,.52,1.87)
      gl.uniform3f(main.forward,0,.9872,-.1593)
      gl.uniform3f(main.up,0,.1593,.9872)
      gl.uniform3f(main.rt,1,0,0)
      gl.uniform2f(main.lens,.865,1.1533)
      if(camera){
        const {x:X,y:Y,z:Z,lookX,lookY,lookZ}=camera
        const dx=lookX-X,dy=lookY-Y,dz=lookZ-Z
        const h=Math.hypot(dx,dy),d=Math.hypot(h,dz)
        gl.uniform3f(main.eye,X,Y,Z);gl.uniform3f(main.forward,dx/d,dy/d,dz/d)
        gl.uniform3f(main.rt,dy/h,-dx/h,0);gl.uniform3f(main.up,-dx*dz/(h*d),-dy*dz/(h*d),h/d)
        gl.uniform2f(main.lens,feedView.lesson?.974:1.52,feedView.lesson?1.299:2.027)
      }
      const signal=receiver.signalTime==null?-1:t-receiver.signalTime
      if(signal>(camera?.622:1.886)&&signal<3.81)gl.uniform3f(main.signalShadow,signal,camera?camera.y+.29:-1,
        Math.min(1,(signal-.622)*3.11,(3.81-signal)*7.4))
      else gl.uniform3f(main.signalShadow,0,3.8,receiver.id===0&&t<14.77?Math.min(1,Math.max(0,(t-12.91)*2.7)):0)
      gl.uniform1f(main.exposure,camera?1.54:1.04);gl.uniform1f(main.seconds,t)
      gl.uniform1f(main.offset,0);gl.uniform1f(main.phaseY,feed.phaseY)
      gl.uniform1f(main.blackout,0);gl.uniform4f(main.power,1,1,1,1)
      gl.uniform1i(main.bath,0);gl.uniform1f(main.encounter,-1);gl.uniform1f(main.underTime,0)
      gl.uniform4f(main.gameBall,0,0,0,-1);gl.uniform4f(main.rampEvent,0,0,0,-1)
      gl.uniform4f(main.shade,0,0,0,0)
      gl.uniform4f(main.imprint,0,0,0,-1)
      gl.uniform4f(main.guest,0,0,0,0);gl.uniform3f(main.story,-1,-1,0);gl.uniform3f(main.splash,0,0,-1)
      gl.uniform3f(main.contact,0,0,-1)
      gl.uniform4fv(main.tuckedChair,camera&&feed.custom?.tuckedChair||[0,0,0,0])
      gl.uniform1i(main.bulbCount,0)
      band(feed,feed.id===frame.id?frame.hatchTime:feed.id<frame.id?1000:-1);drawRoom(feed.mesh)
      gl.uniform4f(main.tuckedChair,0,0,0,0)
      lastFeed=t;feedRoom=receiver.id
    }
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,phosphor)
    main=null
    const forward=[a*d,b*d,c],right=[b*f-a*c*e,-a*f-b*c*e,d*e],up=[-a*c*f-b*e,-b*c*f+a*e,d*f]
    const shot={id:frame.id,t,eye:[x,y,z],right,up,forward,lx:fl*h/w,ly:fl,clean,exposure,blackout}
    // Reduce history across origin changes, paused time, skipped
    // exposures, fast pans and abrupt changes of gain. No ghost frames
    // on a relay trip or after switching monitor modes.
    const dt=t-(prior?.t??t)
    const valid=prior&&prior.id===frame.id&&dt>0&&dt<.072&&prior.clean===clean
    const confidence=valid?Math.max(0,1-7*Math.abs(prior.blackout-blackout)-2*Math.abs(prior.exposure-exposure)
      -Math.max(0,dt-.026)*13-3*Math.abs(fl/prior.ly-1)):0
    const offset=temporal&&confidence>.05?offsets[sample++%offsets.length]:[0,0]
    const shift=[offset[0]*.63/w,offset[1]*.63/h]
    const planes=lensPlanes(forward,right,up,shot.lx/(1+2/w),fl/(1+2/h))
    const shutter=exposureWindow(frame,w,h,rooms)
    const active=rooms.filter(shutter.near)
    const lamps=[]
    for(const r of active)for(const l of r.emitters){
      const dy=l.y+r.offset-y,dx=l.x-x,d2=dx*dx+dy*dy
      const strength=l.raster!=null?rasterGain(l.raster,r.id===frame.id?frame.encounter:r.id<frame.id?1000:-1):
        l.practical||r.id!==frame.id?1:power[l.circuit]
      if(d2<185&&strength>0)lamps.push({l,d2,y:l.y+r.offset,strength})
    }
    lamps.sort((a,b)=>a.d2-b.d2)
    lampPositions.fill(0);lampColors.fill(0)
    for(let i=0;i<Math.min(6,lamps.length);i++){
      const l=lamps[i].l
      const blend=lamps[6]?Math.min(1,(lamps[6].d2-lamps[i].d2)/6):1
      const weight=blend*blend*(3-2*blend)
      lampPositions.set([l.x,lamps[i].y,l.z,l.energy*lamps[i].strength*weight*Math.max(0,1-lamps[i].d2/144)],4*i)
      lampColors.set([l.r,l.g,l.b],3*i)
      bulbSize.set([l.w,l.h,l.practical?Math.min(l.h,.116):.04],3*i)
    }
    // Reject complete room bounds behind the lens, including the
    // inverted view. Keep light selection independent of this test.
    const surfaces=active.filter(shutter.facing)
    const study=frame.kind==='pool'?learnerLens(frame,rooms,planes):
      frame.kind==='school'?schoolLens(frame,rooms,planes):null
    const visible=surfaces.filter(r=>shutter.inShot(r)&&(!study||study.eligible(r)))
    // If the driver has stayed busy, gather the remaining visible
    // tables together before submitting the first room's geometry.
    for(const {mesh} of visible){
      if(mesh.brush.shaders)finishProgram(mesh.brush)
      if(mesh.lots&&instanceBrush.shaders)finishProgram(instanceBrush)
    }
    const [mirrorZ,coat]=reflectionPlan(surfaces,y,glossLevel,frame)
    const coatAmount=study?.buried?0:coat
    const margin=2*Math.max(Math.abs(shift[0]),Math.abs(shift[1]))
    const cabinet=prefs.get('silver')==='0'?null:silverPlan(visible,shot,frame.encounter,margin)
    const setCamera=()=>{
      gl.uniform1i(main.recording,0)
      gl.uniform4fv(main.cabinet,cabinet?.surface||[0,0,0,0])
      gl.uniform4fv(main.aperture,cabinet?.aperture||[0,0,1,1])
      gl.uniform2f(main.glassAxis,cabinet?.axis[0]??1,cabinet?.axis[1]??0)
      gl.uniform4fv(main.pane,cabinet?.pane||[0,0,0,0])
      gl.uniform3f(main.eye,x,y,z)
      gl.uniform2f(main.jitter,shift[0]*2,shift[1]*2)
      gl.uniform3f(main.forward,...forward)
      gl.uniform3f(main.rt,...right)
      gl.uniform3f(main.up,...up)
      gl.uniform2f(main.lens,fl*h/w,fl)
      gl.uniform4fv(main.shade,frame.shade);gl.uniform1f(main.underTime,frame.underTime||0)
      for(const key of ['exposure','blackout'])gl.uniform1f(main[key],frame[key])
      gl.uniform1f(main.seconds,t)
      gl.uniform2f(main.viewport,w,h)
      gl.uniform1i(main.bulbCount,Math.min(6,lamps.length))
      gl.uniform4fv(main.tubes,lampPositions);gl.uniform3fv(main.tones,lampColors)
      gl.uniform3fv(main.bulbSize,bulbSize)
      gl.uniform1f(main.mirrorZ,mirrorZ);gl.uniform1f(main.coatAmount,coatAmount)
    }
    const bindRoom=(r,mirrored=false,backView=false)=>{
      if(usePaint(r.mesh.brush))setCamera()
      gl.uniform1i(main.reflected,mirrored?1:0)
      gl.uniform1i(main.backView,backView?1:0)
      band(r,r.id===frame.id?frame.hatchTime:r.id<frame.id?1000:-1)
      const current=r.id===frame.id,played=r.id<frame.id,info=r.custom
      const age=info?.silent?2000:info?.damp?-1:current?frame.encounter:
        played&&info?.drumAt!=null?frame.t-info.drumAt:played?1000:-1
      gl.uniform1f(main.offset,r.offset);gl.uniform1f(main.phaseY,r.phaseY)
      gl.uniform1f(main.encounter,age)
      gl.uniform1i(main.bath,r.kind==='pool'?1:0)
      const print=r.imprint
      if(print)gl.uniform4f(main.imprint,print.x,print.y+r.offset,print.z,t-print.t)
      else gl.uniform4f(main.imprint,0,0,0,-1)
      if(current)gl.uniform4fv(main.power,power)
      else gl.uniform4f(main.power,1,1,1,1)
      const door=info?.doorB
      if(door)gl.uniform4f(main.guest,door.x,door.y+r.offset,Math.sign(door.a),r.exit)
      const water=info?.waterCue
      const lift=info?.focal?.scene==='lift'
      if(info?.type==='overflow')gl.uniform3f(main.story,info.grid[2],info.skylights?info.daylight:0,info.columnPaint)
      else if(water)gl.uniform3f(main.story,info.finish+4*info.trim,info.sign,
        16+(info.night?1:0)+(info.retiled?2:0)+(info.roof.kind==='low'?0:4)+(info.board?8:0))
      else if(info?.focal)gl.uniform3f(main.story,info.wrongWay?1:0,-1,lift?2:3)
      else if(info?.type==='laundry')gl.uniform3f(main.story,info.source[0],info.source[1],info.visit||0)
      else if(info?.type==='house')gl.uniform3f(main.story,-1,-1,info.answer?.triggerAt==null?-1:t-info.answer.triggerAt)
      else if(r.kind==='assembly')gl.uniform3f(main.story,r.signalTime==null?-1:t-r.signalTime,
        current?frame.screenTime:played?3:-1,info.cctv?-1:0)
      else gl.uniform3f(main.story,current?frame.ringTime:-1,current?frame.screenTime:played?3:-1,r.id===0?1:0)
      if(info?.type==='school'){
        // A medal, a visitor at the nets and the basketball have
        // independent clocks. A skipped roll leaves its shadow in place.
        const action=info.courtAction,elapsed=action?t-action.t:-1
        gl.uniform3f(main.courtTime,action?.kind==='gym'?elapsed:-1,
          action?.kind==='scoreFault'?elapsed:-1,action?.kind==='emptyNet'?elapsed:-1)
      }
      if(info?.learner){
        // A later encounter can reset the room clock while the key
        // is still in view. Keep the actual time of the last release.
        const repeat=info.returnTime!=null
        const began=info.returnTime??info.keyTime
        const elapsed=began==null?-1:t-began
        const key=tagPosition(info,elapsed,repeat)
        gl.uniform4f(main.bathTag,key.x,key.y+r.offset,key.z,key.swing)
      }
      gl.uniform3f(main.splash,water?.x??0,(water?.y??0)+r.offset,current?frame.waterTime:played&&water?37.64:-1)
      gl.uniform3f(main.contact,frame.contactX||0,frame.contactY||0,r.kind==='concourse'?(current?frame.screenTime:played?99:-1):current?frame.touch:-1)
      if(info?.venueCues)gl.uniform4f(main.gameBall,...venueTimes(info,t),info.sign)
      else if(info?.type==='overflow')gl.uniform4f(main.gameBall,info.batchSeed&65535,info.batchSeed>>>16,info.bulbTone,info.turn)
      else if(info?.type==='promenade'){
        const bus=info.courts.find(t=>t.feature==='lastBus')
        if(bus)gl.uniform4f(main.gameBall,bus.x,bus.y+r.offset,Math.round(bus.facing*32/Math.PI)*Math.PI/32,age-bus.mark)
        else gl.uniform4f(main.gameBall,0,0,0,-1)
      }
      // Use a slot outside the promenade's negative bus pre-roll.
      else if(info?.type==='library'&&info.branch)gl.uniform4f(main.gameBall,info.lamp.x,info.lamp.y+r.offset,info.lamp.z,-2048-(r.profile?.clutter??0))
      else if(info?.type==='house')gl.uniform4f(main.gameBall,info.seat,info.split-.85+r.offset,.495,age)
      else if(info?.focal)gl.uniform4f(main.gameBall,info.focal.x,info.focal.y+r.offset,info.focal.floorZ,age)
      else gl.uniform4f(main.gameBall,info?.ball?.x||0,info?.ball?.y||0,info?.sign||1,age)
      if(info?.cart)gl.uniform4f(main.rampEvent,info.cart.x,info.cart.y-.804+r.offset,0,age)
      else gl.uniform4f(main.rampEvent,info?.centerX||0,(info?.centerY||0)+r.offset,info?.sign||1,age)
    }
    const draw=mirrored=>{
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      for(const r of visible){
        if(mirrored&&(r.offset>y+24||r.offset+r.depth<y-24))continue
        bindRoom(r,mirrored);drawRoom(r.mesh,planes,x,y-r.offset,z,mirrored,mirrorZ,study?.room===r?study.screen:null)
        if(r.mesh.lots){
          const p=r.profile
          ink.bind(r.mesh.lotPage)
          if(r.mesh.tubePage){
            gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,r.mesh.tubePage.texture||dummy)
          }
          r.mesh.lots.draw(shot,{grid:r.custom?.grid||[r.entry,0,3.2],planes,offset:r.offset,jitter:shift,zoom,
            reflected:mirrored?mirrorZ:-1,level:2**(2.6*(p.lighting-.5)),
            upkeep:[p.cleanliness,p.age,p.wear,p.ornament],
            encounter:r.id===frame.id?frame.encounter:r.id<frame.id?1000:-1,
            power:r.id===frame.id?power:null,long:r.kind==='overflow',
            progress:r.id===frame.id?frame.progress:r.id<frame.id?1e4:-100})
          if(r.mesh.tubePage){
            gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,typeMap)
          }
          main=null
        }
      }
    }
    // A second view across the waterline captures actual arches, rails and skylights.
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,dummy)
    if(cabinet){
      silver(()=>{
        const r=cabinet.room
        bindRoom(r,false,true)
        if(cabinet.other)throughCamera(gl,main,cabinet.other)
        drawRoom(r.mesh,cabinet.planes,cabinet.eyeX,cabinet.eyeY-r.offset,cabinet.other?.eye[2]??z,false,0,cabinet.behind)
        if(cabinet.other)setCamera()
      },dummy)
      gl.activeTexture(gl.TEXTURE6)
    }
    const pools=visible.filter(r=>r.mesh.water&&r.offset<y+24&&r.offset+r.depth>y-24&&
      (study?.room!==r||study.water))
    if(pools.length&&!study?.buried||coatAmount>0){
      gl.bindFramebuffer(gl.FRAMEBUFFER,reflection);gl.viewport(0,0,mw,mh);draw(true)
      gl.bindFramebuffer(gl.FRAMEBUFFER,target)
      gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,mirror)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,coatAmount>0?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
      if(coatAmount>0)gl.generateMipmap(gl.TEXTURE_2D)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,w,h);draw(false)
    if(pools.length){
      // Resolve the underwater view before the surface covers it. Reuse
      // the full-resolution colour and depth targets used by the tape.
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,resolve)
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
      gl.bindFramebuffer(gl.FRAMEBUFFER,target)
      gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,dest)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      for(const r of pools){
        bindRoom(r);gl.bindVertexArray(r.mesh.vao)
        gl.drawElements(gl.TRIANGLES,r.mesh.water,r.mesh.indexType,r.mesh.count*r.mesh.step)
      }
    }
    gl.bindVertexArray(null)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,resolve)
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
    ambient(w,h,fl,clean)
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,dest)
    if(temporal){
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      const image=reconstruct(shot,shift,confidence)
      gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,image)
    }
    if(!temporal)prior=shot
    if(tape.pyramid(clean)){
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    }else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    tape.expose(w,h,frame,shot,previous)
    tables?.afterFrame()
  }
  return {ready,sizeAt,resize,render,upload,forecast,warm:ink.warm}
}
