/* Sicherli – first-time user: empty wallet until the first policy or card is added */
(function () {
  const KEY = "sicherli-onboarded";
  let fresh = false;
  try { fresh = localStorage.getItem(KEY) !== "1"; } catch (e) {}
  if (!fresh) return;
  document.documentElement.classList.add("is-fresh");

  const icon = n => `<i data-lucide="${n}" aria-hidden="true"></i>`;

  function openAdd() {
    const S = window.SicherliSheet;
    if (!S) { location.href = "onboarding.html"; return; }
    S.open(`
      <h2 style="margin-top:4px">Add to your wallet</h2>
      <p class="sheet-lead">Start with one policy or card. Sicherli reads cover, limits and renewal dates for you.</p>
      <div class="add-options">
        <a class="add-opt" href="onboarding.html"><span class="ao-icon ao-blue">${icon("camera")}</span><span><strong>Snap a policy</strong><small>Take a photo of the first page</small></span>${icon("chevron-right")}</a>
        <a class="add-opt" href="policies.html#upload"><span class="ao-icon ao-teal">${icon("files")}</span><span><strong>Upload PDF or photo</strong><small>From your files</small></span>${icon("chevron-right")}</a>
        <a class="add-opt" href="onboarding.html" data-add-card><span class="ao-icon ao-violet">${icon("credit-card")}</span><span><strong>Add a credit card</strong><small>We find the insurance benefits</small></span>${icon("chevron-right")}</a>
      </div>
      <p class="trust-badge" style="justify-content:center;margin-top:14px">${icon("lock-keyhole")}<span>Swiss-hosted · encrypted · never used to train AI</span></p>`);
  }

  function mount() {
    const main = document.querySelector("#dashboard") || document.querySelector("main");
    if (!main || document.querySelector(".fresh-home")) return;
    const box = document.createElement("section");
    box.className = "fresh-home";
    box.innerHTML = `
      <p class="fresh-hello">Welcome, Anna</p>
      <div class="fresh-hero">
        <h1>Let's find the money in your insurance</h1>
        <p>Add a policy or a card. Sicherli checks for double cover, gaps and claims you are owed.</p>
        <button type="button" class="fresh-add" data-fresh-add>${icon("plus")} Add your first policy</button>
      </div>
      <div class="m-section-head"><h2>How it works</h2></div>
      <ol class="fresh-steps">
        <li><span>1</span><div><strong>Pick</strong><small>the cards you own</small></div></li>
        <li><span>2</span><div><strong>Snap</strong><small>or upload your policies</small></div></li>
        <li><span>3</span><div><strong>See</strong><small>what you pay twice and what you are owed</small></div></li>
        <li><span>4</span><div><strong>Act</strong><small>cancel or claim in one tap</small></div></li>
      </ol>
      <p class="trust-badge">${icon("lock-keyhole")}<span>No card numbers, no bank logins</span></p>`;
    main.prepend(box);
    box.querySelector("[data-fresh-add]").addEventListener("click", openAdd);
    window.lucide && window.lucide.createIcons();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mount) : mount();
})();
