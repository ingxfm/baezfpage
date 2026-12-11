// Loads /translations/<lang>.json and replaces elements with [data-i18n].
// Falls back to the current markup if a key is missing.

(async function () {
  const supported = ["en", "es", "ja"];
  const params = new URLSearchParams(location.search);
  let lang =
    params.get("lang") ||
    localStorage.getItem("lang") ||
    document.documentElement.lang ||
    "en";
  if (!supported.includes(lang)) lang = "en";

  document.documentElement.lang = lang;
  localStorage.setItem("lang", lang);

  try {
    const res = await fetch(`/translations/${lang}.json`, {
      cache: "no-cache",
    });
    if (!res.ok) throw new Error(res.status);
    const dict = await res.json();

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const value = key
        .split(".")
        .reduce((o, k) => (o && o[k] != null ? o[k] : undefined), dict);
      if (typeof value === "string") el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const value = key
        .split(".")
        .reduce((o, k) => (o && o[k] != null ? o[k] : undefined), dict);
      if (typeof value === "string") el.innerHTML = value;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const value = key
        .split(".")
        .reduce((o, k) => (o && o[k] != null ? o[k] : undefined), dict);
      if (typeof value === "string") el.setAttribute("placeholder", value);
    });
  } catch (err) {
    console.warn("i18n: could not load translations for", lang, err);
  }

  document.querySelectorAll(".lang button").forEach((btn) => {
    btn.setAttribute(
      "aria-pressed",
      btn.dataset.lang === lang ? "true" : "false",
    );
    btn.addEventListener("click", () => {
      const url = new URL(location.href);
      url.searchParams.set("lang", btn.dataset.lang);
      location.href = url.toString();
    });
  });
})();
