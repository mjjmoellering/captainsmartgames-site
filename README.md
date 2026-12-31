# captainsmartgames.com

Plain HTML, CSS and one script. There is no build step. GitHub Pages publishes the `main` branch to captainsmartgames.com, so a push to `main` goes live. `CNAME` sets the domain; DNS is at Porkbun.

Preview: `python3 -m http.server 8123` in this folder, then open http://localhost:8123

- `index.html`: front page, with the physics toy (`assets/toy.js`)
- `fally-things.html`, `support.html`, `privacy.html`, `404.html`
- `tesserae-trails/`: a generated copy of the Tesserae Trails site. Do not edit it. Change the original in `tesserae-site`, then run `python3 tools/sync-tesserae.py`.
- At the Android launch, add a Google Play button and update the "Coming soon to Android" wording in `index.html` and `fally-things.html` (including its meta descriptions).
- Fally Things wording: it’s about drawing solutions and fixing them while things fall. Don’t say “draw a line” or “hand-drawn”, and say “more than 1,000” puzzles, not the exact number.
- `assets/shots/` holds the App Store screenshots from `store_screenshots/iphone-6.9` in the game’s project, resized to 720 px wide.
- The privacy page mirrors `docs/PRIVACY_POLICY.md` in the game's repo. Change both together.
- The header and footer are repeated in each page.
