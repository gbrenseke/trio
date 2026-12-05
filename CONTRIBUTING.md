# Working on Trio together

Two people (Griffin + Seb) edit this repo. To avoid stepping on each other:

1. Pull before you start: `git pull`
2. Make a branch for anything bigger than a typo: `git checkout -b your-name/what-youre-doing`
3. Commit small and often with a clear message.
4. Push the branch and open a Pull Request; the other person gives it a quick look, then merge into `main`.
5. `main` is what's live — the site auto-deploys from it once Vercel/Netlify is connected.

## Run it locally
No build step. Open `index.html` in a browser (or `npx serve .` for a local server).

## Where things live
- `index.html` — layout and styles
- `app.js` — screens, sharing, email flow (backend hooks marked `BACKEND INTEGRATION POINTS`)
- `logic.js` — questions, persona scoring, date ideas, chemistry
- `art.js` — characters, share cards, maps
