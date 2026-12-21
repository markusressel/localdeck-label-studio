/*
 * Links like Wikipedia's: the first mention of a term on a page links to the place that explains it. A term is a word
 * or phrase of the text ("label library", case-insensitive) or a name in `code` (exact). Not linked: mentions on the
 * page the term points to, in headings, bold names of the app's buttons and fields, code blocks and existing links.
 *
 * Targets are paths of the site (as in the address bar after /localdeck-label-studio/docs/), with an anchor.
 * `just docs` checks that each one exists (scripts/check-terms.py), so keep the TERMS block valid JSON.
 */

// in a scope of its own: the scripts of the site share the global one
(() => {
  // scripts/check-terms.py reads this block as JSON
  // prettier-ignore
  // TERMS-BEGIN
  const TERMS = {
    "text": {
      "label library": "usage/labels/#the-label-library",
      "default style": "usage/project-settings/#default-label-styles",
      "default styles": "usage/project-settings/#default-label-styles",
      "override": "usage/labels/",
      "overrides": "usage/labels/",
      "backlight preview": "usage/backlight-preview/",
      "print view": "usage/printing/",
      "cut line": "reference/sizes/#the-sheet",
      "cut lines": "reference/sizes/#the-sheet",
      "top margin": "usage/printing/#print-settings",
      "transparent color": "usage/labels/#transparent-colors",
      "project file": "reference/project-file/"
    },
    "code": {
      "localdeck_labels.json": "reference/project-file/"
    }
  };
  // TERMS-END

  const SKIP = "pre, a, h1, h2, h3, h4, h5, h6, strong, dt, .headerlink";

  function escape(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // the root of this version of the site, from the theme's link to the home page (/localdeck-label-studio/docs/, or / in a preview)
  function siteRoot() {
    const home = document.querySelector("a.md-logo");
    return home ? new URL(home.getAttribute("href"), location.href) : new URL("/", location.href);
  }

  function link(root, target, child) {
    const a = document.createElement("a");
    a.href = new URL(target, root).href;
    a.className = "lds-term";
    a.append(child);
    return a;
  }

  // names in code, by their exact text
  function linkCode(article, root, onThisPage) {
    const linkedCode = new Set();
    for (const code of article.querySelectorAll("code")) {
      if (code.closest(SKIP)) continue;
      const key = code.textContent.trim();
      const target = TERMS.code[key];
      if (!target || linkedCode.has(key) || onThisPage(target)) continue;
      linkedCode.add(key);
      code.replaceWith(link(root, target, code.cloneNode(true)));
    }
  }

  // words and phrases of the text, longest first, case-insensitive, whole words
  function linkPhrases(article, root, onThisPage) {
    const lookup = Object.fromEntries(Object.entries(TERMS.text).map(([k, v]) => [k.toLowerCase(), v]));
    const phrases = Object.keys(lookup).sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`\\b(${phrases.map(escape).join("|")})\\b`, "i");
    const linked = new Set();
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.parentElement.closest(SKIP + ", code") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (let node of nodes) {
      let match;
      while (node && (match = pattern.exec(node.nodeValue))) {
        const phrase = match[1].toLowerCase();
        const target = lookup[phrase];
        const end = match.index + match[1].length;
        if (linked.has(phrase) || onThisPage(target)) {
          // look on behind this mention
          node = end < node.nodeValue.length ? node.splitText(end) : null;
          continue;
        }
        linked.add(phrase);
        const word = node.splitText(match.index);
        const rest = word.length > match[1].length ? word.splitText(match[1].length) : null;
        word.replaceWith(link(root, target, word.cloneNode()));
        node = rest;
      }
    }
  }

  function linkPage() {
    const article = document.querySelector(".md-content article");
    if (!article) return;
    const root = siteRoot();
    const page = (path) => path.replace(/index\.html$/, "");
    const here = page(location.pathname);
    const onThisPage = (target) => page(new URL(target, root).pathname) === here;
    linkCode(article, root, onThisPage);
    linkPhrases(article, root, onThisPage);
  }

  if (typeof document$ !== "undefined") {
    document$.subscribe(linkPage);
  } else {
    document.addEventListener("DOMContentLoaded", linkPage);
  }
})();
