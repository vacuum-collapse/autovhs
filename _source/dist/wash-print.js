import {printUV} from './printing.js'
// x is the first visible edge, z the lower edge. The facing vector also
// fixes the reading direction on the two sides of the dirty/clean divide.
export function washPrint(api,key,p,w,h,normal,light,m=600){
  const [x,y,z]=p,[a,b]=normal
  const corner=(u,v)=>api.vert([x-u*b*w,y+u*a*w,z+(1-v)*h],normal,m,...printUV(key,u,v),light)
  api.quad(corner(0,0),corner(1,0),corner(0,1),corner(1,1))
}
