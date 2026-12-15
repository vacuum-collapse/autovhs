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
def source(module):
    js=(src/(module+'.js')).read_text()
    js=re.sub(r'^import .*?\n','',js,flags=re.M)
    return js
def module(name,bindings):
    code=source(name)
    # Keep test-only exports local. The tape deck and the time stepper
    # both export transport, but the player only imports the latter.
    # Looking up names from the import graph also handles compound consts.
    code=re.sub(r'^export ', '', code, flags=re.M)
    names=','.join(item for item,dep in bindings.items() if dep==name)
    return 'const {'+names+'}=(()=>{\n'+code+'\nreturn {'+names+'}})();\n'
def bundle(entry):
    # Traverse the same graph as the browser. Shared references in the
    # plan/gaze cycle are used only inside functions, after initialization.
    ordered=[]
    seen=set()
    bindings={}
    def visit(name):
        if name in seen:return
        seen.add(name)
        code=(src/(name+'.js')).read_text()
        imports=re.findall(r"^import \{(.*)\} from '\./([a-z0-9-]+)\.js'$",code,re.M)
        assert len(imports)==len(re.findall(r'^import ',code,re.M)),name
        for items,dep in imports:
            visit(dep)
            for item in items.split(','):
                item=item.strip()
                assert bindings.setdefault(item,dep)==dep,(item,name,dep)
        ordered.append(name)
    visit(entry)
    code=''.join(module(i,bindings) for i in ordered if i!='main')
    if entry=='main':
        # Only the entry's own imports may enter the player's scope.
        # A helper imported by a remote module (e.g. the terminal's
        # frame transform) can legally share a player variable's name.
        script=(src/'main.js').read_text()
        names=','.join(re.findall(r"^import \{(.*)\} from ",script,re.M))
        return 'const {'+names+'}=(()=>{\n'+code+'\nreturn {'+names+'}})();\n'
    return code
worker="'use strict';\n"+bundle('build')
maps=[image_url(src/f'map{i}.webp') for i in range(10)]
pages={p.stem[6:]:image_url(p) for p in sorted(src.glob('print-*.webp'))}
player=bundle('main')+source('main')
player=player.replace("new Worker(new URL('./build.js',import.meta.url),{type:'module'})","new Worker(offlineURL)")
player=player.replace("im.src='./map'+i+'.webp'","im.src=offlineArt[i]")
player=player.replace("const src='./print-'+key+'.webp'","const src=offlinePages[key]")
player="'use strict';\nconst offlineBuilder="+json.dumps(worker)+";\nconst offlineURL=URL.createObjectURL(new Blob([offlineBuilder],{type:'text/javascript'}));\nconst offlineArt="+json.dumps(maps)+";\nconst offlinePages="+json.dumps(pages)+";\n"+player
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

