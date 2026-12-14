// Export only the aligned geometry and light of the original project.
import {build} from '../../dist/build.js'
import {lobbyBounce} from '../../dist/bounce.js'
const examples=[]
const {v}=build({id:0,seed:2578,examples,exportMesh:true})
const y=Buffer.from(lobbyBounce,'base64')
let j=0
const rows=[]
for(let i=0;i<v.length;i+=12){
  const m=v[i+6]
  if(m>4&&m!==38&&m!==39)continue
  if(examples[i/12]){
    const target=.013+3.2*(y[j+1]/255)**2
    rows.push(v[i+1],m,target,...examples[i/12])
  }
  j+=3
}
if(j!==y.length)throw Error("Geometry differs from the original light bake")
process.stdout.write(Buffer.from(new Float32Array(rows).buffer))
