# claude-artifact

Static pages shared through GitHub Pages. `index.html` is the table of contents (home page).

## Add a page

1. Save the artifact's HTML as a new file in `pages/`, e.g. `pages/my-report-2026-12-25.html`.
2. Commit and push to `main`.

On push, the `Deploy static content to Pages` workflow (`.github/workflows/static.yml`) runs
`scripts/build-manifest.mjs`, which scans `pages/*.html` and writes `pages/manifest.json`
(title from `<title>`, description from `<meta name="description">` or `<meta name="claude:search">`,
date from the file's last commit), then deploys the site. The home page reads that file, so you don't
edit `index.html` at all.

`pages/manifest.json` is also committed, kept up to date by a pre-commit hook (so local previews and
the repo match). The deploy rebuilds it anyway, so a commit made without the hook still deploys correctly.

## One-time setup per clone

```sh
git config core.hooksPath .githooks
```

The hook (`.githooks/pre-commit`) runs `node scripts/build-manifest.mjs` and stages `pages/manifest.json`
whenever a commit touches `pages/*.html` or the script. Requires Node on `PATH`.

GitHub Pages must be set to **Source: GitHub Actions** (Settings → Pages).

## Preview locally

```sh
node scripts/build-manifest.mjs
python -m http.server 8000   # then open http://localhost:8000
```

(Opening `index.html` straight from disk won't load the list, because browsers block `fetch` on `file://`.)
