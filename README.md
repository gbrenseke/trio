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

## Email signups (live)
`api/subscribe.js` is a Vercel function that adds each signup to the Trio beehiiv publication with their persona and quiz answers as custom fields (created automatically on first signup). It needs `BEEHIIV_API_KEY` set in Vercel → Settings → Environment Variables. Never commit the key.

## Not real yet (needs a backend)
Weekly sending (beehiiv sends one Wednesday issue for now; per-person delivery day/time is saved but not used yet), private mutual-interest matching, live event scanning, real venue photos, live map.
