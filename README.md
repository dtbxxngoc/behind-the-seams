# Behind the Seams — website 
Build: `node build.mjs` → dist/ (no dependencies). Preview: `python3 -m http.server -d dist`.
- content/*.json — all copy, poster metadata, chapters, sources, RE:WEAR event info
- assets/ — identity, typography, photography, posters, poster-layers, book, … (replace a file with the same name to swap artwork)
- src/templates/pages.mjs — page layouts; src/css — styles; src/js/main.js — interactive modules
Deployed to https://behind-the-seams-sigma.vercel.app by uploading dist/.
