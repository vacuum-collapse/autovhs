// Unlike the conveyor in a return rack, a ball on the maple is rolling
// freely, slowing to rest a metre short of the foul line. The sound source
// and contact patch use this same displacement in the local lane axis.
const coast=4.82,run=16.271
export function returningBall(age){
  const u=Math.max(0,Math.min(1,age/coast))
  return run*u*(2-u)
}
const travel=`(${run}*coast*(2.-coast))`
export const bowlingMotionVS=`
  if(kind==591){
    float coast=clamp(background.w/${coast},0.,1.);
    float d=${travel};
    P.xy-=uv*d;
    vec2 v=vec2(dot(N.xy,uv),N.z);
    float angle=-d/.108;
    vec2 spin=vec2(cos(angle),sin(angle));
    local=vec3(dot(v,spin),dot(N.xy,vec2(-uv.y,uv.x)),dot(v,vec2(-spin.y,spin.x)));
  }
  if(kind==592)local.y=point.y;
  if(kind==593){
    float feed=0.;
    for(int i=0;i<5;i++){
      float dt=background.w-.05-.25*float(i);
      feed+=.0571*smoothstep(.0,.097,dt);
    }
    float flex=feed*uv.y;
    P.z+=flex-.57*flex*flex;
    P.xy+=N.xy*(.9*flex*flex+.003*sin(background.w*27.+4.*uv.y)*uv.y);
  }
`
export const bowlingMotionFS=`
  if(kind==591){
    vec3 ball=normalize(local);
    vec3 chip=tex(wear,ball.xy*.49+ball.z*.41);
    // Finger holes rotate with the swirled resin from one board to the next.
    float a=min(length(ball.xy-vec2(.19,-.183)),length(ball.xy+vec2(.201,.143)));
    float hole=min(a,length(ball.xy-vec2(.02,.344)));
    c=vec3(.91,.46,.23)+vec3(.47,.83,.41)*chip.r+.32*sin(19.*ball.x+5.*chip.g);
    float light=ball.z<0.?1.:smoothstep(.072,.122,hole);
    c*=.082+.918*light;
    highlight(reflect(-v,n),.076,.728*light);
  }else if(kind==593){
    float stepper=step(.017,fract(uv.y*17.));
    float holes=smoothstep(.008,.015,length(vec2(abs(uv.x-.5)-.449,fract(uv.y*14.)-.5)));
    float ink=smoothstep(.17,.42,hash(floor(uv*vec2(29.,34.))))*step(.12,uv.x)*step(uv.x,.89);
    c=vec3(.87,.884,.719)*holes*(.711+.289*stepper)*
      (1.-.62*ink*step(.33,fract(uv.y*34.))*smoothstep(.0,.5,uv.y));
  }else`
export const bowlingShade=`
    if(kind==592&&abs(uv.x)+abs(uv.y)>1.5){
      float coast=clamp(background.w/${coast},0.,1.);
      vec2 centre=background.xy-.5*uv*${travel};
      if(background.w>=0.){
        vec2 delta=P.xy-centre;
        float shade=dot(delta,delta);
        c*=1.-.41*exp(-39.*shade)-.51*exp(-167.*shade);
        vec2 ghost=delta-.108*v.xy/max(.1,v.z);
        spec+=vec3(.328,.055,.017)*exp(-69.*dot(ghost,ghost));
      }
    }`
