// Fixed 32-byte vertex payload for WebGL2. Keep positions and both UV
// channels as floats. A door label is only millimetres from its backing,
// and the gym floor carries an exact bank mask in the upper UV bits.
// Normals are signed 10-bit components. Irradiance includes highlights
// above 1 and negative marker values and needs a signed floating range.
const bits=new Uint32Array(1),value=new Float32Array(bits.buffer)
export function halfBits(x){
  // Round to the nearest representable binary16, ties to even. Used by
  // browsers predating Float16Array. Finite light samples only.
  value[0]=x
  const word=bits[0],sign=word>>>16&32768,exp=(word>>>23&255)-112
  if(exp<=0){
    if(exp< -10)return sign
    const mant=(word&8388607)|8388608,s=14-exp
    return sign|((mant+(1<<s-1)-1+(mant>>s&1))>>s)
  }
  if(exp>=31)return sign|31743
  const m=word&8388607
  return sign|Math.min(31743,(exp<<10)+((m+4095+(m>>13&1))>>13))
}

export function compress(room){
  const v=room.v,n=v.length/12
  const buffer=new ArrayBuffer(32*n)
  const f=new Float32Array(buffer),u=new Uint32Array(buffer)
  const native=typeof Float16Array!=='undefined'
  const h=native?new Float16Array(buffer):new Uint16Array(buffer)
  for(let i=0,j=0;i<v.length;i+=12,j+=8){
    f[j]=v[i];f[j+1]=v[i+1];f[j+2]=v[i+2]
    const x=v[i+3],y=v[i+4],z=v[i+5]
    // A few hand-authored normals on upholstered fittings are longer
    // than one. Preserve their direction instead of clipping one axis.
    const m=511/Math.max(1,Math.abs(x),Math.abs(y),Math.abs(z))
    u[j+3]=(Math.round(m*x)&1023)|((Math.round(m*y)&1023)<<10)|((Math.round(m*z)&1023)<<20)
    f[j+4]=v[i+7];f[j+5]=v[i+8]
    const k=j*2+12
    if(native){
      h[k]=v[i+9];h[k+1]=v[i+10];h[k+2]=v[i+11];h[k+3]=v[i+6]
    }else{
      h[k]=halfBits(v[i+9]);h[k+1]=halfBits(v[i+10]);h[k+2]=halfBits(v[i+11]);h[k+3]=halfBits(v[i+6])
    }
  }
  room.v=new Uint8Array(buffer)
  room.packed=true
}
