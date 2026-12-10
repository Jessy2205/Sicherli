/* Sicherli – "magic moment": overlap found → compare → cancellation letter → saved */
(function () {
  const KEY = "sicherli-saved-alpenschutz";
  const isSaved = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
  const setSaved = v => { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch {} };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
  const paint = () => window.lucide && window.lucide.createIcons();

  let overlay, sheet;

  function open(html) {
    if (!sheet) {
      overlay = document.createElement("div");
      overlay.className = "sheet-overlay";
      overlay.addEventListener("click", close);
      sheet = document.createElement("section");
      sheet.className = "sheet";
      sheet.setAttribute("role", "dialog");
      sheet.setAttribute("aria-modal", "true");
      document.body.append(overlay, sheet);
      document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    }
    render(html);
    overlay.hidden = false; sheet.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => { overlay.classList.add("open"); sheet.classList.add("open"); });
    buzz(8);
  }
  function render(html) {
    sheet.innerHTML = `<div class="sheet-grab"></div><button class="sheet-close" type="button" aria-label="Close">${icon("x")}</button><div class="sheet-step">${html}</div>`;
    sheet.querySelector(".sheet-close").addEventListener("click", close);
    sheet.scrollTop = 0;
    paint();
  }
  function close() {
    if (!sheet) return;
    overlay.classList.remove("open"); sheet.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => { overlay.hidden = true; sheet.hidden = true; }, 380);
    if (location.hash === "#overlap") history.replaceState(null, "", location.pathname);
  }

  /* Step 1 – compare */
  function stepCompare() {
    open(`
      <span class="sheet-kicker">${icon("copy")} Double cover found</span>
      <h2>You pay twice for the same trips</h2>
      <p class="sheet-lead">Your Mastercard Gold already covers what Alpenschutz Travel Plus charges you for, mostly with higher limits.</p>
      <div class="sheet-save"><div><span>You can save</span><br><strong>CHF 159</strong> <span>/ year</span></div>${icon("trending-up")}</div>
      <table class="cmp">
        <thead><tr><th>Cover</th><th>Alpenschutz<small>CHF 159 / yr</small></th><th>Mastercard Gold<small>Included</small></th></tr></thead>
        <tbody>
          <tr><td>Trip cancellation</td><td class="lose">10,000</td><td class="win">20,000</td></tr>
          <tr><td>Luggage</td><td class="lose">1,000</td><td class="win">5,000</td></tr>
          <tr><td>Delayed luggage</td><td class="lose">500</td><td class="win">1,000</td></tr>
          <tr><td>Search &amp; rescue</td><td class="lose">20,000</td><td class="miss">Not included</td></tr>
        </tbody>
      </table>
      <div class="sheet-note">${icon("triangle-alert")}<span>Card cover applies when you pay the trip with the card. Search &amp; rescue is not on the card, so check it before your ski trip.</span></div>
      <div class="sheet-actions">
        <button class="sheet-btn" type="button" data-next>${icon("send")} Prepare cancellation</button>
        <button class="sheet-btn ghost" type="button" data-keep>Keep both for now</button>
      </div>`);
    sheet.querySelector("[data-next]").addEventListener("click", stepLetter);
    sheet.querySelector("[data-keep]").addEventListener("click", close);
  }

  /* Step 2 – letter */
  function stepLetter() {
    buzz(8);
    render(`
      <span class="sheet-kicker" style="color:#2D66D0;background:#EAF0FD">${icon("send")} Ready to send</span>
      <h2>Your cancellation letter</h2>
      <p class="sheet-lead">Sicherli filled in everything from your policy. Just sign.</p>
      <div class="letter-meta">
        <div class="urgent">Send by<strong>31 Dec 2026</strong></div>
        <div>Cover ends<strong>31 Mar 2027</strong></div>
      </div>
      <div class="letter">
        <div class="l-from">Anna Muster · Musterstrasse 12 · 8001 Zurich</div>
        <div class="l-to">Alpenschutz Insurance Ltd<br>Customer Service<br>8000 Zurich</div>
        <div class="l-subj">Cancellation of Travel Plus · Policy no. ALP-TP-48213</div>
        Dear Sir or Madam,<br><br>
        I hereby cancel my Travel Plus travel insurance with effect from 31 March 2027, in accordance with the notice period. Please confirm the cancellation in writing.<br><br>
        Kind regards
        <div class="l-sign">Anna Muster</div>
      </div>
      <div class="sheet-actions">
        <button class="sheet-btn" type="button" data-send>${icon("send")} Sign &amp; send</button>
        <button class="sheet-btn ghost" type="button" data-back>Back</button>
      </div>`);
    sheet.querySelector("[data-back]").addEventListener("click", stepCompare);
    const send = sheet.querySelector("[data-send]");
    send.addEventListener("click", () => {
      send.disabled = true;
      send.innerHTML = `<span class="spinner"></span> Sending to Alpenschutz…`;
      setTimeout(stepDone, 1300);
    });
  }

  /* Step 3 – success */
  function stepDone() {
    setSaved(true);
    buzz([12, 60, 18]);
    render(`
      <div class="done">
        <div class="done-check"><svg viewBox="0 0 52 52"><path d="M14 27l8 8 16-17"/></svg></div>
        <h2>Done. Cancellation sent.</h2>
        <div class="done-amount">+ CHF 159</div>
        <p>saved every year, starting April 2027.</p>
        <ul class="done-list">
          <li>${icon("circle-check")} Alpenschutz confirms within 5 working days</li>
          <li>${icon("credit-card")} Mastercard Gold keeps your trips covered</li>
          <li>${icon("calendar")} We remind you to check rescue cover before skiing</li>
        </ul>
        <div class="sheet-actions"><button class="sheet-btn green" type="button" data-finish>Continue</button></div>
      </div>`);
    confetti();
    const finish = () => { close(); window.scrollTo({ top: 0, behavior: "smooth" }); applySaved(true); document.dispatchEvent(new CustomEvent("sicherli:saved")); };
    sheet.querySelector("[data-finish]").addEventListener("click", () => {
      if (window.SicherliGrowth) window.SicherliGrowth.fee(finish); else finish();
    });
  }

  function confetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div");
    box.className = "confetti";
    const colors = ["#22A267", "#2D66D0", "#F2B53A", "#7B4FD6", "#0F9D8A"];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      p.style.animationDelay = Math.random() * .4 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.append(p);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 3600);
  }

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast-pill"; t.textContent = msg;
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2600);
  }

  /* Home screen after saving */
  function applySaved(animate) {
    const fy = document.querySelector('[data-flow="overlap"].fy-item');
    if (fy) {
      fy.classList.add("fy-done");
      const ic = fy.querySelector(".fy-icon");
      ic.className = "fy-icon fy-green"; ic.innerHTML = icon("circle-check");
      fy.querySelector("strong").textContent = "CHF 159 / year saved";
      fy.querySelector("small").textContent = "Alpenschutz cancelled · cover ends 31 Mar 2027";
    }
    const tag = document.querySelector('.wallet-card[data-flow="overlap"] .wc-tag');
    if (tag) { tag.textContent = "Ends 31 Mar"; tag.closest(".wallet-card").classList.add("wc-ending"); }
    const line = document.querySelector(".dashboard-hero .hero-value-line");
    if (line) { line.textContent = "✓ CHF 159 / yr saved · CHF 1,000 to claim"; line.classList.toggle("saved", true); }
    paint();
    if (animate) toast("CHF 159 a year saved");
  }

  window.SicherliSheet = { open, close, render, icon, toast, isSaved };
  window.SicherliFlow = { compare: stepCompare };

  function resetDemo() {
    setSaved(false);
    try { localStorage.removeItem("sicherli-plus"); localStorage.removeItem("sicherli-plan"); } catch {}
    location.href = location.pathname;
  }

  function init() {
    document.querySelectorAll('[data-flow="overlap"]').forEach(el => el.addEventListener("click", e => {
      e.preventDefault();
      if (isSaved()) { window.SicherliDetails && window.SicherliDetails.open("ALP"); return; }
      stepCompare();
    }));
    document.querySelectorAll(".profile-dropdown").forEach(menu => {
      const a = document.createElement("a");
      a.href = "#"; a.className = "demo-reset";
      a.innerHTML = `${icon("x")}<span>Reset demo</span>`;
      a.addEventListener("click", e => { e.preventDefault(); resetDemo(); });
      menu.append(a);
    });
    if (isSaved()) applySaved(false);
    else if (location.hash === "#overlap") setTimeout(stepCompare, 450);
    paint();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
