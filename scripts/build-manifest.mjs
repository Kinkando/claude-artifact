// Scans pages/*.html and writes pages/manifest.json for the home page (index.html).
// Title comes from <title>; description from <meta name="description"> or <meta name="claude:search">;
// date from the file's last git commit, or "now" if it has uncommitted changes (e.g. in the pre-commit hook).
// Run locally: node scripts/build-manifest.mjs  (the pre-commit hook in .githooks/ runs it for you)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "pages");

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

const meta = (html, name) => {
  const m = html.match(new RegExp(`<meta\\s+name=["']${name}["']\\s+content=["']([^"']*)["']`, "i"));
  return m ? decode(m[1]) : "";
};

const git = (...args) => {
  try { return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim(); } catch { return ""; }
};

// New or edited pages are about to be committed, so their date is now; otherwise use the last commit.
const pageDate = (file) => {
  const changed = git("status", "--porcelain", "--", file);
  const d = changed ? "" : git("log", "-1", "--format=%cI", "--", file);
  return new Date(d || Date.now()).toISOString();
};

const pages = readdirSync(dir)
  .filter((f) => f.endsWith(".html"))
  .map((f) => {
    const path = join(dir, f);
    const html = readFileSync(path, "utf8");
    const t = html.match(/<title>([\s\S]*?)<\/title>/i);
    return {
      file: `pages/${f}`,
      title: t ? decode(t[1]) : f.replace(/\.html$/, ""),
      description: meta(html, "description") || meta(html, "claude:search"),
      date: pageDate(path),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

writeFileSync(join(dir, "manifest.json"), JSON.stringify(pages, null, 2) + "\n");
console.log(`manifest.json: ${pages.length} page(s)`);
