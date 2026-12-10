# BaezF

The public site is the `docs` folder. In GitHub Pages, publish `main` and the folder `/docs`. Do not publish the repository root. `CV_for_site.txt` stays off the site.

The booking link and the price live in `site.config.json`. After a change, rebuild and test:

```
node scripts/build-pages.mjs
node --test
```

To read the site on your machine:

```
python3 -m http.server 8080 --directory docs
```

A blog post is an HTML file. Copy `docs/blog/template.html` to `docs/blog/posts/your-title.html`, edit the copy, and add a link on `docs/blog/index.html`. Repeat that under `es`, `ru`, and `ja` when you have a translation. The template is not in the menu.

Spanish, Russian, and Japanese pages are still generated under `docs/es`, `docs/ru`, and `docs/ja`. `.gitignore` keeps those folders out of git, so they are not published yet. The public pages do not link to them.
