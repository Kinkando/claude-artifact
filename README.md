# claude-artifact

Static pages shared through GitHub Pages. `index.html` is the table of contents (home page).

## Add a page

1. Save the artifact's HTML as a new file in `pages/`, e.g. `pages/my-report-2026-12-25.html`.
2. Commit and push to `main`.

After the push, the `Update page list` workflow runs `scripts/build-manifest.mjs`, which scans
`pages/*.html` and commits an updated `pages/manifest.json` (title from `<title>`, description from
`<meta name="description">` or `<meta name="claude:search">`, date from the file's last commit).
The home page reads that file, so you don't edit `index.html` at all. GitHub Pages
("Deploy from a branch", `main` / root) then republishes on that commit.

Remember to `git pull` before your next change, since the bot commits the manifest back to `main`.

## Preview locally

```sh
node scripts/build-manifest.mjs
python -m http.server 8000   # then open http://localhost:8000
```

(Opening `index.html` straight from disk won't load the list, because browsers block `fetch` on `file://`.)
