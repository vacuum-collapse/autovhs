// Run with node check-offline.mjs [path-to-packed-html]. No browser needed.
// Test the actual bundled player, its Blob worker, mesh transfers, walk and
// render dispatch. DOM and WebGL calls are stubs. No image is rasterized.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import {isolated} from './offline-context.mjs'
function pack(){
  const dir=mkdtempSync(join(tmpdir(),'ntw-'))
  try{
    const out=join(dir,'tape.html')
    execFileSync('python3',['pack-standalone.py',out])
    return readFileSync(out,'utf8')
  }finally{rmSync(dir,{recursive:true,force:true})}
}
const html=process.argv[2]?readFileSync(process.argv[2],'utf8'):pack()
const src=html.match(/<script>([\s\S]*?)<\/script>/)[1]
const script=new Script(src+'\n;globalThis.state=()=>({ready,frame,rooms})')
const noop=()=>{}
for(const [start,expected,seed=2592] of [
  ['lobby',['lobby','shutter']],
  ['hide',['witness','below'],4],
  ['projection',['assembly','arcade'],6],
  ['security',['assembly','ramp'],6],
  ['ramp',['ramp','undercroft'],2],
  ['glasshouse',['glasshouse','gallery','library']],
  ['bowling',['bowling','promenade','cinema']],
  ['ferry',['ferry','hotel','atrium']],
  ['studio',['studio','house','bathroom']],
  ['promenade',['promenade','cinema']],
  ['classrooms',['classrooms','offices']],
  ['enfilade',['enfilade','gallery']],
  ['overflow',['overflow','gallery']],
  ['cinema',['cinema','gallery']],
  ['mall',['mall','showroom','banquet']],
  ['extension',['cubicles','forks']],
  ['showroom',['showroom','gallery','house']],
  ['library',['library','gallery','municipal']],
  ['banquet',['banquet','hotel']],
  ['cloakroom',['cloakroom','gallery']],
  ['municipal',['municipal','salon','archive']],
  ['salon',['salon','municipal']],
  ['house',['house','bathroom']],
  ['forks',['forks','archive']],
  ['offices',['offices','forks']],
  ['laundry',['laundry','dogleg','narrow']],
  ['gates',['concourse','school']],
  ['sorting',['sorting','reception']],
  ['school',['school','pool','stairs']],
  ['security',['assembly','ramp','undercroft']],
  ['hotel',['hotel','atrium','concourse']]
]){
  if(process.argv.length>3&&!process.argv.slice(3).includes(start))continue
  let tick,requests=[],images=0,draws=0,overlays=0,groups=0
  const multi=process.env.MULTI==='1'&&{
    multiDrawElementsWEBGL(mode,counts,a,type,starts,b,n){
      assert(n>1&&a+n<=counts.length&&b+n<=starts.length)
      for(let i=0;i<n;i++){
        assert(counts[a+i]>0&&counts[a+i]%3===0&&starts[b+i]>=0)
        if(i)assert(starts[b+i]>starts[b+i-1])
      }
      groups++
      draws+=n
    }
  }
  const gl=new Proxy({
    getExtension:key=>key==='WEBGL_multi_draw'?multi:null,
    checkFramebufferStatus:()=>0,getParameter:()=>4,getShaderParameter:()=>true,getProgramParameter:()=>true,
    getActiveUniform:()=>({name:'stub'}),drawElements:()=>draws++,drawArrays:()=>overlays++
  },{get:(obj,p)=>obj[p]??(/^[A-Z]/.test(p)?0:noop)})
  const node=()=>({style:{},dataset:{},addEventListener:noop,replaceChildren:noop,
    classList:{add:noop,remove:noop,contains:()=>false},
    clientWidth:640,clientHeight:480,getContext:k=>k==='2d'?{fillRect:noop,beginPath:noop,rect:noop,fill:noop}:gl})
  const element=()=>({...node(),nextElementSibling:node()})
  class Worker{
    constructor(blob){
      let note
      const self={postMessage:(data,transfer)=>{
        if(data.forecast){
          assert(!note&&!data.v&&!data.i&&!transfer)
          note=data
          this.onmessage({data:structuredClone(data)})
          return
        }
        assert(note&&note.id===data.id&&note.kind===data.kind&&note.finishes===data.finishes)
        assert.equal(note.lots?.count||0,data.lots?.count||0)
        note=null
        assert(data.v.length&&data.i.length&&data.packed&&data.banks.length*8===data.v.byteLength)
        this.onmessage({data:structuredClone(data,{transfer})})
      }}
      isolated(blob,{self,atob,Math,Float32Array,Uint32Array,Uint8Array})
      this.run=self.onmessage
    }
    postMessage(data){requests.push(()=>this.run({data}))}
  }
  const ctx={Math,Worker,window:{},location:{search:'?start='+start+'&seed='+seed+(start==='school'?'&transfer=potato':'')},
    document:{body:node(),documentElement:{},getElementById:element,querySelector:element,
      createElement:element,addEventListener:noop},console:{error:e=>{throw e}},
    addEventListener:noop,requestAnimationFrame:f=>{tick=f;return 1},clearTimeout,
    Blob:class{constructor([src]){this.src=src}},URL:{createObjectURL:b=>b.src},URLSearchParams,
    Image:class{async decode(){
      if(this.src.startsWith('./')){
        // Pages resolves the artwork beside the document, even under a
        // nested project URL. Verify each asset the player actually asks for.
        const url=new URL(this.src,'https://example.org/no-through-way/?seed=2592')
        assert.match(url.pathname,/^\/no-through-way\/(?:map\d|print-[a-z]+)-[a-f0-9]{12}\.webp$/)
        const file=readFileSync(join(dirname(process.argv[2]),this.src))
        assert.equal(file.toString('ascii',8,12),'WEBP')
        assert(this.src.endsWith('-'+createHash('sha256').update(file).digest('hex').slice(0,12)+'.webp'))
      }else assert(this.src.startsWith('data:image/webp;base64,UklGR'))
      images++
    }}}
  const sandbox=isolated(script,ctx)
  await new Promise(resolve=>setImmediate(resolve))
  const seen=new Set()
  for(let i=0;i<(['overflow','bowling','ferry','studio'].includes(start)?2500:1500)&&seen.size<expected.length;i++){
    if(requests.length){
      while(requests.length)requests.shift()()
      await new Promise(resolve=>setImmediate(resolve))
    }
    const draw=tick
    tick=null
    draw(10+i*100)
    const {ready,frame:f}=sandbox.state()
    assert(ready&&Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch))
    seen.add(f.kind)
  }
  assert.deepEqual([...seen],expected)
  assert(images>=10&&images<=10+seen.size+3&&draws>0&&overlays>0)
  if(['mall','cinema'].some(s=>seen.has(s)))assert(images>10)
  if(multi&&start==='mall')assert(groups>0)
  console.log('Offline OK',start,seed,[...seen],{images,draws,overlays,...(multi?{groups}:{})})
}
