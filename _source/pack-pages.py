"""Make a browser-uploadable static release for a project or user Pages site."""
from argparse import ArgumentParser
from pathlib import Path
from subprocess import run
from sys import executable
from urllib.parse import urlparse
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
import re
import shutil

cli=ArgumentParser(description=__doc__)
cli.add_argument('out',type=Path)
cli.add_argument('--url',required=True,help='Public Pages base address for README links')
args=cli.parse_args()
base=args.url.rstrip('/')+'/'
url=urlparse(base)
if (url.scheme!='https' or not url.hostname or url.username or url.password or
    url.query or url.fragment or not re.fullmatch(r'https://[A-Za-z0-9._/-]+/',base)):
    cli.error('Choose the public HTTPS address of the published site.')
out=args.out.resolve()
archive=out.with_name(out.name+'.zip')
if (out.exists() and any(out.iterdir())) or archive.exists():
    cli.error('Choose an empty directory and an unused zip name.')
out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parent
run([executable,'pack-standalone.py','--pages',str(out/'index.html')],cwd=root,check=True)
shutil.copyfile(root.parent/'LICENSE',out/'LICENSE')
shutil.copyfile(root/'dist/lettering-license.txt',out/'lettering-license.txt')
(out/'README.md').write_text(f"""# autovhs

**[Play No Through Way]({base})**

A camcorder was left running on 17 October 1996. Each new recording follows a different route through an impossible building.

Press **M** to hear the recording, **Space** to pause, **S** for tape settings and **F** for fullscreen. Drag to look around. The camera moves on its own. Copy a link from settings to return to a particular moment.

## Night service

- [Overnight car ferry]({base}?start=ferry&seed=2592&panic=0&zoom=1) · [Skip to the open deck]({base}?start=ferry&seed=2592&panic=0&zoom=1&at=36.57). Watch the water between the two ships.
- [Television studio]({base}?start=studio&seed=2592&panic=0&zoom=1) · [Skip to the kitchen]({base}?start=studio&seed=2592&panic=0&zoom=1&at=25.79). Remember the number from the draw. Look through the front door on Bay Road.

Try a different seed for a [quiet crossing]({base}?start=ferry&seed=2&panic=0&zoom=1&at=32) or a [studio without a draw]({base}?start=studio&seed=7&panic=0&zoom=1).

## At the edge of the frame

These six links start a few steps before something happens. Press **M** to catch the first sound. The operator may keep walking or turn too late. You can drag to follow the action yourself.

- [Across the court]({base}?start=school&seed=12&panic=0&zoom=1&at=22.94)
- [Through the jetway]({base}?start=gates&seed=6&panic=0&zoom=1&at=22.28)
- [A wake in the second pool]({base}?start=pool&seed=10&panic=0&zoom=1&at=18.42)
- [The late shift]({base}?start=atrium&seed=4&panic=0&zoom=1&at=11.38)
- [A draft by the waiting chairs]({base}?start=columns&seed=15&panic=0&zoom=1&at=2.77)
- [The lane oiler]({base}?start=bowling&seed=0&panic=0&zoom=1&at=12.37)

## More recordings

- [Riverside Tenpin]({base}?start=bowling&seed=1&panic=0&zoom=1)
- [The glasshouse after closing]({base}?start=glasshouse&seed=2&panic=0&zoom=1)
- [Below the deep end]({base}?start=pool&seed=18&panic=0&drift=1)
- [The other side of the glass]({base}?start=pool&seed=6&panic=0)
- [The scoreboard]({base}?start=school&seed=1&panic=0)
- [The empty net]({base}?start=school&seed=0&panic=0)
- [The security desk]({base}?start=security&seed=6&panic=0&zoom=1&at=17)
- [Under the loading bay]({base}?start=ramp&seed=2&panic=0&zoom=1&at=11)
- [Behind the wired glass]({base}?start=hide&seed=4&panic=0&zoom=1&at=4)
- [The gymnasium]({base}?start=school&seed=2592)
- [The municipal waiting room]({base}?start=municipal&seed=2592)
- [The removal depot]({base}?start=overflow&seed=417&density=1&clutter=.88&disorder=.94)
- [The rooms in the house]({base}?start=enfilade&seed=2592)
- [The night shift]({base}?start=laundry&seed=4&zoom=1&panic=0&score=0)
- [An empty floor]({base}?classic=1&seed=6523)

A saved seed repeats the same recording. Start a new tape with a different seed to see another version of a room. Some visits stay quiet.

This experience contains flickering lights and handheld motion. Use a current browser with WebGL 2. Sound is generated locally. The player does not request access to a camera or microphone.

## License

AutoVHS is an independent, Backrooms-inspired project. Its original code, documentation and artwork are available under the [MIT License](LICENSE), to the extent the contributors hold rights in them. You can use, modify and share the project, including commercially, with the copyright and license notice. The software is provided as is, without warranty.

The Liberation Fonts lettering retains its [SIL Open Font License](lettering-license.txt). No rights are granted in third-party Backrooms stories, images, films or other works.
""",encoding='utf8')
html=(out/'index.html').read_text()
assert all(x not in html for x in ('appgprj_', 'chatgpt.site', '/workspace/', 'data:image/webp;base64,'))
images=list(out.glob('*.webp'))
assert len(images)==len(list((root/'dist').glob('*.webp')))
for image in images:
    original,stamp=image.stem.rsplit('-',1)
    data=image.read_bytes()
    assert data==(root/'dist'/(original+'.webp')).read_bytes()
    assert hashlib.sha256(data).hexdigest()[:12]==stamp
    assert './'+image.name in html
files=sorted(out.iterdir())
assert len(files)<100 and all(p.stat().st_size<25_000_000 for p in files)
with ZipFile(archive,'x',ZIP_DEFLATED,compresslevel=6) as z:
    for p in files:
        z.write(p,p.name)
with ZipFile(archive) as z:
    assert z.testzip() is None
    assert set(z.namelist())=={f.name for f in files}
print(len(files),'files',archive,archive.stat().st_size)
