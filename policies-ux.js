/* Sicherli – policies page: summary header, filter, add sheet, collapsible upload */
(function () {
  const icon = n => `<i data-lucide="${n}" aria-hidden="true"></i>`;
  const paint = () => window.lucide && window.lucide.createIcons();
  const saved = () => { try { return localStorage.getItem("sicherli-saved-alpenschutz") === "1"; } catch { return false; } };
  const fmt = n => "CHF " + Math.round(n).toLocaleString("en-US");
  let filter = "all";

  function rows() { return [...document.querySelectorAll("#policy-list .policy")]; }

  function priceOf(row) {
    const t = (row.querySelector(".price") || {}).textContent || "";
    const m = t.replace(/[’']/g, "").match(/CHF\s?([\d,.]+)/);
    return m ? Number(m[1].replace(/,/g, "")) : 0;
  }

  function renderSummary() {
    const box = document.querySelector("[data-pol-summary]");
    if (!box) return;
    const all = rows();
    let total = all.reduce((s, r) => s + priceOf(r), 0);
    if (saved()) total -= 159; // Alpenschutz ends; shown as next-year cost
    const overlaps = saved() ? 0 : 1;
    box.innerHTML = `
      <div class="ps-total"><small>${saved() ? "From April 2027" : "You pay per year"}</small><strong>${fmt(total)} <em>/ yr</em></strong></div>
      <div class="${overlaps ? "ps-warn" : "ps-ok"}"><small>Double cover</small><strong>${overlaps ? "1 found" : "None"}</strong></div>
      <div><small>Next renewal</small><strong>${saved() ? "1 Oct <em>· AXA</em>" : "31 Mar <em>· ALP</em>"}</strong></div>`;
    const counts = { all: all.length, insurance: all.filter(r => r.dataset.kind !== "card").length, card: all.filter(r => r.dataset.kind === "card").length };
    document.querySelectorAll("[data-pol-filter] button").forEach(b => {
      const base = { all: "All", insurance: "Insurance", card: "Cards" }[b.dataset.f];
      b.innerHTML = `${base}<span class="seg-count">${counts[b.dataset.f]}</span>`;
    });
  }

  function applyFilter() {
    rows().forEach(r => { r.hidden = filter !== "all" && (r.dataset.kind || "insurance") !== filter; });
    document.querySelectorAll("[data-pol-filter] button").forEach(b => {
      const on = b.dataset.f === filter;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
  }

  function openUpload() {
    const sec = document.querySelector("[data-upload-section]");
    if (!sec) return;
    sec.classList.remove("is-collapsed");
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openAddSheet() {
    const S = window.SicherliSheet;
    if (!S) { openUpload(); return; }
    S.open(`
      <h2 style="margin-top:4px">Add to your wallet</h2>
      <p class="sheet-lead">Sicherli reads cover, limits and renewal dates for you.</p>
      <div class="add-options">
        <a class="add-opt" href="onboarding.html"><span class="ao-icon ao-blue">${icon("camera")}</span><span><strong>Snap a policy</strong><small>Take a photo of the first page</small></span>${icon("chevron-right")}</a>
        <button class="add-opt" type="button" data-add-upload><span class="ao-icon ao-teal">${icon("files")}</span><span><strong>Upload PDF or photo</strong><small>From your files</small></span>${icon("chevron-right")}</button>
        <a class="add-opt" href="onboarding.html"><span class="ao-icon ao-violet">${icon("credit-card")}</span><span><strong>Add a credit card</strong><small>We find the insurance benefits</small></span>${icon("chevron-right")}</a>
      </div>
      <p class="trust-badge" style="justify-content:center;margin-top:14px">${icon("lock-keyhole")}<span>Swiss-hosted · encrypted · never used to train AI</span></p>`);
    document.querySelector("[data-add-upload]").addEventListener("click", () => {
      S.close();
      openUpload();
      const input = document.getElementById("policy-pdf");
      if (input) input.click();
    });
  }

  function init() {
    document.querySelectorAll("[data-add-open]").forEach(b => b.addEventListener("click", openAddSheet));
    const close = document.querySelector("[data-upload-close]");
    if (close) close.addEventListener("click", () => document.querySelector("[data-upload-section]").classList.add("is-collapsed"));
    document.querySelectorAll("[data-pol-filter] button").forEach(b => b.addEventListener("click", () => { filter = b.dataset.f; applyFilter(); }));
    // keep upload visible while a review is in progress
    const review = document.getElementById("review-form");
    if (review) new MutationObserver(() => { if (!review.hidden) openUpload(); }).observe(review, { attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("sicherli:policies-changed", () => { renderSummary(); applyFilter(); });
    // wait one tick so policy-cards.js has tagged the rows
    setTimeout(() => { renderSummary(); applyFilter(); paint(); if (location.hash === "#upload") openUpload(); }, 0);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
