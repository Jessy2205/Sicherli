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
          text: "Trip-cancellation benefits are listed as included. The benefit limit and any card-payment conditions were not supplied; verify the current card terms."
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
          text: "Luggage benefits are listed as included. The benefit limit and any card-payment conditions were not supplied; verify the current card terms."
        }
      ]
    },
    "delayed-luggage": {
      title: "Delayed luggage",
      confidence: "High",
      sources: [
        {
          document: "Alpenschutz Reiseversicherung Jahresschutz Plus — demo summary",
          text: "The demo data lists delayed-luggage cover up to CHF 500. The waiting period, eligible purchases and proof required are not specified."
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
          text: "The demo record lists personal-liability cover, but does not include the insured sum, exclusions or exact clause text. Review the AXA policy."
        }
      ]
    },
    "home-contents": {
      title: "Home contents",
      confidence: "Needs review",
      sources: [
        {
          document: "AXA household & liability insurance — demo record",
          text: "The demo record lists home-contents cover, but does not include the insured sum, exclusions or exact clause text. Review the AXA policy."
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

  const panel = document.querySelector("[data-clause-panel]");
  const overlay = document.querySelector("[data-clause-overlay]");
  const closeButton = document.querySelector("[data-clause-close]");
  const title = document.querySelector("[data-clause-title]");
  const confidence = document.querySelector("[data-clause-confidence]");
  const sources = document.querySelector("[data-clause-sources]");

  if (!panel || !overlay || !closeButton || !title || !confidence || !sources) {
    console.error("Coverage clause panel is missing required elements.");
    return;
  }

  let previouslyFocused = null;

  function closePanel() {
    panel.hidden = true;
    overlay.hidden = true;
    document.body.classList.remove("clause-open");
    previouslyFocused?.focus();
    previouslyFocused = null;
  }

  function openPanel(risk, trigger) {
    const detail = clauseDetails[risk];
    if (!detail) {
      console.error("No demo clause details are configured for coverage risk:", risk);
      return;
    }

    previouslyFocused = trigger;
    title.textContent = detail.title;
    confidence.textContent = detail.confidence;
    confidence.className = `confidence confidence-${detail.confidence.toLowerCase().replace(/\s+/g, "-")}`;

    const sourceCards = detail.sources.map(source => {
      const card = document.createElement("section");
      card.className = "clause-source";
      const documentName = document.createElement("strong");
      documentName.textContent = source.document;
      const clauseText = document.createElement("p");
      clauseText.textContent = source.text;
      card.append(documentName, clauseText);
      return card;
    });
    sources.replaceChildren(...sourceCards);

    panel.hidden = false;
    overlay.hidden = false;
    document.body.classList.add("clause-open");
    closeButton.focus();
  }

  document.querySelectorAll("[data-risk]").forEach(trigger => {
    trigger.addEventListener("click", () => openPanel(trigger.dataset.risk, trigger));
  });
  closeButton.addEventListener("click", closePanel);
  overlay.addEventListener("click", closePanel);
  document.addEventListener("keydown", event => {
    if (panel.hidden) return;
    if (event.key === "Escape") {
      closePanel();
    } else if (event.key === "Tab") {
      event.preventDefault();
      closeButton.focus();
    }
  });
})();
