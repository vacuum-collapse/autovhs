import {stacksReflection} from './stacks-plan.js'
import {specification} from './interiors.js'
// Planar reflections for level finishes, including a shallow water
// surface at +42mm. The existing reflection target is shared. Only
// a finished floor in or just beyond this shot incurs the extra pass.
export function reflectionPlan(visible,y,scale,frame=null){
  let water=0,coat=0,weight=0,height=0
  for(const r of visible){
    // A prior section can affect the polish before its mesh is visible.
    const film=r.mesh||{waxed:reflectiveFloor(r,specification(r).stock),water:r.kind==='pool'&&r.custom?.wet?.length}
    let d=Math.max(0,r.offset-y,y-r.offset-r.depth)
    // Both landings of the ship use painted steel. No need to render a
    // second view along the carpeted passage and through the restaurant.
    if(r.kind==='ferry'){
      const local=y-r.offset
      if(local>20.9&&local<48.3)d=Math.max(d,11+Math.min(local-20.9,48.3-local))
      // At the rail the water fills the lower frame. Hand the same
      // reflector from deck to sea in the middle of the approach.
      if(local>=48.3&&local<66.17&&r.id===frame?.id&&Number.isFinite(frame.x)&&scale>0){
        const edge=r.custom.sign*frame.x-3.63,u=Math.min(1,Math.abs(edge)/1.07)
        scale*=u*u*(3-2*u)
        if(edge>0){
          // The fog-bank variant has no second hull to reflect.
          if(!r.custom.show.events.some(e=>e.kind==='sisterShip'))return [0,0]
          return [-6.98,scale]
        }
      }
    }
    // Inside the shopping centre, both courts share one reflection
    // target. Fade at the head of the stopped machines while the
    // reflected plane changes between the pavement and the landing.
    if(r.kind==='promenade'&&r.custom?.above&&film.waxed&&scale>0){
      const c=r.custom
      const offset=Math.min(y-r.offset-c.low,c.high-y+r.offset)+.745
      const f=Math.min(1,Math.abs(offset)/1.22)
      scale*=f*f*(3-2*f)
      if(offset>0)return [2*c.raised.z,scale]
    }
    if(r.kind==='mall'&&r.custom&&film.waxed&&scale>0){
      const c=r.custom
      const d=c.bridge+1.12-Math.abs(y-r.offset-c.centerY)
      const u=Math.min(1,Math.abs(d)/1.14)
      const cover=scale*u*u*(3-2*u)
      if(d>0)return [2*c.upper,cover]
      scale=cover
    }
    if(r.kind==='salon'&&r.custom?.steps?.length&&film.waxed&&scale>0){
      // Change planes halfway up each flight, hidden in the nosings.
      const [a,b]=r.custom.steps
      const centre=s=>s.y+.5*(s.count-1)*s.tread
      const edge=Math.min(y-r.offset-centre(a),centre(b)-y+r.offset)
      const u=Math.min(1,Math.abs(edge)/1.44)
      scale*=u*u*(3-2*u)
      if(edge>0)return [2*r.custom.landings.base,scale]
    }
    if(r.kind==='library'&&r.custom){
      if(r.custom.branch&&frame?.id===r.id&&Number.isFinite(frame.progress)&&scale>0&&
        r.mesh?.waxed!==false)return stacksReflection(r,frame,y-r.offset,scale)
      const u=y-r.offset
      // Only the two ground-floor rooms can use this level reflector.
      d=Math.max(d,10+Math.min(u-r.custom.south,r.custom.exitStart-u)*2)
    }
    if(film.water)water=Math.max(water,Math.min(1,(24-d)*.25))
    if(scale<=0||d>=17)continue
    if(film.waxed){
      const cover=Math.min(1,(17-d)/7)
      const importance=cover/(1.+d*d)
      coat=Math.max(coat,cover*scale)
      weight+=importance
      height+=importance*(r.kind==='house'?.016:r.kind==='bathroom'?.01:0)
    }
  }
  // Fade the small difference in plane height at a distant pool entrance.
  // Both floors remain lit in the same take, including shots looking back.
  return [water*.084+(1-water)*height/Math.max(.01,weight),coat]
}

// Called only once per mesh. If a family uses another room's fittings
// this should still refer to the material of its own floor.
export function reflectiveFloor(room,stock){
  return room.kind==='ferry'||room.kind==='studio'||
    room.kind==='enfilade'&&room.custom.apartment.rooms[0].floor!=='carpet'||
    stock>1||(room.kind==='concourse'&&room.custom?.scheme<2)||['pool','classrooms','mall','promenade','banquet','library','cloakroom','cinema','showroom','municipal','salon','school','atrium','laundry','house','bathroom'].includes(room.kind)
}

export const varnishFS=`
  // Sample a footprint in the reflected room. Mip width tracks finish
  // roughness in radians. A slightly anisotropic second pair of samples
  // stretches the reflection along the viewing direction at low angles.
  bool tileDeck=kind==23&&bath&&P.z>.0;
  if(!reflected&&!backView&&!recording&&polished>0.&&coatAmount>0.&&(tileDeck||abs(P.z-(abs(mirrorZ)>.19?mirrorZ*.5:0.))<.028)&&n.z>.97){
    float angle=1.-facing;
    float rough=clamp(.65*lobe.w+.013+.035*muck+.016*upkeep.z,.032,.21);
    float bright=clamp(polished*(1.12-.46*muck-.24*upkeep.z-.17*finish.r),0.,1.);
    float fresnel=.048+.77*angle*angle*angle*angle*angle;
#ifdef NTW_FERRY
    if(kind==930){
      bool weather=P.y-wing.y>48.41&&P.y-wing.y<66.17;
      fresnel=(weather?.188:.109)+.77*pow(angle,3.54);
      rough*=weather?.497:.698;
    }
#endif
#ifdef NTW_STUDIO
    if(kind==950||kind==961){
      fresnel=(kind==961?.239:.138)+.74*pow(angle,3.1);
      rough*=kind==961?.293:.424;
    }
#endif
#ifdef NTW_CLASSES
    if(kind==640||kind==641||kind==642){
      float seal=kind==641?.105:kind==640?.086:.073;
      fresnel=seal+.756*angle*angle*angle*angle;
    }
#endif
    if(kind==320||kind==680||kind==681)fresnel=.091+.781*angle*angle*angle*angle;
#ifdef NTW_STATION
    if(kind==95||kind==493)fresnel=(kind==493?.143:.087)+.747*angle*angle*angle*angle;
#endif
    float weight=coatAmount*bright*fresnel*(1.-smoothstep(13.,24.,dist));
    vec2 sampleAt=gl_FragCoord.xy/viewport;
    if(tileDeck){
      // Approximate the parallax between wet tiles and water with the
      // same reflection, evaluated at twice the deck-view distance.
      sampleAt-=vec2(rt.z,up.z)*lens*((P.z-.5*mirrorZ)/max(1.81,2.1*dist));
      weight*=.89;
    }
    vec2 slope=.006*(finish.gb-.5)+.0041*(dirt.rg-.5);
#ifdef NTW_STUDIO
    if(kind==961){
      float running=smoothstep(.71,2.38,takes.z)*(1.-smoothstep(mechanism.w+.97,mechanism.w+1.71,takes.z));
      vec2 drops=tex(patina,local.xy*1.73+wing.z*vec2(.73,.446)).rg-.5;
      slope+=vec2(.003,.012)*(finish.br-.5)+running*vec2(.006,.026)*drops;
    }
#endif
    sampleAt+=slope*(.44+angle);
    // Keep fine joints sharply legible where a cabinet or a door meets
    // the floor. The image of its upper third has a much broader footprint.
    float spread=rough*(.126+.161*angle);
    vec2 axis=vec2(0.,spread*angle*.793);
    float lod=log2(max(1.,viewport.y*.52*spread));
    vec3 shine=textureLod(mirrorMap,sampleAt,lod).rgb*.5;
    shine+=.25*(textureLod(mirrorMap,sampleAt+axis,lod).rgb+
                 textureLod(mirrorMap,sampleAt-axis,lod).rgb);
    vec3 body=max(film,vec3(0.));
    film=sqrt(mix(body*body,shine*shine,weight));
  }
`
