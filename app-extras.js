/* Sicherli – policy detail sheets, protection score, activity feed, trust badges */
(function () {
  const S = () => window.SicherliSheet;
  const icon = n => `<i data-lucide="${n}" aria-hidden="true"></i>`;
  const paint = () => window.lucide && window.lucide.createIcons();
  const saved = () => !!(S() && S().isSaved());
  const claimed = () => { try { return localStorage.getItem("sicherli-claimed") === "1"; } catch { return false; } };

  /* ---------- 6. Policy detail sheets ---------- */
  const POLICIES = {
    AXA: {
      cls: "t-household", mark: "AXA", kind: "Home & liability", title: "Household & liability insurance",
      price: "CHF 320 / year", no: "AXA-HH-77120", renew: "1 Oct 2027", notice: "3 months",
      cover: [["Home contents", "CHF 80,000"], ["Personal liability", "CHF 5,000,000"], ["Theft away from home", "CHF 2,000"], ["Glass breakage", "Not included", "gap"]],
      status: ["ok", "Covered · no action needed"]
    },
    ALP: {
      cls: "t-travel", mark: "ALP", kind: "Travel", title: "Alpenschutz Travel Plus",
      price: "CHF 159 / year", no: "ALP-TP-48213", renew: "31 Mar 2027", notice: "3 months",
      cover: [["Trip cancellation", "CHF 10,000"], ["Luggage", "CHF 1,000"], ["Delayed luggage", "CHF 500"], ["Search & rescue", "CHF 20,000"], ["Rental-car excess", "Not covered", "gap"]],
      status: ["warn", "Double cover with Mastercard Gold"]
    },
    MC: {
      cls: "t-card", mark: "MC", kind: "Credit card benefits", title: "Mastercard Gold",
      price: "Included with card", no: "Card ending 4821", renew: "Card valid to 08/2028", notice: "–",
      cover: [["Trip cancellation", "CHF 20,000"], ["Luggage", "CHF 5,000"], ["Delayed luggage", "CHF 1,000"], ["Search & rescue", "Not included", "gap"]],
      status: ["info", "Cover applies when the trip is paid with the card"]
    }
  };

  function openDetails(key) {
    const p = POLICIES[key];
    if (!p || !S()) return;
    let status = p.status;
    if (key === "ALP" && saved()) status = ["ok", "Cancelled · cover ends 31 Mar 2027"];
    const rows = p.cover.map(([k, v, g]) => `<li class="${g ? "is-gap" : ""}"><span>${k}</span><b>${g ? icon("x") : ""}${v}</b></li>`).join("");
    S().open(`
      <div class="pd-head ${p.cls}">
        <span class="pd-mark">${p.mark}</span>
        <div><span class="pd-kind">${p.kind}</span><h2>${p.title}</h2></div>
      </div>
      <div class="pd-status pd-${status[0]}">${icon(status[0] === "ok" ? "circle-check" : status[0] === "warn" ? "copy" : "credit-card")}<span>${status[1]}</span></div>
      <div class="letter-meta">
        <div>Premium<strong>${p.price}</strong></div>
        <div>${key === "MC" ? "Card" : "Renews"}<strong>${key === "MC" ? "Valid to 08/2028" : p.renew}</strong></div>
      </div>
      <h3 class="pd-sub">What you're covered for</h3>
      <ul class="pd-list">${rows}</ul>
      <div class="pd-meta"><span>${key === "MC" ? "Card" : "Policy no."} <b>${p.no.replace("Card ending ", "•••• ")}</b></span>${key === "MC" ? "" : `<span>Notice <b>${p.notice}</b></span>`}</div>
      <div class="sheet-actions">
        ${key === "ALP" && !saved() ? `<button class="sheet-btn" type="button" data-pd-compare>${icon("copy")} See double cover · save CHF 159</button>` : ""}
        <a class="sheet-btn ghost" href="ask.html">${icon("message-circle")} Ask about this policy</a>
      </div>`);
    const c = document.querySelector("[data-pd-compare]");
    if (c) c.addEventListener("click", () => window.SicherliFlow.compare());
  }
  window.SicherliDetails = { open: openDetails };

  function wireDetails() {
    // wallet cards on home (overlap card is handled by demo-flow.js)
    const map = { "wc-gold": "MC", "wc-navy": "AXA" };
    document.querySelectorAll(".wallet-card:not([data-flow])").forEach(card => {
      const key = Object.keys(map).find(c => card.classList.contains(c));
      if (!key) return;
      card.addEventListener("click", e => { e.preventDefault(); openDetails(map[key]); });
    });
    // policy cards on policies page
    const list = document.getElementById("policy-list");
    if (list) list.addEventListener("click", e => {
      const row = e.target.closest(".policy");
      if (!row) return;
      const mark = (row.querySelector(".provider") || {}).textContent;
      if (POLICIES[mark]) openDetails(mark);
    });
  }

  /* ---------- 7. Protection score ---------- */
  function scoreValue() { return 74 + (saved() ? 8 : 0) + (claimed() ? 8 : 0); }
  function ring(v) {
    const r = 22, c = 2 * Math.PI * r, off = c * (1 - v / 100);
    return `<svg viewBox="0 0 56 56" class="score-ring"><circle cx="28" cy="28" r="${r}" class="sr-bg"/><circle cx="28" cy="28" r="${r}" class="sr-fg" style="stroke-dasharray:${c};stroke-dashoffset:${off}"/></svg><span class="score-num">${v}</span>`;
  }
  function renderScore() {
    const hero = document.querySelector(".dashboard-hero .dashboard-hero-heading > div");
    if (!hero) return;
    let el = document.querySelector(".hero-score");
    if (!el) {
      el = document.createElement("button");
      el.type = "button"; el.className = "hero-score";
      hero.append(el);
      el.addEventListener("click", openScore);
    }
    const v = scoreValue();
    const todo = 3 - (saved() ? 1 : 0) - (claimed() ? 1 : 0);
    el.innerHTML = `<span class="score-wrap">${ring(v)}</span><span class="score-copy"><strong>Protection score</strong><small>${v >= 88 ? "Excellent" : (v >= 80 ? "Strong" : "Good")} · ${todo} ${todo === 1 ? "thing" : "things"} to improve</small></span>${icon("chevron-right")}`;
    paint();
  }
  function openScore() {
    const v = scoreValue();
    const items = [
      ["ok", "Home & liability covered", "AXA · up to CHF 5 m", ""],
      ["ok", "Trips covered", "Mastercard Gold · up to CHF 20,000", ""],
      saved() ? ["ok", "No double cover", "Alpenschutz cancelled · CHF 159 / yr saved", "+8"]
              : ["warn", "Paying twice for travel", "Alpenschutz + Mastercard Gold", "−8"],
      claimed() ? ["ok", "Claim paid out", "Delayed luggage · CHF 840", "+8"]
                : ["warn", "Claim not yet filed", "Delayed luggage · up to CHF 1,000", "−8"],
      ["gap", "Rental-car excess not covered", "Typical excess: CHF 1,000–2,000", "−10"]
    ];
    S().open(`
      <span class="sheet-kicker" style="color:#2D66D0;background:#EAF0FD">${icon("shield-check")} Protection score</span>
      <div class="score-big">${ring(v)}<div><h2>${v} / 100</h2><p class="sheet-lead" style="margin:0">${v >= 88 ? "Strong cover. One gap left: rental-car excess." : (v >= 80 ? "Strong cover. Two quick wins left." : "Good cover, but you pay for things twice.")}</p></div></div>
      <ul class="score-list">${items.map(([t, a, b, d]) => `<li class="sl-${t}">${icon(t === "ok" ? "circle-check" : "triangle-alert")}<span><strong>${a}</strong><small>${b}</small></span>${d ? `<em>${d}</em>` : ""}</li>`).join("")}</ul>
      <div class="sheet-actions">${!saved() ? `<button class="sheet-btn" type="button" data-score-fix>${icon("copy")} Fix double cover first</button>` : (!claimed() ? `<button class="sheet-btn" type="button" data-score-claim>${icon("receipt")} File the luggage claim</button>` : `<a class="sheet-btn ghost" href="ask.html">${icon("message-circle")} Ask about the rental-car gap</a>`)}</div>`);
    const cl = document.querySelector("[data-score-claim]");
    if (cl) cl.addEventListener("click", () => window.SicherliFlow.claim());
    const f = document.querySelector("[data-score-fix]");
    if (f) f.addEventListener("click", () => window.SicherliFlow.compare());
  }

  /* ---------- 8. Activity feed ---------- */
  const ACTIVITY = [
    ["camera", "blue", "Policy added", "Alpenschutz Travel Plus · snapped", "", "2 Nov"],
    ["credit-card", "gold", "Card linked", "Mastercard Gold benefits found", "", "28 Oct"],
    ["house", "navy", "Policy added", "AXA household & liability", "", "20 Oct"]
  ];
  function renderActivity() {
    const anchor = document.querySelector(".m-only .foryou");
    if (!anchor) return;
    let box = document.querySelector(".activity");
    if (!box) {
      const head = document.createElement("div");
      head.className = "m-section-head";
      head.innerHTML = `<h2>Activity</h2><a href="notifications.html">See all</a>`;
      box = document.createElement("div");
      box.className = "activity";
      anchor.after(head, box);
    }
    const rows = [
      ...(claimed() ? [["badge-check", "green", "Claim paid", "Mastercard Gold · delayed luggage", "+ CHF 840", "Today"]] : []),
      ...(saved() ? [["send", "green", "Cancellation sent", "Alpenschutz Travel Plus", "CHF 159 / yr saved", "Today"]] : []),
      ...ACTIVITY];
    box.innerHTML = rows.map(([ic, col, t, s, amt, d]) =>
      `<div class="act-row"><span class="act-icon act-${col}">${icon(ic)}</span><span class="act-copy"><strong>${t}</strong><small>${s}</small></span><span class="act-right">${amt ? `<b>${amt}</b>` : ""}<small>${d}</small></span></div>`).join("");
    paint();
  }

  /* ---------- 10. Trust badges ---------- */
  const TRUST = `${icon("lock-keyhole")}<span>Swiss-hosted · encrypted · never used to train AI</span>`;
  function trust() {
    const targets = [
      [".upload-section .heading", "after"],
      ["[data-scan-status]", "after"],
      ["#login-submit", "after"],
      ["#chat-form", "before"]
    ];
    targets.forEach(([sel, where]) => {
      const t = document.querySelector(sel);
      if (!t || t.parentElement.querySelector(".trust-badge")) return;
      const b = document.createElement("p");
      b.className = "trust-badge"; b.innerHTML = TRUST;
      t[where](b);
    });
    document.querySelectorAll(".profile-dropdown").forEach(m => {
      if (m.querySelector(".trust-row")) return;
      const r = document.createElement("div");
      r.className = "trust-row"; r.innerHTML = `${icon("lock-keyhole")}<span>Data stored in Switzerland</span>`;
      m.querySelector(".profile-menu-name") ? m.querySelector(".profile-menu-name").after(r) : m.prepend(r);
    });
    paint();
  }

  /* ---------- Back button on pages outside the tab bar ---------- */
  function backButton() {
    if (document.querySelector(".mobile-tabs a.active") || document.querySelector(".m-back")) return;
    const bar = document.querySelector(".sidebar");
    const brand = bar && bar.querySelector(".brand");
    if (!brand || /login\.html$/.test(location.pathname)) return;
    const a = document.createElement("a");
    a.className = "m-back"; a.href = "index.html"; a.setAttribute("aria-label", "Back");
    a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`;
    a.addEventListener("click", e => {
      if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
    });
    bar.classList.add("has-back");
    brand.before(a);
  }

  function init() {
    backButton();
    wireDetails();
    renderScore();
    renderActivity();
    trust();
    document.addEventListener("sicherli:saved", () => { renderScore(); renderActivity(); });
    document.addEventListener("sicherli:claimed", () => { renderScore(); renderActivity(); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
