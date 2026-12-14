// Regression for colored lines at the boundary of the camcorder display.
// Check the production CSS, or the actual embedded stylesheet from a pack.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const css=process.argv[2]
  ?readFileSync(process.argv[2],'utf8').match(/<style>([\s\S]*?)<\/style>/)[1]
  :readFileSync('dist/tape.css','utf8')
let rules=0
for(const [,selector,body] of css.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)){
  if(!/#finder\s*(,|\)|$)/.test(selector))continue
  assert.doesNotMatch(body,/(?:^|;)\s*(?:-webkit-)?(?:filter|backdrop-filter|opacity|box-shadow|will-change|transform)\s*:/,selector)
  rules++
}
assert(rules>0)
const label=()=>({dataset:{},replaceChildren(child){this.firstElementChild=child}})
const nodes={clock:label(),hour:{...label(),nextElementSibling:label()},status:label()}
let paintings=0
globalThis.document={
  getElementById:id=>nodes[id],querySelector:id=>nodes[id.slice(1)],
  createElement(type){
    assert.equal(type,'canvas')
    const cv={getContext:()=>ctx}
    const ctx={
      beginPath(){this.cells=0},
      rect(x,y,w,h){
        assert(x>0 && y>0 && x+w<cv.width && y+h<cv.height,'glyph clipped')
        this.cells++
      },
      fill(){assert(this.cells>0 && this.shadowBlur>0);paintings++},
      fillRect(){assert.equal(this.shadowColor,'transparent');assert.equal(this.globalCompositeOperation,'source-atop')}
    }
    return cv
  }
}
const {counter}=await import('./dist/display.js')
counter(16,false)
assert.equal(paintings,4)
counter(16.99,false)
assert.equal(paintings,4)
counter(22,false)
assert.equal(paintings,5)
assert.equal(nodes.clock.dataset.v,'00:00:22')
counter(22,true)
assert.equal(nodes.status.dataset.v,'PAUSE')
assert.equal(paintings,6)
counter(780,false)
assert.equal(nodes.hour.dataset.v,'12:00 AM')
assert.equal(nodes.hour.nextElementSibling.dataset.v,'OCT. 18 1996')
assert.equal(paintings,10)
console.log('Viewfinder styles, glyph bounds, local shadows, pause, caching and midnight passed.')
