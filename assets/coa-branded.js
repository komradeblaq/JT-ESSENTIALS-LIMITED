/* JT Essentials — additive branded COA presentation.
 * The original catalogue, registry, source links, report contents and
 * viewer stay intact. Only the provided branded copies are mapped here.
 */
(() => {
  "use strict";
  const pairs = new Map([
    ["coa-documents/maize-with-limits.pdf", "coa-documents/branded/maize-with-limits.pdf"],
    ["coa-documents/maize-report-2.pdf", "coa-documents/branded/maize-report-2.pdf"],
    ["coa-documents/soya-meal-analysis.pdf", "coa-documents/branded/soya-meal-analysis.pdf"],
    ["coa-documents/full-fat-soya.pdf", "coa-documents/branded/full-fat-soya.pdf"],
    ["coa-documents/palm-kernel-cake.pdf", "coa-documents/branded/palm-kernel-cake.pdf"],
    ["coa-documents/lysine-report-1.pdf", "coa-documents/branded/lysine-report-1.pdf"],
    ["coa-documents/lysine-report-2.pdf", "coa-documents/branded/lysine-report-2.pdf"],
    ["coa-documents/methionine.pdf", "coa-documents/branded/methionine.pdf"],
    ["coa-documents/toxin-binder.pdf", "coa-documents/branded/toxin-binder.pdf"],
    ["coa-documents/dcp.pdf", "coa-documents/branded/dcp.pdf"],
    ["coa-documents/groundnut-cake-reference.pdf", "coa-documents/branded/groundnut-cake-reference.pdf"],
  ]);
  const absolute = path => new URL(path, location.href).href;
  const branded = new Map([...pairs].map(([original, copy]) => [absolute(original), absolute(copy)]));
  const registry = document.getElementById("coa-register-note");
  const reportContent = document.getElementById("coa-report-content");
  if (!registry || !reportContent) return;

  // Keep the original register note while adding the available viewing option.
  registry.append(document.createTextNode(" JT-branded copies and original sources can be viewed."));
  const hero = document.querySelector(".coa-hero-main > p");
  if (hero) hero.append(document.createTextNode(" JT-branded copies are also available."));
  for (const a of document.querySelectorAll("#coa-grid a.coa-card-download")) {
    const copy = branded.get(a.href);
    if (copy) { a.href = copy; a.textContent = "Download branded PDF"; }
  }
  // Reflect the supplied groundnut reference accurately, without changing the
  // laboratory issuer, sample identifier, original customer or report.
  for (const card of document.querySelectorAll("#coa-grid .coa-card")) {
    if (card.querySelector("h3")?.textContent.trim() === "GROUNDNUT CAKE") {
      const state = card.querySelector(".coa-state");
      if (state) state.textContent = "Reference report available";
    }
  }
  function enhanceReports() {
    for (const actions of reportContent.querySelectorAll(".coa-report-actions")) {
      if (actions.dataset.jtBranded) continue;
      const view = actions.querySelector("a.coa-primary");
      const download = actions.querySelector("a[download]");
      if (!view || !download) continue;
      const original = view.href;
      const copy = branded.get(original);
      if (!copy) continue;
      actions.dataset.jtBranded = "true";
      // Preserve a direct link to the original laboratory report.
      const source = document.createElement("a");
      source.href = original;
      source.className = "coa-download";
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = "View original source ↗";
      actions.append(source);
      view.href = copy;
      view.textContent = "View JT-branded PDF ↗";
      download.href = copy;
      download.textContent = "Download branded PDF";
      if (original.endsWith("/groundnut-cake-reference.pdf")) {
        const report = actions.closest(".coa-report-item");
        const heading = report?.querySelector("h3");
        if (heading) {
          const label = document.createElement("div");
          label.className = "coa-report-label";
          label.textContent = "Supplier reference copy";
          heading.after(label);
          const note = document.createElement("p");
          note.className = "coa-report-note";
          note.textContent = "The JT-branded copy is a supplier reference, not a JT Essentials batch certificate.";
          actions.before(note);
        }
      }
    }
  }
  enhanceReports();
  new MutationObserver(enhanceReports).observe(reportContent, { childList: true });
})();
