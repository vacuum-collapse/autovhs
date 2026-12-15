# autovhs

**[Play No Through Way](https://vacuum-collapse.github.io/autovhs/)**

A camcorder was left running on 17 October 1996. Each new recording follows a different route through an impossible building.

Press **M** to hear the recording, **Space** to pause, **S** for tape settings and **F** for fullscreen. Drag to look around. The camera moves on its own. Copy a link from settings to return to a particular moment.

## Recordings

- [Riverside Tenpin](https://vacuum-collapse.github.io/autovhs/?start=bowling&seed=1&panic=0&zoom=1)
- [The glasshouse after closing](https://vacuum-collapse.github.io/autovhs/?start=glasshouse&seed=2&panic=0&zoom=1)
- [Below the deep end](https://vacuum-collapse.github.io/autovhs/?start=pool&seed=18&panic=0&drift=1)
- [The other side of the glass](https://vacuum-collapse.github.io/autovhs/?start=pool&seed=6&panic=0)
- [The scoreboard](https://vacuum-collapse.github.io/autovhs/?start=school&seed=1&panic=0)
- [The empty net](https://vacuum-collapse.github.io/autovhs/?start=school&seed=0&panic=0)
- [The security desk](https://vacuum-collapse.github.io/autovhs/?start=security&seed=6&panic=0&zoom=1&at=17)
- [Under the loading bay](https://vacuum-collapse.github.io/autovhs/?start=ramp&seed=2&panic=0&zoom=1&at=11)
- [Behind the wired glass](https://vacuum-collapse.github.io/autovhs/?start=hide&seed=4&panic=0&zoom=1&at=4)
- [The gymnasium](https://vacuum-collapse.github.io/autovhs/?start=school&seed=2592)
- [The municipal waiting room](https://vacuum-collapse.github.io/autovhs/?start=municipal&seed=2592)
- [The removal depot](https://vacuum-collapse.github.io/autovhs/?start=overflow&seed=417&density=1&clutter=.88&disorder=.94)
- [The rooms in the house](https://vacuum-collapse.github.io/autovhs/?start=enfilade&seed=2592)
- [The night shift](https://vacuum-collapse.github.io/autovhs/?start=laundry&seed=4&zoom=1&panic=0&score=0)
- [An empty floor](https://vacuum-collapse.github.io/autovhs/?classic=1&seed=6523)

A saved seed repeats the same recording. Start a new tape with a different seed to see another version of a room. Some visits stay quiet. For more examples, see the [field notes on alternate takes](_source/TAKES.md).

This experience contains flickering lights and handheld motion. Use a current browser with WebGL 2. Sound is generated locally. The player does not request access to a camera or microphone.

## Run and modify AutoVHS

The [editable source](_source/) includes the room generators, camera and tape effects, sound, artwork, tests and packaging scripts. The project was developed under the name *No Through Way*.

From the repository root, run this command with Python 3 and open [the local player](http://127.0.0.1:8362/).

```sh
python3 -m http.server 8362 --bind 127.0.0.1 --directory _source/dist
```

Edit the files in [`_source/dist`](_source/dist/) and refresh the browser to try your changes. See the [build instructions](_source/PUBLISHING.md) to generate a standalone HTML file or a GitHub Pages release.

## License

AutoVHS is an independent, Backrooms-inspired project. Its original code, documentation and artwork are available under the [MIT License](LICENSE), to the extent the contributors hold rights in them. You can use, modify and share the project, including commercially, with the copyright and license notice. The software is provided as is, without warranty.

The Liberation Fonts lettering retains its [SIL Open Font License](lettering-license.txt). No rights are granted in third-party Backrooms stories, images, films or other works.
