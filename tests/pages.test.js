import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const repo = path.resolve(import.meta.dirname, "..");
const docs = path.join(repo, "docs");

const languages = [
  { id: "en", dir: "" },
  { id: "es", dir: "es" },
  { id: "ru", dir: "ru" },
  { id: "ja", dir: "ja" },
];

const pageNames = ["index.html", "services.html", "about.html", "blog/index.html"];

function readConfig() {
  return JSON.parse(readFileSync(path.join(repo, "site.config.json"), "utf8"));
}

function pageFile(lang, name) {
  return lang.dir ? path.posix.join(lang.dir, name) : name;
}

function contentPages() {
  return languages.flatMap((lang) => pageNames.map((name) => pageFile(lang, name)));
}

function templatePages() {
  return languages.map((lang) => pageFile(lang, "blog/template.html"));
}

function readPage(file) {
  return readFileSync(path.join(docs, file), "utf8");
}

function attrValues(html, attr) {
  const values = [];
  const pattern = new RegExp(`\\b${attr}\\s*=\\s*"([^"]*)"`, "gi");
  for (const match of html.matchAll(pattern)) values.push(match[1]);
  return values;
}

function navBlocks(html) {
  return [...html.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/gi)].map((match) => match[1]);
}

function withoutHash(href) {
  return href.split("#")[0].split("?")[0];
}

function isRemote(href) {
  return /^(https?:|\/\/)/i.test(href);
}

function resolveInDocs(fromFile, href) {
  return path.normalize(path.join(docs, path.dirname(fromFile), withoutHash(href)));
}

function ownerOf(file) {
  return (
    languages.find((lang) => lang.dir && file.startsWith(`${lang.dir}/`)) ||
    languages[0]
  );
}

function linksTo(html, fromFile, targetFile) {
  const expected = path.normalize(path.join(docs, targetFile));
  const refs = attrValues(html, "href").concat(attrValues(html, "src"));
  return refs.some((href) => {
    const bare = withoutHash(href);
    if (!bare || isRemote(bare)) return false;
    return resolveInDocs(fromFile, href) === expected;
  });
}

function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  const found = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) found.push(...walkFiles(full));
    else found.push(full);
  }
  return found;
}

test("every language has home, services, about, and blog", () => {
  assert.ok(existsSync(docs), "docs/ must exist");
  for (const file of contentPages()) {
    assert.ok(existsSync(path.join(docs, file)), `missing ${file}`);
  }
});

function languageOf(resolved) {
  if (resolved.startsWith("es/")) return "es";
  if (resolved.startsWith("ru/")) return "ru";
  if (resolved.startsWith("ja/")) return "ja";
  return "en";
}

test("nav links resolve, and pages do not switch language", () => {
  for (const file of [...contentPages(), ...templatePages()]) {
    const html = readPage(file);
    const owner = ownerOf(file);
    for (const name of pageNames) {
      assert.ok(linksTo(html, file, pageFile(owner, name)), `${file} missing nav link ${name}`);
    }
    assert.equal(html.includes('class="langs"'), false, `${file} still has a language switch`);
    for (const href of attrValues(html, "href")) {
      const bare = withoutHash(href);
      if (!bare || isRemote(bare) || !bare.endsWith(".html") && !href.includes(".html")) continue;
      const resolved = path.relative(docs, resolveInDocs(file, href)).split(path.sep).join("/");
      if (!resolved.endsWith(".html")) continue;
      assert.equal(languageOf(resolved), owner.id, `${file} links to ${resolved}`);
    }
    assert.equal(html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1], owner.id);
    assert.ok(linksTo(html, file, "assets/css/site.css"), `${file} missing stylesheet`);
    assert.ok(linksTo(html, file, "assets/js/site.js"), `${file} missing script`);
    for (const href of attrValues(html, "href").concat(attrValues(html, "src"))) {
      const bare = withoutHash(href);
      if (!bare || isRemote(bare)) continue;
      assert.ok(existsSync(resolveInDocs(file, href)), `${file} points at missing ${href}`);
    }
  }
});

test("booking links all equal site.config.json", () => {
  const { bookingUrl } = readConfig();
  for (const file of [...contentPages(), ...templatePages()]) {
    const html = readPage(file);
    const remotes = attrValues(html, "href")
      .concat(attrValues(html, "src"), attrValues(html, "action"))
      .filter(isRemote);
    assert.ok(remotes.length > 0, `${file} has no booking link`);
    for (const remote of remotes) {
      assert.equal(remote, bookingUrl, `${file} has unexpected off-site link ${remote}`);
    }
  }
});

test("English home says who we are and where people have worked", () => {
  const home = readPage("index.html");
  assert.match(home, /Hi, we are BaezF\./);
  assert.match(home, /CI\/CD pipeline setup, migrations, observability, and incident response\./);
  assert.match(home, /What would you like to accomplish\?/);
  assert.doesNotMatch(home, /We do not have reviews yet/);
  assert.doesNotMatch(home, /People on the team have worked at/);
  const about = readPage("about.html");
  assert.match(about, /Freddy Báez/);
  assert.match(about, /Fidel/);
  assert.match(about, /BaezF has more than 15 years of experience\./);
  assert.match(about, /<ul class="tools">[\s\S]*Kubernetes[\s\S]*AWS[\s\S]*Linux/);
  assert.doesNotMatch(about, /Eaton|Kyndryl|Avalanche|bitFlyer|BuySell|Fujimaki|Xerox/);
  assert.doesNotMatch(about, /sales/i);
  assert.doesNotMatch(about, /mechatronics/i);
  assert.doesNotMatch(about, /15\+ years with production systems/);
  const { priceUsd } = readConfig();
  assert.match(home, new RegExp(`Book a call · \\$${priceUsd}`));
  assert.doesNotMatch(home, /Book a 45-minute call · \$500/);
});

test("agent files follow site.config.json", () => {
  const { priceUsd, bookingUrl } = readConfig();
  const guide = readFileSync(path.join(docs, "llms.txt"), "utf8");
  const page = readFileSync(path.join(docs, "index.md"), "utf8");
  const booking = bookingUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const text of [guide, page]) {
    assert.match(text, new RegExp(String(priceUsd)));
    assert.match(text, new RegExp(booking));
    assert.doesNotMatch(text, /FTX/i);
    assert.doesNotMatch(text, /Avalanche|bitFlyer|BuySell|Eaton|Kyndryl|Fujimaki|Xerox|IBM/);
  }
  assert.match(guide, /\[Site text\]\(index\.md\)/);
  const home = readPage("index.html");
  assert.match(home, /rel="describedby" href="llms\.txt"/);
  assert.match(home, /rel="alternate" type="text\/markdown" href="index\.md"/);
  assert.match(readPage("blog/index.html"), /rel="describedby" href="\.\.\/llms\.txt"/);
  assert.doesNotMatch(readPage("es/index.html"), /llms\.txt/);
});

test("the public folder does not contain FTX", () => {
  const textExt = new Set([".html", ".css", ".js", ".txt", ".svg", ".json", ".md"]);
  for (const file of walkFiles(docs)) {
    if (!textExt.has(path.extname(file))) continue;
    const text = readFileSync(file, "utf8");
    assert.doesNotMatch(text, /FTX/i, `${path.relative(docs, file)} mentions FTX`);
    assert.doesNotMatch(
      text,
      /Avalanche|bitFlyer|BuySell|Eaton|Kyndryl|Fujimaki|Xerox|IBM/,
      `${path.relative(docs, file)} names a company`,
    );
  }
});

test("css does not import a remote font and font files exist", () => {
  const cssPath = path.join(docs, "assets/css/site.css");
  const css = readFileSync(cssPath, "utf8");
  assert.doesNotMatch(css, /https?:\/\//i);
  assert.match(css, /--cta:\s*hsl\(15 78% 63%\)/);
  assert.match(css, /hsl\(15 78% 55% \/ 0\.3\)/);
  assert.match(css, /color-mix\(in oklab, var\(--primary\) 15%, transparent\)/);
  assert.match(css, /\.hero:has\(\+ :not\(\.band\)\)/);
  assert.doesNotMatch(css, /fonts\.googleapis|fonts\.gstatic|@import/i);
  const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((match) => match[1]);
  assert.ok(urls.length > 0, "stylesheet has no font files");
  for (const url of urls) {
    const full = path.normalize(path.join(path.dirname(cssPath), withoutHash(url)));
    assert.ok(existsSync(full), `missing font ${url}`);
  }
});

test("blog template is not in the nav, and every post is linked", () => {
  for (const file of [...contentPages(), ...templatePages()]) {
    const html = readPage(file);
    for (const nav of navBlocks(html)) {
      assert.equal(nav.includes("template.html"), false, `${file} nav links to the template`);
    }
  }
  for (const lang of languages) {
    const postsDir = path.join(docs, lang.dir, "blog/posts");
    if (!existsSync(postsDir)) continue;
    const index = readPage(pageFile(lang, "blog/index.html"));
    for (const name of readdirSync(postsDir)) {
      if (!name.endsWith(".html")) continue;
      assert.ok(
        linksTo(index, pageFile(lang, "blog/index.html"), pageFile(lang, `blog/posts/${name}`)),
        `${lang.id} blog index does not link to ${name}`,
      );
    }
  }
});
