// Run: node tests/smoke.mjs
// Checks: every HTML page has exactly one <h1>; every internal link points to an existing file.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const skip = new Set([
  "node_modules",
  ".git",
  "ai",
  "translations",
  "assets",
  "tests",
]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(root).filter((f) => f.endsWith(".html"));
let failed = 0;

for (const file of files) {
  const html = readFileSync(file, "utf8");
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) {
    console.error(`${path.relative(root, file)} has ${h1} <h1>`);
    failed++;
  }
}

const pages = new Set(
  files.map((f) => "/" + path.relative(root, f).replaceAll("\\", "/")),
);
for (const file of files) {
  const html = readFileSync(file, "utf8");
  const hrefs = [...html.matchAll(/href="([^"#]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (!href.startsWith("/")) continue;
    const clean = href.split("?")[0];
    if (
      !pages.has(clean) &&
      !clean.endsWith(".css") &&
      !clean.endsWith(".woff2")
    ) {
      console.error(`${path.relative(root, file)} links to missing ${clean}`);
      failed++;
    }
  }
}

console.log(
  failed ? `\n${failed} problem(s).` : `OK — ${files.length} pages checked.`,
);
process.exit(failed ? 1 : 0);
