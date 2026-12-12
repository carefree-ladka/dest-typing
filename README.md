# DEST practice

Dark-mode typing practice for the SSC CGL Tier 2 Data Entry Speed Test.
React + TypeScript + Vite.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Create a GitHub repo and push this project to the `main` branch.
2. In the repo go to Settings, Pages, and set Source to **GitHub Actions**.
3. Push to `main` (or run the workflow from the Actions tab). The site goes live at
   `https://<your-username>.github.io/<repo-name>/`.

`vite.config.ts` uses `base: './'`, so it works under any repo name with no edits.
The workflow lives in `.github/workflows/deploy.yml`.

## Passage JSON

Paste a single object, or an array of them:

```json
{
  "title": "Passage 1",
  "difficulty": "medium",
  "durationMins": 15,
  "targetKeyDepressions": 2000,
  "passage": "Your English passage here."
}
```

Only `passage` is required. Missing time and target fall back to the level:
Easy 15 min / 1,500, Medium 15 min / 2,000, Hard 15 min / 2,200.
Passages, scores and streaks are stored in your browser (localStorage).

## Counting

Key depressions count printable keys, space and backspace. To ignore backspace,
set `COUNT_BACKSPACE` to `false` in `src/lib/paper.ts`.
