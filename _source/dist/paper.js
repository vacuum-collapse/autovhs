// The original wheat sheet is an image of several already hung
// lengths. It isn't periodic, and has two physical joins of its own.
// These registration marks are in source pixels (1254 square). Each
// selected region contains two complete stalk repeats side by side.
// See PAPER.md for the matching procedure and the splice test.
export const printRegister={width:1254,first:252.5,second:725.5,span:316,lead:221,repeat:754,cross:72}

const {width,first,second,span,lead,repeat,cross}=printRegister
export const wheatFinish=`
      // The texture gradients must describe one continuous sheet even
      // when the two neighbouring pixels belong to different strips.
      float wallKey=floor(seed*256.+.5)/256.;
      float run=(u.x+.0018*(finish.g-.5)+.0023*(dirt.g-.4))/.53+fract(wallKey*.723);
      float paperCut=hash(vec2(floor(run),wallKey+5.23));
      float size=${width}.;
      float repeatY=${repeat}.;
      vec2 plate=vec2(run*${span}.,-u.y*647.+wallKey*112.04+.56*(finish.b-.5));
      vec2 dx=dFdx(plate)/size,dy=dFdy(plate)/size;
      float startX=paperCut<.5?${first}:${second};
      float slack=clamp(.19+.36*upkeep.y+.76*abrasion,.0,1.1);
      // A fitter squares up the first drop, then loses up to a few mm
      // on later ones. Keep both masters on the same ink register.
      float pos=mod(plate.y+slack*3.1*(fract(paperCut*7.9)-.5),repeatY);
      vec2 sheet=vec2(startX+fract(run)*${span}.,${lead}.+pos)/size;
      vec3 printColor=textureGrad(wallpaper,sheet,dx,dy).rgb;
      if(pos<${cross}.){
        vec3 previous=textureGrad(wallpaper,sheet+vec2(0.,repeatY/size),dx,dy).rgb;
        float blend=smoothstep(.0,${cross}.,pos);
        printColor=mix(previous,printColor,blend);
      }
      float ink=dot(printColor,vec3(.27,.58,.15));
      vec3 pulp=mix(printColor,vec3(ink),.266)*vec3(1.026,1.053,.825);
      c=max(vec3(.064),pulp*(.91+1.78*(ink-.673)));
      // Paper edges touch, with slight shrinkage at tired joints. The
      // raised edge and its shadow sit on opposite sides of the gap.
      float lift=.53*(fract(run+.5)-.5);
      float radius=clamp(.29*fwidth(run),.00009,.119);
      float seam=.00021+.00041*slack;
      float crack=max(0.,min(seam,lift+radius)-max(-seam,lift-radius))/(2.*radius);
      float rim=exp(-abs(lift+.00148)*492.)*(1.-smoothstep(.0008,.011,radius));
      float side=exp(-abs(lift)*178.)*(1.-smoothstep(.003,.042,radius));
      float nick=.43+.72*slack*finish.b;
      c*=1.+.041*(paperCut-.5)-(.062*side+.62*crack)*nick+.135*rim*nick;
      // The printed ridges pick up a directional glint across the wall.
      // Estimate ink slope per metre after anisotropic filtering.
      vec2 tx=dFdx(u),ty=dFdy(u);
      vec2 d=dFdx(ink)*vec2(ty.y,-ty.x)+dFdy(ink)*vec2(-tx.y,tx.x);
      float det=tx.x*ty.y-ty.x*tx.y;
      vec2 emboss=clamp(-.00058*d*sign(det)/max(abs(det),1.e-8),vec2(-.11),vec2(.11));
      c*=1.-.56*emboss.y;
`

// The three corners needed by a triangle sample overlapping cuttings of
// the same weave. Edge endpoints share the same cuttings.
// Their weighted sum preserves mean and local variance. Keep the pile
// direction continuous, even on the opposite side of a join.
export const napSample=`
vec3 napAt(vec2 delta,vec2 key,vec2 dx,vec2 dy){
  vec2 shift=vec2(hash(key+vec2(1.47,12.41)),hash(key.yx-vec2(13.13,32.74)));
  vec2 p=.5+delta*.305+.295*(shift-.5);
  return textureGrad(carpet,p,dx*1.27,dy*1.27).rgb-vec3(.5502,.4962,.3591);
}
`

export const broadloomFinish=`
    vec2 weave=local.yx*.594+vec2(.125,.287)+.004*(finish.gb-.5);
    vec2 base=local.xy*.254+.027*(dirt.rg-.36);
    vec2 weft=1.-abs(2.*fract(.5*base)-1.);
    vec2 cell=weave/.305,id=floor(cell);
    vec2 dx=dFdx(weave),dy=dFdy(weave);
    vec2 p=fract(cell),pivot=p.x>=p.y?vec2(1.,0.):vec2(0.,1.);
    vec3 weights=vec3(1.-max(p.x,p.y),abs(p.x-p.y),min(p.x,p.y));
    weights=weights*weights*(3.-2.*weights);
    vec3 influence=normalize(weights);
    vec3 rug=vec3(.5502,.4962,.3591)+
        influence.x*napAt(p,id,dx,dy)+influence.y*napAt(p-pivot,id+pivot,dx,dy)+
        influence.z*napAt(p-1.,id+1.,dx,dy);
    vec3 fibre=textureGrad(carpet,.034+.932*weft,dFdx(base),dFdy(base)).rgb;
`
