from pathlib import Path
import argparse,base64,hashlib,json,re
args=argparse.ArgumentParser(description="Build No Through Way for offline playback or a static web host.")
args.add_argument('output',type=Path,help="HTML file to write")
args.add_argument('--pages',action='store_true',help="Keep WebP files beside the HTML for on-demand loading")
opts=args.parse_args()
path=opts.output
path.parent.mkdir(parents=True,exist_ok=True)
src=Path('dist')
def image_url(file):
    data=file.read_bytes()
    if opts.pages:
        # Relative URLs also work when Pages serves the game under /repo/.
        # A paper sheet is fetched only when its rooms enter the stream.
        name=file.stem+'-'+hashlib.sha256(data).hexdigest()[:12]+'.webp'
        (path.parent/name).write_bytes(data)
        return './'+name
    return 'data:image/webp;base64,'+base64.b64encode(data).decode()
def symbols(items):
    for spec in items.split(','):
        names=re.split(r'\s+as\s+',spec.strip())
        assert 1<=len(names)<=2 and all(n.isidentifier() for n in names),spec
        yield names[0],names[-1]

# Flatten each graph while keeping imports scoped to their source.
# Two buildings can both export a basket, for example. Give only the
# second binding a private name and restore its local spelling inside
# the importing closure. Typical imports stay live through plan cycles.
owners={}
originals={}
def binding(dep,item):
    key=item if owners.setdefault(item,dep)==dep else '$'+dep.replace('-','_')+'$'+item
    originals[key]=item
    return key

def source(module):
    js=(src/(module+'.js')).read_text()
    def local(match):
        refs=((alias,binding(match[2],item)) for item,alias in symbols(match[1]))
        return ''.join(f'const {alias}={name}\n' for alias,name in refs if alias!=name)
    js=re.sub(r"^import \{(.*)\} from '\./([a-z0-9-]+)\.js'\n",local,js,flags=re.M)
    return js
def module(name,bindings):
    code=source(name)
    # Keep test-only exports local. The tape deck and the time stepper
    # both export transport, but the player only imports the latter.
    # Looking up names from the import graph also handles compound consts.
    code=re.sub(r'^export ', '', code, flags=re.M)
    keys=[item for item,dep in bindings.items() if dep==name]
    names=','.join(keys)
    exports=','.join(key if originals[key]==key else key+':'+originals[key] for key in keys)
    return 'const {'+names+'}=(()=>{\n'+code+'\nreturn {'+exports+'}})();\n'
def graph(entry):
    # Traverse the same graph as the browser. Shared references in the
    # plan/gaze cycle are used only inside functions, after initialization.
    ordered=[]
    seen=set()
    bindings={}
    uses={}
    def visit(name):
        if name in seen:return
        seen.add(name)
        uses[name]=[]
        code=(src/(name+'.js')).read_text()
        imports=re.findall(r"^import \{(.*)\} from '\./([a-z0-9-]+)\.js'$",code,re.M)
        assert len(imports)==len(re.findall(r'^import ',code,re.M)),name
        for items,dep in imports:
            visit(dep)
            for original,alias in symbols(items):
                item=binding(dep,original)
                uses[name].append(item)
                assert bindings.setdefault(item,dep)==dep,(item,name,dep)
        ordered.append(name)
    visit(entry)
    return ordered,bindings,uses

# The walk and the mesh worker use the same planners. Ship the intersection
# of their import graphs only once. It is closed under imports, so neither
# side has to see the other's private modules or mutable state. In each
# realm a call creates a fresh set of lexical bindings. Function source
# round trips without eval, base64 or an additional HTTP request.
graphs={entry:graph(entry) for entry in ['main','build']}
common=set(graphs['main'][0]).intersection(graphs['build'][0])
shared={}
ports={}
for entry,(order,bindings,uses) in graphs.items():
    imports=[]
    for name in order:
        for item in uses[name]:
            dep=bindings[item]
            if name in common:
                assert dep in common,(name,item,dep)
            if dep in common:
                assert shared.setdefault(item,dep)==dep,(item,dep)
                if name not in common:imports.append(item)
    ports[entry]=','.join(dict.fromkeys(imports))

public=','.join(sorted({item for port in ports.values() for item in port.split(',') if item}))
core=''.join(module(i,shared) for i in graphs['main'][0] if i in common)
foundation='function tapeBuildings(){\n'+core+'return {'+public+'}\n}\n'
def bundle(entry):
    ordered,bindings,uses=graphs[entry]
    code='const {'+ports[entry]+'}=tapeBuildings();\n'
    code+=''.join(module(i,bindings) for i in ordered if i not in common and i!='main')
    if entry=='main':
        # Only the entry's own imports may enter the player's scope.
        # A helper imported by a remote module (e.g. the terminal's
        # frame transform) can legally share a player variable's name.
        names=','.join(dict.fromkeys(uses[entry]))
        return 'const {'+names+'}=(()=>{\n'+code+'\nreturn {'+names+'}})();\n'
    return code
worker='function tapeWorker(){\n'+bundle('build')+'}\n'
maps=[image_url(src/f'map{i}.webp') for i in range(10)]
pages={p.stem[6:]:image_url(p) for p in sorted(src.glob('print-*.webp'))}
player=bundle('main')+source('main')
player=player.replace("new Worker(new URL('./build.js',import.meta.url),{type:'module'})","new Worker(offlineURL)")
player=player.replace("im.src='./map'+i+'.webp'","im.src=offlineArt[i]")
player=player.replace("const src='./print-'+key+'.webp'","const src=offlinePages[key]")
workerURL="""const offlineBuilder="'use strict';\\n"+tapeBuildings.toString()+"\\n("+tapeWorker.toString()+")();";
const offlineURL=URL.createObjectURL(new Blob([offlineBuilder],{type:'text/javascript'}));
"""
player="'use strict';\n"+foundation+worker+workerURL+"const offlineArt="+json.dumps(maps)+";\nconst offlinePages="+json.dumps(pages)+";\n"+player
assert 'import.meta' not in player and '</script' not in player
html=(src/'index.html').read_text()
html=re.sub(r'  <link rel="(?:modulepreload|preload)".*?\n','',html)
html=html.replace('  <script type="module" src="./prime.js" async></script>','')
html=html.replace('  <script type="module" src="./main.js"></script>','')
html=html.replace('<link rel="stylesheet" href="./tape.css">','<style>'+ (src/'tape.css').read_text() +'</style>')
html=html.replace('</head>','<!--\n'+(Path('../LICENSE')).read_text()+'\n'+(src/'lettering-license.txt').read_text()+'-->\n</head>')
html=html.replace('</body>','<script>\n'+player+'\n</script></body>')
assert 'src="./' not in html and 'href="./' not in html
if opts.pages:
    html=html.replace('</head>','<link rel="preload" href="'+maps[0]+'" as="image" type="image/webp" fetchpriority="low">\n</head>')
path.write_text(html)
print(path.resolve(),path.stat().st_size)

