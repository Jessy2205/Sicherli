(() => {
  const steps = [...document.querySelectorAll("[data-step]")];
  const progressSteps = [...document.querySelectorAll("[data-progress-step]")];
  const cards = [...document.querySelectorAll("[data-card-choice]")];
  const takePhoto = document.querySelector("[data-take-photo]");
  const scanOverlay = document.querySelector("[data-scan-overlay]");
  const scanStatus = document.querySelector("[data-scan-status]");
  const scanResult = document.querySelector("[data-scan-result]");
  const stepTwoContinue = document.querySelector('[data-step="2"] [data-next-step="3"]');
  const frame = document.querySelector(".camera-frame");
  const samplePage = frame.querySelector(".pdfdoc");
  const uploadBtn = document.querySelector("[data-upload-pdf]");
  const snapButtons = document.querySelector("[data-snap-buttons]");
  const pdfInput = document.querySelector("[data-pdf-input]");
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function showStep(stepNumber) {
    steps.forEach(step => { step.hidden = Number(step.dataset.step) !== stepNumber; });
    progressSteps.forEach(progress => {
      const active = Number(progress.dataset.progressStep) === stepNumber;
      progress.classList.toggle("active", active);
      progress.classList.toggle("complete", Number(progress.dataset.progressStep) < stepNumber);
      if (active) progress.setAttribute("aria-current", "step"); else progress.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  cards.forEach(card => {
    card.addEventListener("click", () => {
      const selected = card.getAttribute("aria-pressed") !== "true";
      card.setAttribute("aria-pressed", String(selected));
      card.classList.toggle("selected", selected);
    });
  });

  document.querySelectorAll("[data-next-step]").forEach(button => {
    button.addEventListener("click", () => {
      const target = Number(button.dataset.nextStep);
      if (target === 3 && scanResult.hidden) return;
      if (target === 3) { try { localStorage.setItem("sicherli-onboarded", "1"); } catch (e) {} }
      showStep(target);
    });
  });

  // Highlight the read fields one by one, then fill in the form (demo values)
  async function readFields(fields) {
    const rows = [...scanResult.querySelectorAll("[data-r]")];
    rows.forEach(r => { r.classList.remove("filled"); r.classList.add("pending"); });
    let n = 0;
    for (const f of fields) {
      f.classList.add("hl");
      if (f.dataset.low) f.classList.add("low");
      n += 1;
      scanStatus.textContent = `Reading field ${n} of ${fields.length}: ${f.dataset.label}`;
      await wait(330);
    }
    scanStatus.textContent = "Filling in your policy…";
    scanResult.hidden = false;
    window.lucide?.createIcons();
    for (const r of rows) {
      r.classList.remove("pending");
      r.classList.add("filled");
      await wait(220);
    }
    scanStatus.textContent = "Scan complete. Check the one field marked below.";
    if (snapButtons) snapButtons.hidden = true; else takePhoto.hidden = true;
    stepTwoContinue.hidden = false;
  }

  async function scanIntro(text) {
    scanResult.hidden = true;
    frame.classList.add("flash");
    await wait(260);
    frame.classList.remove("flash");
    scanOverlay.hidden = false;
    scanStatus.textContent = text;
    await wait(1300);
    scanOverlay.hidden = true;
  }

  // Path 1: photo (shows the built-in sample page)
  takePhoto.addEventListener("click", async () => {
    takePhoto.disabled = true; if (uploadBtn) uploadBtn.disabled = true;
    await scanIntro("Reading your policy…");
    await readFields([...samplePage.querySelectorAll("[data-f]")]);
  });

  // Path 2: a real PDF – rendered with pdf.js, the fields are found in its text
  const FIELDS = [
    ["provider", "Provider", "Alpenschutz"],
    ["product", "Product", "Travel Plus"],
    ["type", "Type", "Reiseversicherung"],
    ["premium", "Premium", "CHF 159.00"],
    ["renewal", "Renewal", "31.03.2027", true],
    ["cancel", "Trip cancellation", "CHF 10'000"],
    ["luggage", "Luggage", "CHF 1'000"],
    ["delay", "Delayed luggage", "CHF 500"],
    ["rescue", "Search & rescue", "CHF 20'000"],
    ["rental", "Rental-car excess", "nicht versichert"]
  ];

  async function renderPdf(file) {
    const lib = window.pdfjsLib;
    if (!lib) throw new Error("no pdf.js");
    lib.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.js";
    const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
    const page = await pdf.getPage(1);
    const box = document.createElement("div");
    box.className = "pdf-live";
    samplePage.hidden = true;
    frame.querySelector(".pdf-live")?.remove();
    samplePage.after(box);
    const cssW = box.clientWidth || 330;
    const base = page.getViewport({ scale: 1 });
    const scale = (cssW * (window.devicePixelRatio || 1) * 1.5) / base.width;
    const vp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = vp.width; canvas.height = vp.height;
    box.append(canvas);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    const text = await page.getTextContent();
    const found = [];
    for (const [key, label, needle, low] of FIELDS) {
      const it = text.items.find(i => (i.str || "").includes(needle));
      if (!it) continue;
      const str = it.str, at = str.indexOf(needle);
      const t = lib.Util.transform(vp.transform, it.transform);
      const h = Math.hypot(t[2], t[3]);
      const w = it.width * scale;
      const x0 = t[4] + w * (at / str.length), wN = w * (needle.length / str.length);
      const el = document.createElement("span");
      el.className = "pdf-box"; el.dataset.f = key; el.dataset.label = label;
      if (low) el.dataset.low = "1";
      el.style.left = (x0 - 3) / vp.width * 100 + "%";
      el.style.top = (t[5] - h - 2) / vp.height * 100 + "%";
      el.style.width = (wN + 6) / vp.width * 100 + "%";
      el.style.height = (h * 1.25 + 4) / vp.height * 100 + "%";
      box.append(el);
      found.push(el);
    }
    return found;
  }

  uploadBtn?.addEventListener("click", () => pdfInput.click());
  pdfInput?.addEventListener("change", async () => {
    const file = pdfInput.files && pdfInput.files[0];
    if (!file) return;
    takePhoto.disabled = true; if (uploadBtn) uploadBtn.disabled = true;
    scanStatus.textContent = `Opening ${file.name}…`;
    let fields = [];
    try { fields = await renderPdf(file); } catch (e) { fields = []; }
    if (!fields.length) {                         // not our sample: fall back to the demo page
      samplePage.hidden = false;
      frame.querySelector(".pdf-live")?.remove();
      fields = [...samplePage.querySelectorAll("[data-f]")];
    }
    await scanIntro("Reading your PDF…");
    await readFields(fields);
    pdfInput.value = "";
  });
})();
