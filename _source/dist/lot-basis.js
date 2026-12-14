// Column axes in a right-handed frame. Use the same convention for the
// physical hull, authoring transforms and the GPU's per-instance matrix.
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-b[0]*a[1]]
const unit=a=>scale(a,1/(Math.sqrt(dot(a,a))||1))
const identity=[[1,0,0],[0,1,0],[0,0,1]]
function spin([x,y,z]){
  const {sin,cos}=Math
  const sx=sin(x),cx=cos(x),sy=sin(y),cy=cos(y),sz=sin(z),cz=cos(z)
  return [[cy*cz,cy*sz,-sy],[sx*sy*cz-cx*sz,sx*sy*sz+cx*cz,sx*cy],
          [cx*sy*cz+sx*sz,cx*sy*sz-sx*cz,cx*cy]]
}
function rotate([a,b,c],[x,y,z]){
  return [a[0]*x+b[0]*y+c[0]*z,a[1]*x+b[1]*y+c[1]*z,a[2]*x+b[2]*y+c[2]*z]
}
const transposed=(basis,v)=>[dot(basis[0],v),dot(basis[1],v),dot(basis[2],v)]
const combine=(a,b)=>b.map(v=>rotate(a,v))
export const lotBasis={plus,minus,scale,dot,cross,unit,identity,spin,rotate,transposed,combine}
