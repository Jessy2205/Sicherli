/* Sicherli – turns policy rows into wallet cards with coverage chips */
(function () {
  const TYPES = [
    ["card", /mastercard|visa|amex|card/i],
    ["travel", /travel|reise|trip/i],
    ["health", /health|kranken|hospital|spital/i],
    ["car", /car|motor|auto|vehicle/i],
    ["household", /household|hausrat|liability|haftpflicht|home/i]
  ];
  function enhance(row) {
    if (row.dataset.enhanced) return;
    row.dataset.enhanced = "1";
    const title = row.querySelector(".policy-copy strong");
    const small = row.querySelector(".policy-copy small");
    const price = row.querySelector(".price");
    const text = (title ? title.textContent : "") + " " + (small ? small.textContent : "");
    const type = (TYPES.find(([, re]) => re.test(text)) || ["household"])[0];
    row.classList.add("t-" + type);
    const meta = document.createElement("span");
    meta.className = "pc-meta";
    meta.textContent = { household: "Home & liability", travel: "Travel", card: "Credit card benefits", health: "Health", car: "Car" }[type];
    title && title.after(meta);
    if (price && /included/i.test(price.textContent)) price.classList.add("is-included");
    if (small) {
      const chips = document.createElement("div");
      chips.className = "pc-chips";
      small.textContent.split(/\s·\s/).map(s => s.trim()).filter(Boolean).forEach(item => {
        const chip = document.createElement("span");
        chip.className = "pc-chip";
        if (/not covered|nicht gedeckt|excluded/i.test(item)) {
          chip.classList.add("is-gap");
          chip.append(item.replace(/\s*not covered/i, ""));
        } else {
          const m = item.match(/^(.*?)\s*(CHF\s?[\d'.,]+)$/);
          if (m) { chip.append(m[1] + " "); const b = document.createElement("b"); b.textContent = m[2]; chip.append(b); }
          else chip.append(item);
        }
        chips.append(chip);
      });
      row.append(chips);
    }
  }
  function run() {
    const list = document.getElementById("policy-list");
    if (!list) return;
    list.querySelectorAll(".policy").forEach(enhance);
    new MutationObserver(() => list.querySelectorAll(".policy").forEach(enhance)).observe(list, { childList: true });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
})();
