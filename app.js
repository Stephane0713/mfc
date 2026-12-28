const searchInput = document.querySelector("#search");
const classFilter = document.querySelector("#class-filter");
const typeFilter = document.querySelector("#type-filter");
const tierFilter = document.querySelector("#tier-filter");
const tagSearchInput = document.querySelector("#tag-search");
const tagOptions = document.querySelector("#tag-options");
const selectedTagCount = document.querySelector("#selected-tag-count");
const clearButton = document.querySelector("#clear-filters");
const traitList = document.querySelector("#trait-list");
const resultsCount = document.querySelector("#results-count");
const statusMessage = document.querySelector("#status");

let traits = [];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
}[character]));

function populateFilter(select, values, formatValue = (value) => value) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = formatValue(value);
    select.append(option);
  }
}

function renderTraits() {
  const query = searchInput.value.trim();
  let searchPattern = null;
  let searchError = false;
  if (query) {
    try {
      searchPattern = new RegExp(query, "iu");
    } catch {
      searchError = true;
    }
  }
  const selectedClass = classFilter.value;
  const selectedType = typeFilter.value;
  const selectedTier = tierFilter.value;
  const selectedTags = [...tagOptions.querySelectorAll('input[type="checkbox"]:checked')]
    .map((checkbox) => checkbox.value);
  const filtered = searchError ? [] : traits.filter((trait) => {
    const traitTags = Array.isArray(trait.tags) ? trait.tags : [];
    const matchesText = !searchPattern || [trait.name, trait.class, trait.description, ...traitTags]
      .some((value) => searchPattern.test(value));
    return matchesText
      && (!selectedClass || trait.class === selectedClass)
      && (!selectedType || trait.type === selectedType)
      && (!selectedTier || String(trait.tier) === selectedTier)
      && selectedTags.every((tag) => traitTags.includes(tag));
  });

  selectedTagCount.textContent = selectedTags.length
    ? `${selectedTags.length} sélectionné${selectedTags.length === 1 ? "" : "s"}`
    : "Aucun filtre";
  resultsCount.innerHTML = `<strong>${filtered.length}</strong> trait${filtered.length === 1 ? "" : "s"} trouvé${filtered.length === 1 ? "" : "s"}`;
  traitList.innerHTML = filtered.map((trait) => `
    <article class="trait-card">
      <div class="card-meta">
        <span class="class-name">${escapeHtml(trait.class)}</span>
        <span class="type-badge ${escapeHtml(trait.type.toLowerCase())}">${escapeHtml(trait.type)}</span>
      </div>
      <h2>${escapeHtml(trait.name)}</h2>
      <div class="tag-badges" aria-label="Mots-clés">
        ${(Array.isArray(trait.tags) ? trait.tags : []).map((tag) => `<span class="tag-badge">${escapeHtml(tag)}</span>`).join("")}
      </div>
      <p>${escapeHtml(trait.description)}</p>
      <div class="card-footer">
        <span>PALIER ${escapeHtml(trait.tier)}</span>
        <span class="cost">${escapeHtml(trait.cost)} <span aria-hidden="true">✦</span></span>
      </div>
    </article>
  `).join("");

  statusMessage.classList.toggle("error", searchError);
  statusMessage.textContent = searchError
    ? "Expression régulière invalide."
    : filtered.length ? "" : "Aucun trait ne correspond à ces filtres.";
}

function filterTagOptions() {
  const query = tagSearchInput.value.trim().toLocaleLowerCase();
  for (const option of tagOptions.querySelectorAll(".tag-option")) {
    const isSelected = option.querySelector('input[type="checkbox"]').checked;
    option.hidden = Boolean(query)
      && !isSelected
      && !option.dataset.tag.toLocaleLowerCase().includes(query);
  }
}

function populateTagOptions(tags) {
  tagOptions.innerHTML = tags.map((tag) => `
    <label class="tag-option" data-tag="${escapeHtml(tag)}">
      <input type="checkbox" value="${escapeHtml(tag)}">
      <span>${escapeHtml(tag)}</span>
    </label>
  `).join("");
}

function loadTraits() {
  try {
    const data = window.TRAITS;
    if (!Array.isArray(data)) throw new Error("Les données ne sont pas une liste.");

    traits = data;
    populateFilter(classFilter, [...new Set(traits.map((trait) => trait.class))].sort((a, b) => a.localeCompare(b)));
    populateFilter(typeFilter, [...new Set(traits.map((trait) => trait.type))].sort((a, b) => a.localeCompare(b)));
    populateFilter(
      tierFilter,
      [...new Set(traits.map((trait) => trait.tier))].sort((a, b) => a - b),
      (tier) => `Palier ${tier}`,
    );
    populateTagOptions(
      [...new Set(traits.flatMap((trait) => Array.isArray(trait.tags) ? trait.tags : []))]
        .sort((a, b) => a.localeCompare(b)),
    );
    renderTraits();
  } catch (error) {
    resultsCount.textContent = "Archives indisponibles";
    statusMessage.classList.add("error");
    statusMessage.textContent = "Impossible de charger les données des traits. Vérifiez que traits-data.js est présent à côté de index.html.";
    console.error("Chargement des données impossible :", error);
  }
}

searchInput.addEventListener("input", renderTraits);
classFilter.addEventListener("change", renderTraits);
typeFilter.addEventListener("change", renderTraits);
tierFilter.addEventListener("change", renderTraits);
tagOptions.addEventListener("change", renderTraits);
tagSearchInput.addEventListener("input", filterTagOptions);
clearButton.addEventListener("click", () => {
  searchInput.value = "";
  classFilter.value = "";
  typeFilter.value = "";
  tierFilter.value = "";
  tagSearchInput.value = "";
  tagOptions.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.checked = false;
  });
  filterTagOptions();
  renderTraits();
  searchInput.focus();
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    renderTraits();
  }
});

loadTraits();
