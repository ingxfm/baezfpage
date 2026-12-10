import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { translations } from "./copy.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const docs = path.join(repo, "docs");
const config = JSON.parse(readFileSync(path.join(repo, "site.config.json"), "utf8"));

const NOTES = [
  "Goal: improve the speed of changes so they reach users sooner",
  "Goal: create failure and disaster recovery that does not need a person fixing it by hand",
  "Goal: improve the time for a full rebuild (migration)",
];

const PAGE_NAMES = ["index.html", "services.html", "blog/index.html", "about.html"];

const TOOLS = [
  "Kubernetes",
  "Docker",
  "Terraform",
  "Ansible",
  "Git",
  "GitHub Actions",
  "Jenkins",
  "AWS",
  "Google Cloud",
  "Azure",
  "Prometheus",
  "Grafana",
  "Python",
  "Go",
  "Linux",
];

const langs = [
  { id: "en", dir: "", label: "EN", copy: translations.en },
  { id: "es", dir: "es", label: "ES", copy: translations.es },
  { id: "ru", dir: "ru", label: "RU", copy: translations.ru },
  { id: "ja", dir: "ja", label: "JA", copy: translations.ja },
];

function fill(text) {
  return text
    .replaceAll("{price}", String(config.priceUsd))
    .replaceAll("{minutes}", String(config.minutes));
}

function esc(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function t(text) {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error(`Missing text: ${text}`);
  }
  return esc(fill(text));
}

function rel(fromPage, toPage) {
  const out = path.posix.relative(path.posix.dirname(fromPage), toPage);
  if (out === "") return path.posix.basename(toPage);
  return out;
}

function pagePath(lang, name) {
  return lang.dir ? `${lang.dir}/${name}` : name;
}

function paragraphs(lines) {
  return lines.map((line) => `<p>${t(line)}</p>`).join("");
}

function bullets(lines) {
  const items = lines.map((line) => `<li>${t(line)}</li>`).join("");
  return `<ul class="results">${items}</ul>`;
}

function titledCards(items) {
  const cards = items
    .map((item) => `<li><h3>${t(item.title)}</h3><p>${t(item.body)}</p></li>`)
    .join("");
  return `<ol class="cards">${cards}</ol>`;
}

function stepCards(items) {
  const cards = items.map((item) => `<li><p>${t(item)}</p></li>`).join("");
  return `<ol class="cards">${cards}</ol>`;
}

function serviceCards(copy) {
  const cards = copy.items
    .map(
      (item) =>
        `<li><h3>${t(item.title)}</h3><p>${t(item.body)}</p><p><strong>${t(copy.doneLabel)}</strong> ${t(item.done)}</p></li>`,
    )
    .join("");
  return `<ol class="cards">${cards}</ol>`;
}

function toolList() {
  const items = TOOLS.map((tool) => `<li>${t(tool)}</li>`).join("");
  return `<ul class="tools">${items}</ul>`;
}

function navList(lang, page) {
  const items = PAGE_NAMES.map((name, index) => {
    const target = pagePath(lang, name);
    const current = target === page ? ' aria-current="page"' : "";
    return `<li><a href="${rel(page, target)}"${current}>${t(lang.copy.nav[index])}</a></li>`;
  }).join("");
  return `<ul>${items}</ul>`;
}

function header(lang, page) {
  const list = navList(lang, page);
  return `<header class="site-header">
      <div class="wrap header-bar">
        <a class="logo" href="${rel(page, pagePath(lang, "index.html"))}">BaezF</a>
        <details class="menu">
          <summary>${t(lang.copy.menu)}</summary>
          <nav aria-label="${t(lang.copy.navLabel)}">${list}</nav>
        </details>
        <nav class="menu-wide" aria-label="${t(lang.copy.navLabel)}">${list}</nav>
        <a class="button" href="#book">${t(lang.copy.book.button)}</a>
      </div>
    </header>`;
}

function footer(lang, page) {
  return `<footer class="site-footer">
      <div class="wrap">
        <p>${t(lang.copy.footer)}</p>
        <nav class="footer-nav" aria-label="${t(lang.copy.navLabel)}">${navList(lang, page)}</nav>
      </div>
    </footer>`;
}

function fieldId(page, index) {
  return `${page.replaceAll(/[^\w]+/g, "-")}-goal-${index}`;
}

function book(lang, page) {
  const copy = lang.copy.book;
  if (copy.goals.length !== NOTES.length) {
    throw new Error(`${lang.id} book goals do not match the notes`);
  }
  const choices = copy.goals
    .map((label, index) => {
      const id = fieldId(page, index);
      const required = index === 0 ? " required" : "";
      return `<label class="choice" for="${id}"><input id="${id}" type="radio" name="notes" value="${esc(NOTES[index])}"${required}> <span>${t(label)}</span></label>`;
    })
    .join("");
  return `<section class="band" id="book">
      <div class="wrap">
        <h2>${t(copy.title)}</h2>
        <p>${t(copy.pay)}</p>
        <form action="${esc(config.bookingUrl)}" method="get">
          <fieldset>
            <legend>${t(copy.legend)}</legend>
            ${choices}
          </fieldset>
          <button class="button" type="submit">${t(copy.button)}</button>
        </form>
        <p>${t(copy.after)}</p>
      </div>
    </section>`;
}

function layout(lang, page, title, description, main, robots) {
  const robot = robots ? '\n  <meta name="robots" content="noindex">' : "";
  return `<!DOCTYPE html>
<html lang="${lang.id}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t(title)}</title>
  <meta name="description" content="${t(description)}">${robot}
  <link rel="stylesheet" href="${rel(page, "assets/css/site.css")}">
  <script src="${rel(page, "assets/js/site.js")}" defer></script>
</head>
<body>
  <a class="skip" href="#content">${t(lang.copy.skip)}</a>
  ${header(lang, page)}
  <main id="content">
    ${main}
    ${book(lang, page)}
  </main>
  ${footer(lang, page)}
</body>
</html>
`;
}

function homeMain(lang) {
  const copy = lang.copy.home;
  return `<section class="hero">
      <div class="wrap">
        <h1>${t(copy.title)}</h1>
        <p class="lead">${t(copy.lead)}</p>
        <p>${t(copy.help)}</p>
        <p>${t(copy.world)}</p>
        <p><a class="button" href="#book">${t(lang.copy.book.button)}</a></p>
      </div>
    </section>
    <section>
      <div class="wrap">
        <p class="lead">${t(copy.worked)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <h2>${t(copy.problemsTitle)}</h2>
        ${titledCards(copy.problems)}
      </div>
    </section>
    <section>
      <div class="wrap">
        <h2>${t(copy.offersTitle)}</h2>
        ${titledCards(copy.offers)}
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <h2>${t(copy.stepsTitle)}</h2>
        ${stepCards(copy.steps)}
      </div>
    </section>
    <section>
      <div class="wrap">
        <p class="muted">${t(copy.reviews)}</p>
      </div>
    </section>`;
}

function servicesMain(lang) {
  const copy = lang.copy.services;
  return `<section class="hero">
      <div class="wrap">
        <h1>${t(copy.title)}</h1>
        <p class="lead">${t(copy.lead)}</p>
      </div>
    </section>
    <section>
      <div class="wrap">
        ${serviceCards(copy)}
        <p>${t(copy.hire)}</p>
      </div>
    </section>`;
}

function aboutMain(lang) {
  const copy = lang.copy.about;
  return `<section class="hero">
      <div class="wrap">
        <h1>${t(copy.greeting)}</h1>
        ${paragraphs(copy.intro)}
        <p><a class="button" href="#book">${t(lang.copy.book.button)}</a></p>
      </div>
    </section>
    <section>
      <div class="wrap">
        <h2>${t(copy.teamTitle)}</h2>
        <p>${t(copy.companyYears)}</p>
        <h3>${t(copy.freddyName)}</h3>
        <p>${t(copy.freddyRole)}</p>
        <p>${t(copy.freddyPlaces)}</p>
        ${bullets(copy.freddyResults)}
        <p>${t(copy.freddySpeaks)}</p>
        <h3>${t(copy.secondName)}</h3>
        ${paragraphs(copy.secondParagraphs)}
        ${bullets(copy.secondResults)}
        <p>${t(copy.secondSpeaks)}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <h2>${t(copy.toolsTitle)}</h2>
        ${toolList()}
        <p>${t(copy.toolsNote)}</p>
      </div>
    </section>
    <section>
      <div class="wrap">
        <h2>${t(copy.whereTitle)}</h2>
        <p>${t(copy.world)}</p>
        <p>${t(copy.calls)}</p>
        <p>${t(copy.hiring)}</p>
      </div>
    </section>`;
}

function blogMain(lang) {
  const copy = lang.copy.blog;
  return `<section class="hero">
      <div class="wrap">
        <h1>${t(copy.title)}</h1>
        <p class="lead">${t(copy.empty)}</p>
        <p>${t(copy.next)}</p>
      </div>
    </section>`;
}

function templateMain(lang) {
  const copy = lang.copy.template;
  if (copy.comment.includes("--")) {
    throw new Error(`${lang.id} template comment cannot contain --`);
  }
  return `<article>
      <div class="wrap">
        <!-- ${copy.comment} -->
        <h1>${t(copy.title)}</h1>
        <p class="meta"><time datetime="2026-01-01">2026-01-01</time></p>
        ${paragraphs(copy.paragraphs)}
      </div>
    </article>`;
}

function writePage(lang, name, title, description, main, robots = false) {
  const page = pagePath(lang, name);
  const html = layout(lang, page, title, description, main, robots);
  const h1Count = html.match(/<h1>/g)?.length ?? 0;
  if (h1Count !== 1) throw new Error(`${page} has ${h1Count} h1 elements`);
  const full = path.join(docs, page);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, html);
}

function writePostsDir(lang) {
  const dir = path.join(docs, lang.dir, "blog", "posts");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, ".gitkeep"), "");
}

for (const lang of langs) {
  const titles = lang.copy.titles;
  const descriptions = lang.copy.descriptions;
  writePage(lang, "index.html", titles.home, descriptions.home, homeMain(lang));
  writePage(lang, "services.html", titles.services, descriptions.services, servicesMain(lang));
  writePage(lang, "about.html", titles.about, descriptions.about, aboutMain(lang));
  writePage(lang, "blog/index.html", titles.blog, descriptions.blog, blogMain(lang));
  writePage(lang, "blog/template.html", titles.template, descriptions.template, templateMain(lang), true);
  writePostsDir(lang);
}
