(() => {
  const counter = document.querySelector("[data-count-up]");
  if (!counter) return;

  const target = Number(counter.dataset.countUp);
  if (!Number.isFinite(target)) {
    console.error("Dashboard counter has an invalid target.");
    return;
  }

  const formatter = new Intl.NumberFormat("en-US");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    counter.textContent = formatter.format(target);
    return;
  }

  const duration = 1100;
  const start = performance.now();
  const animate = now => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    counter.textContent = formatter.format(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
})();
