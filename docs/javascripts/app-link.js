/*
 * An "Open the app" button in the header. The app is published at the root of the site, the docs under /docs/, so
 * the app is one level above the root of the docs (in a local preview of the docs alone, that link leads nowhere).
 */

// in a scope of its own: the scripts of the site share the global one
(() => {
  function addLink() {
    const header = document.querySelector(".md-header__inner");
    if (!header || header.querySelector(".lds-app-link")) return;
    const home = document.querySelector("a.md-logo");
    const root = home ? new URL(home.getAttribute("href"), location.href) : new URL("/", location.href);
    const a = document.createElement("a");
    a.className = "lds-app-link";
    a.href = new URL("../", root).href;
    a.textContent = "Open the app";
    const search = header.querySelector(".md-search");
    header.insertBefore(a, search || null);
  }

  if (typeof document$ !== "undefined") {
    document$.subscribe(addLink);
  } else {
    document.addEventListener("DOMContentLoaded", addLink);
  }
})();
