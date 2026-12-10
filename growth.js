/* Sicherli – business model (fee from savings) + growth (referral, household) */
(function () {
  const S = () => window.SicherliSheet;
  const icon = n => `<i data-lucide="${n}" aria-hidden="true"></i>`;
  const paint = () => window.lucide && window.lucide.createIcons();
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
  const PLUS = "sicherli-plus";
  
  const isPlus = () => get(PLUS) === "1";

  /* ---------- Pricing: free check, pay per result, or Plus ---------- */
  const PLAN = "sicherli-plan"; // "result" | "plus"
  const plan = () => get(PLAN) || (isPlus() ? "plus" : null);

  function optionsHtml(sel) {
    return `
      <div class="price-opts" role="radiogroup" aria-label="How you pay">
        <button type="button" class="price-opt ${sel === "result" ? "on" : ""}" data-opt="result" role="radio" aria-checked="${sel === "result"}">
          <span class="po-radio"></span>
          <span class="po-copy"><strong>Pay per result</strong><small>CHF 49 for this cancellation, charged only when Alpenschutz confirms. Claims: CHF 29–59, charged only when the insurer pays.</small></span>
          <span class="po-price">CHF 49<em>once</em></span>
        </button>
        <button type="button" class="price-opt ${sel === "plus" ? "on" : ""}" data-opt="plus" role="radio" aria-checked="${sel === "plus"}">
          <span class="po-radio"></span>
          <span class="po-copy"><strong>Sicherli Plus</strong><small>Monitoring, renewal alerts, all cancellations and claims included. Fees from the first 12 months are credited.</small></span>
          <span class="po-price">CHF 79<em>/ year</em></span>
        </button>
      </div>`;
  }

  function feeHtml(mode) {
    return `
      <span class="sheet-kicker" style="color:#2D66D0;background:#EAF0FD">${icon("sparkles")} ${mode === "plan" ? "Your plan" : "Fair pricing"}</span>
      <h2>You only pay when we deliver</h2>
      <p class="sheet-lead">The check is free. You pay after a result, never upfront.</p>
      <div class="fee-compare">
        <div><span>You save</span><strong>CHF 159</strong><small>every year</small></div>
        <div><span>Sicherli fee</span><strong>CHF 49</strong><small>once, after Alpenschutz confirms</small></div>
      </div>`;
  }

  function wireOptions(onPick) {
    let sel = plan() || "result";
    document.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
      sel = b.dataset.opt;
      document.querySelectorAll("[data-opt]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
      const btn = document.querySelector("[data-plan-go]");
      if (btn) btn.innerHTML = sel === "plus" ? `${icon("sparkles")} Start Sicherli Plus` : `${icon("circle-check")} Pay CHF 49 after confirmation`;
      paint();
    }));
    document.querySelector("[data-plan-go]").addEventListener("click", () => onPick(sel));
  }

  function choose(sel) {
    set(PLAN, sel); set(PLUS, sel === "plus" ? "1" : null);
    renderPlus();
  }

  // called by demo-flow.js after the success screen
  function fee(done) {
    if (plan()) { done(); return; }
    S().render(`${feeHtml("flow")}${optionsHtml("result")}
      <div class="sheet-actions">
        <button class="sheet-btn green" type="button" data-plan-go>${icon("circle-check")} Pay CHF 49 after confirmation</button>
      </div>`);
    paint();
    wireOptions(sel => {
      choose(sel); done();
      document.querySelectorAll(".toast-pill").forEach(t => t.remove());
      S().toast(sel === "plus" ? "Sicherli Plus active · CHF 159 a year saved" : "CHF 159 a year saved · CHF 49 due after confirmation");
    });
  }

  function openPlan() {
    const cur = plan() || "result";
    S().open(`${feeHtml("plan")}${optionsHtml(cur)}
      <div class="sheet-actions"><button class="sheet-btn green" type="button" data-plan-go>${cur === "plus" ? `${icon("sparkles")} Start Sicherli Plus` : `${icon("circle-check")} Pay CHF 49 after confirmation`}</button></div>`);
    paint();
    wireOptions(sel => { choose(sel); S().close(); S().toast(sel === "plus" ? "Sicherli Plus is active" : "Pay per result is active"); });
  }

  function renderPlus() {
    const eyebrow = document.querySelector(".dashboard-hero .eyebrow");
    if (!eyebrow) return;
    const old = eyebrow.querySelector(".plus-chip"); if (old) old.remove();
    if (isPlus()) {
      const chip = document.createElement("span");
      chip.className = "plus-chip"; chip.textContent = "PLUS";
      eyebrow.append(chip);
    }
  }

  /* ---------- Referral ---------- */
  const JOINED = 2, GOAL = 8;
  function openReferral() {
    const slots = Array.from({ length: GOAL }, (_, i) => i < JOINED
      ? `<span class="ref-av">${["M", "L"][i]}</span>` : `<span class="ref-av empty"></span>`).join("");
    S().open(`
      <span class="sheet-kicker" style="color:#6B43C9;background:#F1ECFD">${icon("party-popper")} Invite friends</span>
      <h2>Give CHF 10, get CHF 10</h2>
      <p class="sheet-lead">Friends get CHF 10 off their first year. You get CHF 10 off for every friend who joins.</p>
      <div class="ref-code"><div><small>Your code</small><strong>ANNA10</strong></div><button class="ref-copy" type="button" data-copy>${icon("copy")} Copy</button></div>
      <div class="ref-progress">
        <div class="ref-row"><b>${JOINED} friends joined · CHF ${JOINED * 10} earned</b><span>${JOINED}/${GOAL}</span></div>
        <div class="ref-avs">${slots}</div>
        <small>Invite ${GOAL - JOINED} more and your next year is free.</small>
      </div>
      <div class="sheet-actions">
        <button class="sheet-btn" type="button" data-share>${icon("send")} Share invite link</button>
      </div>`);
    const link = "https://sicherli.ch/r/anna10";
    const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => S().toast("Invite link copied"), () => S().toast("Your code: ANNA10"));
    document.querySelector("[data-copy]").addEventListener("click", copy);
    document.querySelector("[data-share]").addEventListener("click", () => {
      if (navigator.share) navigator.share({ title: "Sicherli", text: "I found CHF 1,159 in my insurance with Sicherli. Get CHF 10 off with my code ANNA10.", url: link }).catch(() => {});
      else copy();
    });
  }

  /* ---------- Household ---------- */
  function openHousehold() {
    S().open(`
      <span class="sheet-kicker" style="color:#2D66D0;background:#EAF0FD">${icon("user-round")} Household</span>
      <h2>Check your household together</h2>
      <p class="sheet-lead">Couples often pay twice for household, liability and travel cover. Add your partner and Sicherli checks both wallets side by side.</p>
      <div class="hh-pair"><span class="hh-av">A</span><span class="hh-plus">+</span><span class="hh-av empty">?</span></div>
      <form class="hh-form" data-hh-form novalidate>
        <label for="hh-email">Partner's email</label>
        <input id="hh-email" type="email" placeholder="name@example.ch" autocomplete="off" required>
        <p class="hh-err" data-hh-err hidden>Enter a valid email address.</p>
        <button class="sheet-btn" type="submit">${icon("send")} Send invite</button>
      </form>
      <p class="trust-badge" style="justify-content:center">${icon("lock-keyhole")}<span>Each partner decides what to share</span></p>`);
    const form = document.querySelector("[data-hh-form]");
    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = form.querySelector("input").value.trim();
      const err = form.querySelector("[data-hh-err]");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err.hidden = false; return; }
      err.hidden = true;
      S().render(`
        <div class="done">
          <div class="done-check"><svg viewBox="0 0 52 52"><path d="M14 27l8 8 16-17"/></svg></div>
          <h2>Invite sent</h2>
          <p>We sent an invite to <b></b>. Once they join, you'll see both wallets and any double cover between you.</p>
          <div class="sheet-actions"><button class="sheet-btn" type="button" data-close-sheet>Done</button></div>
        </div>`);
      document.querySelector(".done p b").textContent = v;
      document.querySelector("[data-close-sheet]").addEventListener("click", () => S().close());
    });
  }

  /* ---------- Home: share card + menu entries ---------- */
  function renderShareCard() {
    const anchor = document.querySelector(".m-only .foryou");
    if (!anchor || document.querySelector(".share-grid")) return;
    const head = document.createElement("div");
    head.className = "m-section-head";
    head.innerHTML = "<h2>Better together</h2>";
    const grid = document.createElement("div");
    grid.className = "share-grid";
    grid.innerHTML = `
      <button type="button" class="share-tile st-violet" data-ref>${icon("party-popper")}<strong>Invite friends</strong><small>You both get CHF 10</small></button>
      <button type="button" class="share-tile st-blue" data-hh>${icon("user-round")}<strong>Add your partner</strong><small>Check both wallets</small></button>`;
    anchor.after(head, grid);
    grid.querySelector("[data-ref]").addEventListener("click", openReferral);
    grid.querySelector("[data-hh]").addEventListener("click", openHousehold);
  }

  function menuEntries() {
    document.querySelectorAll(".profile-dropdown").forEach(menu => {
      if (menu.querySelector("[data-plan]")) return;
      const plan = document.createElement("a");
      plan.href = "#"; plan.dataset.plan = "1";
      plan.innerHTML = `${icon("sparkles")}<span>Your plan</span>`;
      plan.addEventListener("click", e => { e.preventDefault(); menu.closest("details") && (menu.closest("details").open = false); openPlan(); });
      const ref = document.createElement("a");
      ref.href = "#";
      ref.innerHTML = `${icon("party-popper")}<span>Invite friends</span>`;
      ref.addEventListener("click", e => { e.preventDefault(); menu.closest("details") && (menu.closest("details").open = false); openReferral(); });
      const first = menu.querySelector("a");
      first ? first.before(plan, ref) : menu.append(plan, ref);
    });
  }

  window.SicherliGrowth = { fee, openPlan, openReferral, openHousehold };

  function init() {
    if (!S()) return;
    renderPlus();
    renderShareCard();
    menuEntries();
    paint();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
