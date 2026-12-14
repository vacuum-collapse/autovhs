# Build AutoVHS

Run these commands from the repository root with Python 3. Use a fresh output directory for each Pages build. Replace the example URL with your own Pages address if you fork the project.

```sh
cd _source
python3 pack-pages.py --url https://vacuum-collapse.github.io/autovhs/ ../site-build
python3 pack-standalone.py ../autovhs.html
```

The first command creates a static site and a ZIP beside it. The second embeds the artwork and player in a single HTML file. Both builds include the license notices.

To check two opening scenes with Node.js, run the following command from the same directory.

```sh
node check-offline.mjs ../site-build/index.html school laundry
```

To update this repository's player, copy the new index.html and WebP files from site-build to the repository root. Keep the root README and license files. GitHub Pages serves the root of main.
