(() => {
  const allowedTypes = ["Credit card", "Travel", "Household", "Liability", "Health"];
  const riskKeys = new Set([
    "trip-cancellation",
    "luggage",
    "delayed-luggage",
    "search-rescue",
    "personal-liability",
    "home-contents",
    "rental-car-excess",
    "travel-medical",
    "roadside-assistance",
    "legal-protection",
    "accident"
  ]);
  const riskLabels = new Map([
    ["trip cancellation", "trip-cancellation"],
    ["luggage", "luggage"],
    ["delayed luggage", "delayed-luggage"],
    ["search & rescue", "search-rescue"],
    ["search and rescue", "search-rescue"],
    ["personal liability", "personal-liability"],
    ["home contents", "home-contents"],
    ["rental car excess", "rental-car-excess"],
    ["travel medical", "travel-medical"],
    ["roadside assistance", "roadside-assistance"],
    ["legal protection", "legal-protection"],
    ["accident", "accident"]
  ]);

  function resolvePdfPath(value) {
    if (value === undefined || value === null || value === "") return null;
    if (typeof value !== "string" || !value.trim()) {
      throw new Error("Every terms document needs a PDF path.");
    }
    let path = value.trim().replace(/\\/g, "/");
    if (path.startsWith("/") || /^[a-z][a-z\d+.-]*:/i.test(path)) {
      throw new Error("PDF paths must be relative to the site.");
    }
    if (path.startsWith("./")) path = path.slice(2);
    if (path.startsWith("terms/")) path = path.slice("terms/".length);
    const segments = path.split("/");
    if (segments.some(segment => !segment || segment === "." || segment === "..") || !/\.pdf$/i.test(path)) {
      throw new Error("PDF paths must point to a PDF inside the terms folder.");
    }
    return `terms/${path}`;
  }

  function resolveSourceUrl(value) {
    if (value === undefined || value === null || value === "") return null;
    if (typeof value !== "string" || !value.trim()) {
      throw new Error("Every terms document needs an official source URL.");
    }
    const url = new URL(value);
    if (url.protocol !== "https:") {
      throw new Error("Official source URLs must use HTTPS.");
    }
    return url.href;
  }

  function resolveStatus(value) {
    if (typeof value !== "string") {
      throw new Error("Every terms document needs a review status.");
    }
    const status = value.trim().toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ");
    if (status === "verified") return { label: "Verified", key: "verified" };
    if (status === "in_review" || status === "in review") {
      return { label: "New edition – in review", key: "review" };
    }
    if (status === "new edition - in review") return { label: "New edition – in review", key: "review" };
    throw new Error(`Unsupported terms review status: ${value}`);
  }

  function resolveCoveredRisks(value, index) {
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
      throw new Error(`Document ${index + 1}: covers must be an array of risk names or keys.`);
    }
    return [...new Set(value.map(risk => {
      if (typeof risk !== "string") {
        throw new Error(`Document ${index + 1}: each covered risk must be a string.`);
      }
      const normalizedRisk = risk.trim().toLowerCase();
      const key = riskKeys.has(normalizedRisk) ? normalizedRisk : riskLabels.get(normalizedRisk);
      if (!key) throw new Error(`Document ${index + 1}: unknown covered risk "${risk}".`);
      return key;
    }))];
  }

  function parseDocuments(value) {
    if (!Array.isArray(value)) {
      throw new Error("terms.json must contain a list of documents.");
    }
    return value.map((document, index) => {
      if (!document || typeof document !== "object" || Array.isArray(document)) {
        throw new Error(`Document ${index + 1} must be an object.`);
      }
      for (const field of ["provider", "product", "type", "edition", "last_checked"]) {
        if (typeof document[field] !== "string" || !document[field].trim()) {
          throw new Error(`Document ${index + 1} is missing ${field}.`);
        }
      }
      const type = allowedTypes.find(value => value.toLowerCase() === document.type.trim().toLowerCase());
      if (!type) {
        throw new Error(`Document ${index + 1} has an unsupported type.`);
      }
      if (document.demo !== undefined && typeof document.demo !== "boolean") {
        throw new Error(`Document ${index + 1}: demo must be true or false.`);
      }
      return {
        provider: document.provider.trim(),
        product: document.product.trim(),
        type,
        edition: document.edition.trim(),
        last_checked: document.last_checked.trim(),
        status: resolveStatus(document.status),
        pdf_url: resolvePdfPath(document.pdf || document.file),
        source_url: resolveSourceUrl(document.source_url),
        covers: resolveCoveredRisks(document.covers ?? document.risks, index),
        demo: document.demo === true
      };
    });
  }

  async function load() {
    const response = await fetch("terms.json");
    if (!response.ok) throw new Error(`Could not load terms.json (${response.status}).`);
    return parseDocuments(await response.json());
  }

  window.SicherliTerms = { load };
})();
