# Trio — date persona prototype

A mobile-first prototype: a 12-question quiz → a date persona (16 personas, each with its own character) → a shareable card → 3 weekly date ideas (1 open, 2 unlocked by email) → delivery day → explore page with map → date chemistry.

## Files
- `index.html` — page layout and styles
- `app.js` — screens, buttons, sharing, email flow (backend hookup points are marked `BACKEND INTEGRATION POINTS`)
- `logic.js` — questions, persona scoring, date ideas, conversation questions, chemistry
- `art.js` — characters, share cards, maps, illustrations

## Run it
No build step. Open `index.html` in a browser, or deploy the folder to Vercel/Netlify as a static site.

## After deploying
Live at https://trio-mocha-tau.vercel.app (auto-deploys from `main` via Vercel). If the domain changes, update `APP_URL` in `app.js`.

## Not real yet (needs a backend)
Email signup and weekly sending, delivery scheduling, private mutual-interest matching, live event scanning, real venue photos, live map.
