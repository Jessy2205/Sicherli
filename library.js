(() => {
  const list = document.getElementById("terms-list");
  const search = document.getElementById("terms-search");
  const typeFilter = document.getElementById("terms-type-filter");
  const status = document.getElementById("terms-status");
  let documents = [];

  function setStatus(message, state = "") {
    status.textContent = message;
    status.dataset.state = state;
  }

  function createLink(href, label, secondary = false) {
    const link = document.createElement("a");
    link.className = secondary ? "button secondary" : "button";
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    return link;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const selectedType = typeFilter.value;
    const filtered = documents.filter(term => {
      const searchable = [
        term.provider,
        term.product,
        term.type,
        term.edition,
        term.last_checked
      ].join(" ").toLowerCase();
      return (selectedType === "all" || term.type === selectedType) && searchable.includes(query);
    });

    const cards = filtered.map(term => {
      const card = document.createElement("article");
      card.className = "card term-card";

      const header = document.createElement("div");
      header.className = "term-card-header";
      const product = document.createElement("h2");
      product.textContent = term.product;
      const badge = document.createElement("span");
      badge.className = `term-status ${term.status.key}`;
      badge.textContent = term.status.label;
      header.append(product, badge);

      const provider = document.createElement("p");
      provider.className = "term-provider";
      provider.textContent = term.provider;

      const details = document.createElement("dl");
      details.className = "term-details";
      [
        ["Type", term.type],
        ["Edition", term.edition],
        ["Last checked", term.last_checked]
      ].forEach(([label, value]) => {
        const group = document.createElement("div");
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = value;
        group.append(term, description);
        details.append(group);
      });

      const actions = document.createElement("div");
      actions.className = "term-actions";
      if (term.pdf_url) actions.append(createLink(term.pdf_url, "Open PDF"));
      if (term.source_url) actions.append(createLink(term.source_url, "Official source", true));
      const demoNote = document.createElement("p");
      demoNote.className = "term-document-note";
      demoNote.textContent = term.demo
        ? "Plain-language summary · the official wording applies"
        : !term.pdf_url && !term.source_url
          ? "No provider document attached"
          : "";
      card.append(header, provider, details);
      if (demoNote.textContent) card.append(demoNote);
      if (actions.childElementCount) card.append(actions);
      return card;
    });
    list.replaceChildren(...cards);

    if (documents.length === 0) {
      setStatus("No terms documents are listed in terms.json yet.");
      const empty = document.createElement("p");
      empty.className = "terms-empty";
      empty.textContent = "Add document entries to terms.json and place their PDFs in the terms folder.";
      list.append(empty);
    } else if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "terms-empty";
      empty.textContent = "No documents match your search and filter.";
      list.append(empty);
      setStatus(`${documents.length} documents in the library.`);
    } else {
      setStatus(`${filtered.length} of ${documents.length} documents shown.`);
    }
  }

  search.addEventListener("input", render);
  typeFilter.addEventListener("change", render);

  void window.SicherliTerms.load()
    .then(loadedDocuments => {
      documents = loadedDocuments;
      render();
    })
    .catch(error => {
      console.error("Could not load the terms library:", error);
      setStatus(error instanceof Error ? error.message : "Could not load the terms library.", "error");
      const empty = document.createElement("p");
      empty.className = "terms-empty";
      empty.textContent = "Check that terms.json is valid and available next to library.html.";
      list.replaceChildren(empty);
    });
})();
