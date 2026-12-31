/* JT Essentials — additive active-navigation enhancement.
 * Existing menu links, disclosure, focus and sticky behavior are retained.
 */
(() => {
  "use strict";
  const nav = document.querySelector("body > nav.jt-main-nav");
  if (!nav) return;
  const key = pathname => {
    const segment = pathname.replace(/\/+$/, "").split("/").pop() || "index";
    const base = segment.replace(/\.html$/i, "").toLowerCase();
    return base === "index" || base === "" ? "home" : base;
  };
  const currentPage = key(location.pathname);
  let links = [...nav.querySelectorAll("a[href]")];
  const getTarget = link => {
    try {
      const url = new URL(link.getAttribute("href"), location.href);
      return url.origin === location.origin ? { page: key(url.pathname), hash: url.hash, url } : null;
    } catch (_) { return null; }
  };
  const isHome = currentPage === "home";
  if (isHome && !links.some(link => {
    const target = getTarget(link);
    return target && target.page === "home" && !target.hash;
  })) {
    // The original homepage menu begins with Raw Materials. Add a Home
    // destination so the hero/top state also has an accurate indicator.
    const home = document.createElement("a");
    home.href = "index.html";
    home.textContent = "Home";
    nav.prepend(home);
    links = [...nav.querySelectorAll("a[href]")];
  }
  const entries = links.map(link => ({ link, target: getTarget(link) }));
  const pageLink = entries.find(entry => entry.target?.page === currentPage && !entry.target.hash);
  function activate(link, kind = "page") {
    for (const entry of entries) {
      if (entry.link === link) entry.link.setAttribute("aria-current", kind);
      else entry.link.removeAttribute("aria-current");
    }
  }
  if (!isHome) {
    activate(pageLink?.link || null);
    return;
  }
  const sections = entries.flatMap(entry => {
    if (entry.target?.page !== "home" || !entry.target.hash) return [];
    let id;
    try { id = decodeURIComponent(entry.target.hash.slice(1)); } catch (_) { return []; }
    const element = document.getElementById(id);
    return element ? [{ ...entry, element }] : [];
  });
  function markerOffset() {
    // The existing persistent nav measures the live header and desktop bar.
    const style = getComputedStyle(document.documentElement);
    const header = Number.parseFloat(style.getPropertyValue("--jt-header-size")) || 0;
    const bar = Number.parseFloat(style.getPropertyValue("--jt-nav-size")) || 0;
    return header + bar + Math.min(100, window.innerHeight * .18);
  }
  let lockedUntil = 0, scheduled = false;
  function selectHash() {
    const match = sections.find(entry => entry.target.hash === location.hash);
    if (match) {
      activate(match.link, "location");
      lockedUntil = performance.now() + 850;
    } else { activate(pageLink?.link || null); lockedUntil = 0; }
  }
  function update() {
    scheduled = false;
    if (performance.now() < lockedUntil) return;
    const offset = markerOffset();
    let active = null, closest = -Infinity;
    for (const entry of sections) {
      const top = entry.element.getBoundingClientRect().top;
      if (top <= offset && top > closest) { active = entry; closest = top; }
    }
    // Near the bottom contact should remain highlighted even if its top
    // cannot reach the marker because the page has ended.
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
      const last = sections.find(entry => entry.target.hash === "#contact");
      if (last && last.element.getBoundingClientRect().top < window.innerHeight) active = last;
    }
    activate(active?.link || pageLink?.link || null, active ? "location" : "page");
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }
  // Follow real section position rather than leaving COA highlighted merely
  // because the special CTA link has a legacy class.
  nav.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    const entry = entries.find(item => item.link === link);
    if (entry?.target?.page !== "home") return;
    if (entry.target.hash) {
      activate(link, "location");
      lockedUntil = performance.now() + 850;
      setTimeout(schedule, 870);
    } else activate(link, "page");
  });
  window.addEventListener("hashchange", () => { selectHash(); setTimeout(schedule, 870); });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", () => { if (location.hash) selectHash(); else schedule(); });
  if (location.hash) { selectHash(); setTimeout(schedule, 870); }
  else update();
})();
