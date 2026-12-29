# Maya Swarup — Portfolio

A portable, static personal portfolio and two isolated interactive demos. No ChatGPT Sites dependency, server credentials, personal media, original data directories, or backend services are included.

## Run locally

Open `dist/index.html` in a browser, or from this directory run:

```sh
python3 -m http.server 8000 --directory dist
```

Visit http://localhost:8000. HTTP(S) hosting is recommended for browser storage, media export, and the map.

## Deployment (GitHub Pages)

1. Create a new repository (for example, `portfolio`). Push this directory, including `.github/workflows/pages.yml`, to its `main` branch.
2. In the repository, choose Settings → Pages → Build and deployment → Source: GitHub Actions.
3. Run **Deploy portfolio to GitHub Pages** from the Actions tab if it does not start automatically. The workflow tests the source and deploys only `dist/`.
4. The verified deployment URL will appear in the deployment job and Settings → Pages. It will normally look like `https://<username>.github.io/<repo>/`.

All app and asset paths are relative, so project Pages URLs and future custom domains work without rebuilding.

## Demo scope

### Reel Studio
- Adaptation of the original local application interface, with a generated sample photo collection.
- Supports sample Autopilot and tag-matching Creative brief, pinning, shot replacements, alternate cuts, timed caption editing, playback, and SRT download.
- Silent browser-only video export uses Canvas and MediaRecorder. Output format depends on browser support. No local ML, original video processing, Apple Photos, microphone, or personal media access. Music-led and voiceover-led are disabled.
- Generated stills were created for this portfolio and contain no personal library content.

### Roam
- Adapted original HTML/CSS/JS with a local fixture API. Sample Lisbon map, review queue, known-location lookup, manual pins, edits, visited state and JSON export. Sample library lives solely in the visitor's browser.
- Uses Leaflet (license included) with standard OpenStreetMap tiles; an internet connection is needed for map tiles. No audio/video retrieval, model inference, actual geocoder, original library or pairing credentials. Import presents a fixed example transcript and suggested places. Sample notes/coordinates are illustrative, not travel advice.

### Portfolio
- Project case studies use the documented technical architecture of the original apps. The recipe project is listed as in development; there is no invented demo.
- Contact links and downloadable résumé have intentionally not been included until their public-facing details and final file are confirmed.

## Checks

```sh
node --test tests/check.mjs
```

These checks cover paths, sample API state, and sample shot selection. Full responsive browser/device QA should follow publication.
