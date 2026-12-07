(() => {
  const steps = [...document.querySelectorAll("[data-step]")];
  const progressSteps = [...document.querySelectorAll("[data-progress-step]")];
  const cards = [...document.querySelectorAll("[data-card-choice]")];
  const takePhoto = document.querySelector("[data-take-photo]");
  const scanOverlay = document.querySelector("[data-scan-overlay]");
  const scanStatus = document.querySelector("[data-scan-status]");
  const scanResult = document.querySelector("[data-scan-result]");
  const stepTwoContinue = document.querySelector('[data-step="2"] [data-next-step="3"]');

  function showStep(stepNumber) {
    steps.forEach(step => {
      step.hidden = Number(step.dataset.step) !== stepNumber;
    });
    progressSteps.forEach(progress => {
      const active = Number(progress.dataset.progressStep) === stepNumber;
      progress.classList.toggle("active", active);
      progress.classList.toggle("complete", Number(progress.dataset.progressStep) < stepNumber);
      if (active) progress.setAttribute("aria-current", "step");
      else progress.removeAttribute("aria-current");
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
      showStep(target);
    });
  });

  takePhoto.addEventListener("click", () => {
    takePhoto.disabled = true;
    scanOverlay.hidden = false;
    scanStatus.textContent = "Reading your policy…";
    scanResult.hidden = true;
    window.setTimeout(() => {
      scanOverlay.hidden = true;
      scanResult.hidden = false;
      scanStatus.textContent = "Sample scan complete. Review the one field that needs checking.";
      takePhoto.hidden = true;
      stepTwoContinue.hidden = false;
      window.lucide?.createIcons();
    }, 2000);
  });
})();
