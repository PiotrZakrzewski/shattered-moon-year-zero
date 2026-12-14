# Shattered Moon Year Zero

A science-fiction space horror setting on Dione, a shattered moon of Saturn.

The static site is in `docs/`. Open `docs/index.html` to read it locally. For GitHub Pages, publish from the `main` branch and the `/docs` folder.

## Maintaining the guide

Edit articles directly in `docs/`. Keep page names and fragment IDs stable for bookmarks. Use **Start here** for orientation and history, **Atlas** for places and routes, **Environment** for physical conditions, and **Life on Dione** for people and the systems they depend on. Link to the main account of a subject from other chapters.

- For a new topic, give its heading or section an ID and add a row under its page in `docs/guide.js`. Include alternate names people might search for.
- For a new chapter, copy a page with the guide sidebar, add its filename stem and title to `GROUPS` in `scripts/navigation.py`, then run `python3 scripts/navigation.py`. Commit the updated HTML alongside the script. The website itself requires no build step.
- Add a new illustration to `docs/concept-art.html` with a link back to its chapter. The Stories page remains at its original URL until the first story is ready for the menu.
