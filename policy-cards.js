/* Sicherli – turns policy rows into compact wallet cards with status + coverage chips */
(function () {
  const TYPES = [
    ["card", /mastercard|visa|amex|credit card|card benefits/i],
    ["travel", /travel|reise|trip/i],
    ["health", /health|kranken|hospital|spital/i],
    ["car", /\bcar\b|motor|auto|vehicle/i],
    ["household", /household|hausrat|liability|haftpflicht|home/i]
  ];
  const LABEL = { household: "Home & liability", travel: "Travel", card: "Credit card benefits", health: "Health", car: "Car" };
  const MAX_CHIPS = 2;
  const saved = () => { try { return localStorage.getItem("sicherli-saved-alpenschutz") === "1"; } catch { return false; } };

  function status(row, mark) {
    if (row.classList.contains("user-added-policy")) return ["new", "New"];
    if (mark === "ALP") return saved() ? ["ok", "Ends 31 Mar 2027"] : ["warn", "Double cover"];
    if (mark === "MC") return ["info", "Pay trips with card"];
    if (mark === "AXA") return ["ok", "All good"];
    return null;
  }

  function enhance(row) {
    if (row.dataset.enhanced) return;
    row.dataset.enhanced = "1";
    const title = row.querySelector(".policy-copy strong");
    const small = row.querySelector(".policy-copy small");
    const price = row.querySelector(".price");
    const markEl = row.querySelector(".provider");
    const mark = markEl ? markEl.textContent.trim() : "";
    const text = (title ? title.textContent : "") + " " + (small ? small.textContent : "");
    const type = (TYPES.find(([, re]) => re.test(text)) || ["household"])[0];
    row.classList.add("t-" + type);
    row.dataset.kind = type === "card" ? "card" : "insurance";
    const meta = document.createElement("span");
    meta.className = "pc-meta";
    meta.textContent = LABEL[type];
    title && title.after(meta);
    if (price && /included/i.test(price.textContent)) price.classList.add("is-included");

    const foot = document.createElement("div");
    foot.className = "pc-foot";
    const st = status(row, mark);
    if (st) {
      const b = document.createElement("span");
      b.className = "pc-status s-" + st[0];
      b.textContent = st[1];
      foot.append(b);
    }
    if (small) {
      const items = small.textContent.split(/\s·\s/).map(s => s.trim()).filter(Boolean)
        .filter(item => !(row.classList.contains("user-added-policy") && item === items0(small)));
      items.slice(0, MAX_CHIPS).forEach(item => foot.append(chip(item)));
      if (items.length > MAX_CHIPS) {
        const more = document.createElement("span");
        more.className = "pc-chip pc-more";
        more.textContent = `+${items.length - MAX_CHIPS} more`;
        foot.append(more);
      }
    }
    row.append(foot);
    if (["AXA", "ALP", "MC"].includes(mark)) {
      row.classList.add("is-tappable");
      row.setAttribute("role", "button");
      row.tabIndex = 0;
      row.addEventListener("keydown", e => { if (e.key === "Enter") row.click(); });
    }
  }
  // for user-added rows the first item is the provider name – skip it as a chip
  function items0(small) { return small.textContent.split(/\s·\s/)[0].trim(); }

  function chip(item) {
    const c = document.createElement("span");
    c.className = "pc-chip";
    if (/not covered|nicht gedeckt|excluded/i.test(item)) {
      c.classList.add("is-gap");
      c.append(item.replace(/\s*not covered/i, ""));
      return c;
    }
    const m = item.match(/^(.*?)\s*(CHF\s?[\d'.,]+)$/);
    if (m) { c.append(m[1] + " "); const b = document.createElement("b"); b.textContent = m[2].replace(",000,000", " m").replace(/,000$/, "k"); c.append(b); }
    else c.append(item);
    return c;
  }

  function run() {
    const list = document.getElementById("policy-list");
    if (!list) return;
    list.querySelectorAll(".policy").forEach(enhance);
    new MutationObserver(() => {
      list.querySelectorAll(".policy").forEach(enhance);
      document.dispatchEvent(new CustomEvent("sicherli:policies-changed"));
    }).observe(list, { childList: true });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
})();
