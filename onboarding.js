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

  // Demo: the AI "reads" the page field by field, highlights it, then fills the form
  takePhoto.addEventListener("click", async () => {
    takePhoto.disabled = true;
    scanResult.hidden = true;
    frame.classList.add("flash");
    await wait(260);
    frame.classList.remove("flash");
    scanOverlay.hidden = false;
    scanStatus.textContent = "Reading your policy…";
    await wait(1300);
    scanOverlay.hidden = true;
    const fields = [...document.querySelectorAll(".pdfdoc [data-f]")];
    const rows = [...scanResult.querySelectorAll("[data-r]")];
    rows.forEach(r => r.classList.add("pending"));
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
    takePhoto.hidden = true;
    stepTwoContinue.hidden = false;
  });
})();
