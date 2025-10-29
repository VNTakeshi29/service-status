# Service Status

Static status page + scheduled checks via GitHub Actions.

- UI: `index.html` (fetches `status.json`).
- Checks: `scripts/probe.mjs` reads `status.config.json` and writes `status.json`.
- Automation: `.github/workflows/status.yml` runs every 10 minutes and pushes results.

## Local run

- Node 20+: `node scripts/probe.mjs`
- Open `index.html` in a browser (or host with any static server).

## Configure services

Edit `status.config.json`:
```
{
  "services": [
    { "name": "Personal Site", "url": "https://vntakeshi29.github.io/", "expect": 200 },
    { "name": "Discord API", "url": "https://discord.com/api/v9", "expect": 200, "warnOn": [429] }
  ]
}
```

## Deploy on GitHub Pages

- Repo Settings → Pages → Deploy from a branch → `main` / `(root)`.
- Public URL: `https://<username>.github.io/<repo>/`.
