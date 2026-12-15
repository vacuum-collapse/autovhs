// A plain global in each fresh VM, as in a dedicated worker. Node's
// contextifying proxy can make arithmetic-heavy worker tests prohibitively
// slow. Preserve the same isolated realm and exact player/worker scripts.
import vm from 'node:vm'
export function isolated(script,globals){
  const standard=vm.constants?.DONT_CONTEXTIFY
  const context=standard?Object.assign(vm.createContext(standard),globals):vm.createContext(globals)
  if(typeof script==='string')script=new vm.Script(script)
  script.runInContext(context)
  return context
}

// Evaluate the packaging prelude in its own realm, stopping before
// the worker URL is created. This also reads older inline builders.
export function builderSource(html){
  const start=html.indexOf('<script>')
  const end=html.indexOf('\nconst offlineURL=',start)
  if(start<0||end<0)throw Error('Missing inline tape builder')
  const code=html.slice(start+8,end)+'\nglobalThis.source=offlineBuilder'
  return isolated(code,{}).source
}
