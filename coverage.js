(() => {
  const clauseDetails = {
    "trip-cancellation": {
      title: "Trip cancellation",
      confidence: "Medium",
      sources: [
        {
          document: "Alpenschutz Reiseversicherung Jahresschutz Plus — demo summary",
          text: "Illustrative summary: eligible trip-cancellation costs are shown as covered up to CHF 10,000. Covered reasons, exclusions, claim deadlines and required documents are not specified in this demo."
        },
        {
          document: "Mastercard Gold credit card benefits — demo summary",
          text: "The demo lists trip-cancellation benefits up to CHF 20,000. Check card-payment requirements, exclusions and claim conditions in the current card terms."
        }
      ]
    },
    luggage: {
      title: "Luggage",
      confidence: "Medium",
      sources: [
        {
          document: "Alpenschutz Reiseversicherung Jahresschutz Plus — demo summary",
          text: "Illustrative summary: luggage is shown as covered up to CHF 1,000. Check exclusions, deductibles and item limits in the policy."
        },
        {
          document: "Mastercard Gold credit card benefits — demo summary",
          text: "The demo lists luggage benefits up to CHF 5,000. Check card-payment requirements, exclusions and item limits in the current card terms."
        }
      ]
    },
    "delayed-luggage": {
      title: "Delayed luggage",
      confidence: "Medium",
      sources: [
        {
          document: "Alpenschutz Reiseversicherung Jahresschutz Plus — demo summary",
          text: "The demo data lists delayed-luggage cover up to CHF 500. The waiting period, eligible purchases and proof required are not specified."
        },
        {
          document: "Mastercard Gold credit card benefits — demo summary",
          text: "The claim-flow example lists delayed-luggage cover up to CHF 1,000. Verify the current card terms and claim conditions."
        }
      ]
    },
    "search-rescue": {
      title: "Search & rescue",
      confidence: "High",
      sources: [
        {
          document: "Alpenschutz Reiseversicherung Jahresschutz Plus — demo summary",
          text: "The demo data lists search-and-rescue cover up to CHF 20,000. Check the policy for geographical scope, eligible events and exclusions."
        }
      ]
    },
    "personal-liability": {
      title: "Personal liability",
      confidence: "Needs review",
      sources: [
        {
          document: "AXA household & liability insurance — demo record",
          text: "The demo lists personal-liability cover up to CHF 5,000,000. Review the AXA policy for exclusions, deductibles and exact clause wording."
        }
      ]
    },
    "home-contents": {
      title: "Home contents",
      confidence: "Needs review",
      sources: [
        {
          document: "AXA household & liability insurance — demo record",
          text: "The demo lists home-contents cover up to CHF 80,000. Review the AXA policy for exclusions, deductibles and exact clause wording."
        }
      ]
    },
    "rental-car-excess": {
      title: "Rental car excess",
      confidence: "Needs review",
      sources: [
        {
          document: "Alpenschutz Reiseversicherung Jahresschutz Plus — demo summary",
          text: "The demo data explicitly marks rental-car excess as not covered by this travel policy."
        },
        {
          document: "Mastercard Gold credit card benefits — demo summary",
          text: "No rental-car excess benefit details were supplied. Do not assume the card covers it; check the current card terms."
        }
      ]
    }
  };

  const demoPolicies = [
    {
      id: "demo-axa",
      provider: "AXA",
      type: "Household & liability insurance",
      premium: 320,
      coverages: [
        { risk: "personal-liability", limit: "CHF 5,000,000" },
        { risk: "home-contents", limit: "CHF 80,000" }
      ]
    },
    {
      id: "demo-alpenschutz",
      provider: "Alpenschutz",
      type: "Alpenschutz Reiseversicherung Jahresschutz Plus",
      premium: 159,
      coverages: [
        { risk: "trip-cancellation", limit: "CHF 10,000" },
        { risk: "luggage", limit: "CHF 1,000" },
        { risk: "delayed-luggage", limit: "CHF 500" },
        { risk: "search-rescue", limit: "CHF 20,000" }
      ]
    },
    {
      id: "demo-mastercard",
      provider: "Mastercard Gold",
      type: "Credit card benefits",
      premium: null,
      coverages: [
        { risk: "trip-cancellation", limit: "CHF 20,000" },
        { risk: "luggage", limit: "CHF 5,000" },
        { risk: "delayed-luggage", limit: "CHF 1,000" }
      ]
    }
  ];

  const riskDefinitions = [
    { key: "trip-cancellation", label: "Trip cancellation", icon: "plane", group: "Travel", alwaysVisible: true },
    { key: "luggage", label: "Luggage", icon: "luggage", group: "Travel", alwaysVisible: true },
    { key: "delayed-luggage", label: "Delayed luggage", icon: "clock-3", group: "Travel", alwaysVisible: true },
    { key: "search-rescue", label: "Search & rescue", icon: "crosshair", group: "Travel", alwaysVisible: true },
    { key: "personal-liability", label: "Personal liability", icon: "user-round", group: "Liability", alwaysVisible: true },
    { key: "home-contents", label: "Home contents", icon: "house", group: "Home", alwaysVisible: true },
    { key: "rental-car-excess", label: "Rental car excess", icon: "car", group: "Travel", alwaysVisible: true, gapSource: "Not covered by Alpenschutz; check Mastercard Gold" },
    { key: "travel-medical", label: "Travel medical", icon: "heart-pulse", group: "Travel" },
    { key: "roadside-assistance", label: "Roadside assistance", icon: "wrench", group: "Travel" },
    { key: "legal-protection", label: "Legal protection", icon: "scale", group: "Liability" },
    { key: "accident", label: "Accident", icon: "triangle-alert", group: "Home" }
  ];

  const uploadedCoveragePatterns = [
    ["trip-cancellation", /trip cancellation|cancellation cover|annullation|annullierung/i],
    ["luggage", /luggage|baggage|gepäck|bagages/i],
    ["delayed-luggage", /delayed luggage|delayed baggage|luggage delay|baggage delay|verspätetes gepäck/i],
    ["search-rescue", /search and rescue|search & rescue|rescue costs|search costs|such- und rettungskosten|bergungskosten/i],
    ["personal-liability", /personal liability|privathaftpflicht|responsabilité civile/i],
    ["home-contents", /home contents|household contents|hausrat|ménage/i],
    ["rental-car-excess", /rental car excess|rental excess|car hire excess|collision damage excess|selbstbehalt.*mietwagen/i],
    ["travel-medical", /travel medical|medical expenses abroad|reiseheilkosten/i],
    ["roadside-assistance", /roadside assistance|breakdown assistance|pannenhilfe/i],
    ["legal-protection", /legal protection|rechtsschutz|protection juridique/i],
    ["accident", /accident cover|unfallversicherung|assurance accident/i]
  ];
  const termTypeRisks = {
    "Credit card": ["trip-cancellation", "luggage", "delayed-luggage", "rental-car-excess"],
    Travel: ["trip-cancellation", "luggage", "delayed-luggage", "search-rescue", "travel-medical"],
    Household: ["home-contents"],
    Liability: ["personal-liability"],
    Health: ["travel-medical"]
  };
  let termSourcesByRisk = new Map();
  let coverageByRiskByKey = new Map();

  function normalizeProductName(value) {
    return value.toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function findLibrarySources(risk, terms) {
    return terms.filter(term =>
      risk.policies.some(policy =>
        normalizeProductName(term.product) === normalizeProductName(policy.provider) ||
        normalizeProductName(term.product) === normalizeProductName(policy.type) ||
        normalizeProductName(term.provider) === normalizeProductName(policy.provider)
      ) &&
      (term.covers.length
        ? term.covers.includes(risk.key)
        : termTypeRisks[term.type].includes(risk.key))
    );
  }

  function getUploadedCoverages(coverage) {
    const positiveSegments = coverage
      .split(/[;,\n.]/)
      .filter(segment => !/\b(?:not covered|not insured|excluded|not included|no cover)\b/i.test(segment))
      .join(" ");
    const generalLuggageText = positiveSegments.replace(
      /\b(?:delayed|late|verspätet(?:e|es|en)?)\s+(?:luggage|baggage|gepäck)\b|\b(?:luggage|baggage)\s+delay\b/gi,
      ""
    );

    return uploadedCoveragePatterns
      .filter(([risk, pattern]) => pattern.test(risk === "luggage" ? generalLuggageText : positiveSegments))
      .map(([risk]) => ({ risk, limit: "Not supplied in saved policy" }));
  }

  function readSavedPolicies() {
    try {
      const username = window.sessionStorage.getItem("sicherli-session-v1");
      if (!username) return [];

      const key = `sicherli-local-policies-v1-${encodeURIComponent(username.toLowerCase())}`;
      const stored = window.localStorage.getItem(key);
      if (stored === null) return [];

      const policies = JSON.parse(stored);
      if (!Array.isArray(policies)) throw new Error("Saved policy data is not a list.");

      return policies.map((policy, index) => {
        if (
          !policy ||
          typeof policy.provider !== "string" ||
          !policy.provider.trim() ||
          typeof policy.type !== "string" ||
          !policy.type.trim() ||
          typeof policy.coverage !== "string" ||
          typeof policy.renewal !== "string" ||
          !(policy.premium === null || (typeof policy.premium === "number" && Number.isFinite(policy.premium) && policy.premium >= 0))
        ) {
          throw new Error("A saved policy has an invalid format.");
        }

        return {
          id: `saved-${index}`,
          provider: policy.provider,
          type: policy.type,
          premium: policy.premium,
          coverage: policy.coverage,
          isSaved: true,
          coverages: getUploadedCoverages(policy.coverage)
        };
      });
    } catch (error) {
      console.error("Could not read locally saved policies for the coverage map:", error);
      document.querySelectorAll("[data-policy-data-status]").forEach(status => {
        status.textContent = "Could not read this account's saved policies. The map shows demo policies only.";
        status.hidden = false;
      });
      return [];
    }
  }

  function formatCHF(amount) {
    return `CHF ${amount.toLocaleString("en-CH", { maximumFractionDigits: 2 })}`;
  }

  function renderSavedPolicy(policy) {
    const policyList = document.getElementById("policy-list");
    if (!policyList) return;

    const row = document.createElement("div");
    row.className = "policy";
    const mark = document.createElement("i");
    mark.className = "provider";
    mark.textContent = policy.provider.slice(0, 3).toUpperCase();
    const details = document.createElement("div");
    details.className = "policy-copy";
    const name = document.createElement("strong");
    name.textContent = policy.type;
    const note = document.createElement("small");
    note.textContent = `${policy.provider} · ${policy.coverage || "No common coverage keywords found — review the document manually."}`;
    details.append(name, note);
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = policy.premium === null ? "Premium not added" : `${formatCHF(policy.premium)} / yr`;
    row.append(mark, details, price);
    policyList.append(row);
  }

  function renderCoverageData(savedPolicies, terms) {
    const policies = [...demoPolicies, ...savedPolicies];
    const coverageByRisk = riskDefinitions
      .map(risk => ({
        ...risk,
        policies: policies.filter(policy => policy.coverages.some(coverage => coverage.risk === risk.key))
      }))
      .filter(risk => risk.alwaysVisible || risk.policies.length > 0);
    coverageByRiskByKey = new Map(coverageByRisk.map(risk => [risk.key, risk]));
    const overlaps = coverageByRisk.filter(risk => risk.policies.length > 1);
    const gaps = coverageByRisk.filter(risk => risk.policies.length === 0);
    const overlappingPolicyIds = new Set(overlaps.flatMap(risk => risk.policies.map(policy => policy.id)));
    const possibleSaving = policies
      .filter(policy => overlappingPolicyIds.has(policy.id) && typeof policy.premium === "number")
      .reduce((total, policy) => total + policy.premium, 0);
    termSourcesByRisk = new Map(coverageByRisk.map(risk => [
      risk.key,
      findLibrarySources(risk, terms)
    ]));

    const coverageGroups = document.querySelector("[data-coverage-groups]");
    if (coverageGroups) {
      const groups = ["Travel", "Home", "Liability"].map(group => {
        const groupRisks = coverageByRisk.filter(risk => risk.group === group);
        if (!groupRisks.length) return null;

        const section = document.createElement("section");
        section.className = "coverage-group";
        const heading = document.createElement("div");
        heading.className = "coverage-group-heading";
        const title = document.createElement("h2");
        title.textContent = group;
        const count = document.createElement("span");
        count.textContent = `${groupRisks.length} ${groupRisks.length === 1 ? "risk" : "risks"}`;
        heading.append(title, count);
        const grid = document.createElement("div");
        grid.className = "coverage-tile-grid";

        groupRisks.forEach(risk => {
          const status = risk.policies.length > 1 ? "overlap" : risk.policies.length === 1 ? "covered" : "gap";
          const tile = document.createElement("button");
          tile.type = "button";
          tile.className = `coverage-tile status-${status}`;
          tile.dataset.risk = risk.key;
          tile.dataset.status = status;
          tile.dataset.savedSources = JSON.stringify(risk.policies.filter(policy => policy.isSaved).map(policy => ({
            provider: policy.provider,
            type: policy.type
          })));
          tile.setAttribute("aria-label", `${risk.label}: ${status === "overlap" ? "Overlap" : status === "covered" ? "Covered" : "Gap"}`);

          const icon = document.createElement("i");
          icon.className = "coverage-tile-icon";
          icon.dataset.lucide = risk.icon;
          icon.setAttribute("aria-hidden", "true");
          const name = document.createElement("strong");
          name.className = "coverage-tile-name";
          name.textContent = risk.label;
          const badge = document.createElement("span");
          badge.className = `badge ${status}`;
          badge.textContent = status === "overlap" ? "Overlap" : status === "covered" ? "Covered" : "Gap";
          const providers = document.createElement("div");
          providers.className = "provider-chips";
          risk.policies.forEach(policy => {
            const chip = document.createElement("span");
            chip.className = "provider-chip";
            chip.textContent = policy.provider;
            providers.append(chip);
          });
          if (!risk.policies.length) {
            const chip = document.createElement("span");
            chip.className = "provider-chip provider-chip-empty";
            chip.textContent = "No matching cover";
            providers.append(chip);
          }

          const limits = document.createElement("span");
          limits.className = "coverage-tile-limits";
          limits.textContent = risk.policies.length
            ? risk.policies.map(policy => {
              const benefit = policy.coverages.find(coverage => coverage.risk === risk.key);
              return `${policy.provider}: ${benefit?.limit || "Not supplied in saved policy"}`;
            }).join(" · ")
            : "No matching cover found";
          tile.append(icon, name, badge, providers, limits);
          grid.append(tile);
        });

        section.append(heading, grid);
        return section;
      }).filter(Boolean);
      coverageGroups.replaceChildren(...groups);
    }

    document.querySelectorAll("#dashboard-coverage-rows, #coverage-rows").forEach(tableBody => {
      const visibleRisks = tableBody.id === "dashboard-coverage-rows"
        ? coverageByRisk.slice(0, 3)
        : coverageByRisk;
      const rows = visibleRisks.map(risk => {
        const row = document.createElement("tr");
        const status = risk.policies.length > 1 ? "overlap" : risk.policies.length === 1 ? "covered" : "gap";
        row.dataset.status = status;

        const nameCell = document.createElement("td");
        const trigger = document.createElement("button");
        trigger.className = "risk risk-name risk-trigger";
        trigger.type = "button";
        trigger.dataset.risk = risk.key;
        trigger.dataset.savedSources = JSON.stringify(risk.policies.filter(policy => policy.isSaved).map(policy => ({
          provider: policy.provider,
          type: policy.type
        })));
        const icon = document.createElement("i");
        icon.className = "risk-icon";
        icon.dataset.lucide = risk.icon;
        icon.setAttribute("aria-hidden", "true");
        trigger.append(icon, document.createTextNode(risk.label));
        nameCell.append(trigger);

        const sourceCell = document.createElement("td");
        sourceCell.className = "source";
        sourceCell.append(document.createTextNode(risk.policies.length
          ? [...new Set(risk.policies.map(policy => policy.provider))].join(" · ")
          : risk.gapSource || "No matching cover found"));
        const librarySources = termSourcesByRisk.get(risk.key) || [];
        librarySources.forEach(term => {
          const source = term.pdf_url ? document.createElement("a") : document.createElement("span");
          source.className = term.pdf_url ? "term-source-link" : "term-source-note";
          source.textContent = `Source: ${term.product}, edition ${term.edition}${term.pdf_url ? "" : " · PDF not attached"}`;
          if (term.pdf_url) {
            source.href = term.pdf_url;
            source.target = "_blank";
            source.rel = "noopener noreferrer";
          }
          sourceCell.append(document.createElement("br"), source);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = `badge ${status}`;
        badge.textContent = status === "overlap" ? "Possible overlap" : status === "covered" ? "Covered" : "Needs a check";
        statusCell.append(badge);

        const limitCell = document.createElement("td");
        if (tableBody.id === "dashboard-coverage-rows") limitCell.className = "dashboard-limit";
        const limits = [...new Set(risk.policies.flatMap(policy =>
          policy.coverages.filter(coverage => coverage.risk === risk.key).map(coverage => coverage.limit)
        ))];
        limitCell.textContent = risk.policies.length ? limits.join(" · ") || "Not supplied in saved policy" : "Not covered";
        row.append(nameCell, sourceCell, statusCell, limitCell);
        return row;
      });
      tableBody.replaceChildren(...rows);
    });

    const overlapList = document.getElementById("overlap-list");
    if (overlapList) {
      const overlapItems = overlaps.map(risk => {
        const item = document.createElement("div");
        item.className = "risk-item";
        const icon = document.createElement("i");
        icon.className = "risk-icon";
        icon.dataset.lucide = risk.icon;
        icon.setAttribute("aria-hidden", "true");
        const copy = document.createElement("div");
        copy.className = "risk-copy";
        const name = document.createElement("strong");
        name.textContent = risk.label;
        const providers = document.createElement("small");
        providers.textContent = [...new Set(risk.policies.map(policy => policy.provider))].join(" + ");
        copy.append(name, providers);
        const tag = document.createElement("span");
        tag.className = "amount";
        tag.textContent = "Overlap";
        item.append(icon, copy, tag);
        return item;
      });
      if (overlapItems.length === 0) {
        const empty = document.createElement("p");
        empty.className = "subtitle";
        empty.textContent = "No overlapping cover categories found.";
        overlapItems.push(empty);
      }
      overlapList.replaceChildren(...overlapItems);
    }

    const providerCount = new Set(policies.map(policy => policy.provider.trim().toLowerCase())).size;
    const policyCount = document.getElementById("policy-count");
    const providerCountElement = document.getElementById("provider-count");
    const duplicateCount = document.getElementById("duplicate-count");
    const gapCount = document.getElementById("coverage-gap-count");
    const savingStat = document.getElementById("potential-saving-stat");
    const savingNote = document.getElementById("potential-saving-note");
    const savingAmount = formatCHF(possibleSaving);

    if (policyCount) policyCount.textContent = String(policies.length);
    if (providerCountElement) providerCountElement.textContent = String(providerCount);
    if (duplicateCount) duplicateCount.textContent = `${overlaps.length} ${overlaps.length === 1 ? "area" : "areas"}`;
    if (gapCount) gapCount.textContent = `${gaps.length} ${gaps.length === 1 ? "item" : "items"}`;
    if (savingStat) savingStat.textContent = savingAmount;
    if (savingNote) savingNote.textContent = "Annual premiums on policies with overlapping cover";
    document.querySelectorAll("[data-potential-saving-prefix]").forEach(element => {
      element.textContent = `${element.dataset.potentialSavingPrefix}${savingAmount}${element.dataset.potentialSavingSuffix || ""}`;
    });

    const policySummary = document.getElementById("policy-summary");
    const policyProgress = document.getElementById("policy-progress");
    if (policySummary) policySummary.textContent = `${policies.length} policies and cards · demo plus your saved details`;
    if (policyProgress) policyProgress.textContent = `${policies.length}/${policies.length}`;
    savedPolicies.forEach(renderSavedPolicy);
    window.lucide?.createIcons();

  }

  const panel = document.querySelector("[data-clause-panel]");
  const overlay = document.querySelector("[data-clause-overlay]");
  const letterModal = document.getElementById("letter-modal");
  const closeButton = document.querySelector("[data-clause-close]");
  const title = document.querySelector("[data-clause-title]");
  const confidence = document.querySelector("[data-clause-confidence]");
  const sources = document.querySelector("[data-clause-sources]");
  const limits = document.querySelector("[data-clause-limits]");
  const clauseAction = document.querySelector("[data-clause-action]");

  if (!panel || !overlay || !letterModal || !closeButton || !title || !confidence || !sources || !limits || !clauseAction) {
    console.error("Coverage clause panel is missing required elements.");
    return;
  }

  const savedPolicies = readSavedPolicies();
  renderCoverageData(savedPolicies, []);

  let previouslyFocused = null;
  let sheetDragStart = null;

  function closePanel() {
    panel.hidden = true;
    overlay.hidden = true;
    document.body.classList.remove("clause-open");
    previouslyFocused?.focus();
    previouslyFocused = null;
  }

  function openPanel(risk, trigger) {
    const detail = clauseDetails[risk];
    const riskDefinition = riskDefinitions.find(item => item.key === risk);
    if (!detail && !riskDefinition) {
      console.error("No demo clause details are configured for coverage risk:", risk);
      return;
    }

    const savedSources = JSON.parse(trigger.dataset.savedSources || "[]");
    const riskData = coverageByRiskByKey.get(risk);
    previouslyFocused = trigger;
    title.textContent = detail?.title || riskDefinition.label;
    const confidenceLabel = savedSources.length ? "Needs review" : detail?.confidence || "Needs review";
    confidence.textContent = confidenceLabel;
    confidence.className = `confidence confidence-${confidenceLabel.toLowerCase().replace(/\s+/g, "-")}`;
    const status = trigger.dataset.status || (riskData?.policies.length > 1 ? "overlap" : riskData?.policies.length ? "covered" : "gap");
    clauseAction.hidden = status === "covered";
    clauseAction.textContent = status === "overlap" ? "Help me cancel" : "Check cover";
    if (status === "overlap") {
      clauseAction.dataset.openLetter = "";
      clauseAction.dataset.clauseAction = "cancel";
    } else {
      delete clauseAction.dataset.openLetter;
      clauseAction.dataset.clauseAction = "check";
    }

    const limitCards = (riskData?.policies || []).map(policy => {
      const card = document.createElement("div");
      card.className = "clause-limit-card";
      const provider = document.createElement("strong");
      provider.textContent = policy.provider;
      const benefit = policy.coverages.find(coverage => coverage.risk === risk);
      const amount = document.createElement("span");
      amount.textContent = benefit?.limit || "Not supplied in saved policy";
      card.append(provider, amount);
      return card;
    });
    limits.replaceChildren(...limitCards);

    const panelSources = [
      ...(detail?.sources || []).map(source => ({
        ...source,
        document: `Demo clause summary · ${source.document} · edition not supplied in demo data`
      })),
      ...savedSources.map(source => ({
        document: `${source.provider} — saved ${source.type}`,
        text: `“Your saved policy details list ${riskDefinition.label} as covered.” The benefit limit and policy conditions have not been independently verified.`
      })),
      ...(termSourcesByRisk.get(risk) || []).map(source => ({
        document: `${source.provider} · ${source.product}, edition ${source.edition}`,
        text: `${source.status.label}. Open the terms document to review the official wording.`,
        pdf_url: source.pdf_url
      }))
    ];
    const sourceCards = panelSources.map(source => {
      const card = document.createElement("section");
      card.className = "clause-source";
      const documentName = document.createElement("strong");
      documentName.textContent = source.document;
      const clauseText = document.createElement("p");
      clauseText.textContent = `“${source.text}”`;
      card.append(documentName, clauseText);
      if (source.pdf_url) {
        const link = document.createElement("a");
        link.href = source.pdf_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "button secondary small clause-source-link";
        link.textContent = "Open PDF";
        card.append(link);
      }
      return card;
    });
    sources.replaceChildren(...sourceCards);

    panel.hidden = false;
    overlay.hidden = false;
    document.body.classList.add("clause-open");
    window.lucide?.createIcons();
    closeButton.focus();
  }

  panel.addEventListener("pointerdown", event => {
    if (!window.matchMedia("(max-width: 767px)").matches || event.clientY - panel.getBoundingClientRect().top > 40) return;
    sheetDragStart = event.clientY;
    panel.setPointerCapture(event.pointerId);
  });
  panel.addEventListener("pointerup", event => {
    if (sheetDragStart !== null && event.clientY - sheetDragStart > 72) closePanel();
    sheetDragStart = null;
  });
  panel.addEventListener("pointercancel", () => { sheetDragStart = null; });

  document.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest("[data-risk]");
    if (trigger) openPanel(trigger.dataset.risk, trigger);
  });

  clauseAction.addEventListener("click", () => {
    if (clauseAction.dataset.clauseAction === "check") {
      window.location.href = "ask.html";
    } else if (clauseAction.dataset.clauseAction === "cancel") {
      openLetter(clauseAction);
    }
  });

  void window.SicherliTerms.load()
    .then(terms => renderCoverageData(savedPolicies, terms))
    .catch(error => {
      console.error("Could not load terms for the coverage map:", error);
      document.querySelectorAll("[data-terms-map-status]").forEach(status => {
        status.textContent = error instanceof Error ? error.message : "Could not load terms.json.";
        status.hidden = false;
      });
    });
  closeButton.addEventListener("click", closePanel);
  overlay.addEventListener("click", closePanel);
  document.addEventListener("keydown", event => {
    if (panel.hidden) return;
    if (letterModal.classList.contains("open")) return;
    if (event.key === "Escape") {
      closePanel();
    } else if (event.key === "Tab") {
      event.preventDefault();
      closeButton.focus();
    }
  });

  const letter = document.getElementById("letter");
  const letterStatus = document.querySelector("[data-letter-status]");
  const copyDraftButton = document.querySelector("[data-copy-letter]");
  const letterTriggers = document.querySelectorAll("[data-open-letter]");

  if (!letterModal || !letter || !letterStatus || !copyDraftButton) {
    console.error("Cancellation letter modal is missing required elements.");
    return;
  }

  let letterTrigger = null;
  const letterCloseButtons = letterModal.querySelectorAll("[data-letter-close]");

  function closeLetter() {
    letterModal.classList.remove("open");
    document.body.classList.remove("letter-open");
    letterTrigger?.focus();
    letterTrigger = null;
  }

  function openLetter(trigger) {
    letterTrigger = trigger;
    letterStatus.textContent = "";
    letterModal.classList.add("open");
    document.body.classList.add("letter-open");
    letterCloseButtons[0]?.focus();
  }

  letterTriggers.forEach(trigger => {
    trigger.addEventListener("click", () => openLetter(trigger));
  });
  letterCloseButtons.forEach(button => button.addEventListener("click", closeLetter));
  letterModal.addEventListener("click", event => {
    if (event.target === letterModal) closeLetter();
  });
  copyDraftButton.addEventListener("click", async () => {
    if (!navigator.clipboard?.writeText) {
      letter.focus();
      letter.select();
      letterStatus.textContent = "Clipboard access is unavailable. The draft is selected so you can copy it manually.";
      return;
    }

    try {
      await navigator.clipboard.writeText(letter.value);
      letterStatus.textContent = "Draft copied. Review and complete all placeholders before sending.";
    } catch (error) {
      console.error("Could not copy the cancellation draft:", error);
      letter.focus();
      letter.select();
      letterStatus.textContent = "Could not copy automatically. The draft is selected so you can copy it manually.";
    }
  });
  document.addEventListener("keydown", event => {
    if (!letterModal.classList.contains("open")) return;
    if (event.key === "Escape") {
      closeLetter();
    } else if (event.key === "Tab") {
      const focusableElements = Array.from(letterModal.querySelectorAll("button:not([disabled]), textarea"));
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
