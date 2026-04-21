import { catalog } from "./catalog.js";

const state = {
  searchTerm: "",
  activeCategory: "all",
  favorites: new Set(),
};

const elements = {
  navToggle: document.getElementById("navToggle"),
  mainNav: document.getElementById("mainNav"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  chipContainer: document.getElementById("chipContainer"),
  cardsGrid: document.getElementById("cardsGrid"),
  emptyState: document.getElementById("emptyState"),
  favoriteCount: document.getElementById("favoriteCount"),
  statProducts: document.getElementById("statProducts"),
  statCategories: document.getElementById("statCategories"),
  statFeatured: document.getElementById("statFeatured"),
  detailModal: document.getElementById("detailModal"),
  modalContent: document.getElementById("modalContent"),
  closeModal: document.getElementById("closeModal"),
  contactForm: document.getElementById("contactForm"),
  formSuccess: document.getElementById("formSuccess"),
};

const fieldErrorMap = {
  name: "errorName",
  phone: "errorPhone",
  email: "errorEmail",
  experienceType: "errorExperienceType",
  message: "errorMessage",
};

function init() {
  if (!hasRequiredElements()) return;

  populateStats();
  renderFilters();
  renderCards(getFilteredCatalog());
  updateFavoriteCount();
  setupEvents();
  setupRevealObserver();
  revealVisibleHero();
}

function hasRequiredElements() {
  const required = Object.entries(elements).filter(([, value]) => !value).map(([key]) => key);

  if (required.length) {
    console.error("Faltan nodos obligatorios en el DOM:", required);
    return false;
  }

  return true;
}

function populateStats() {
  const categories = new Set(catalog.map((item) => item.category));

  elements.statProducts.textContent = String(catalog.length);
  elements.statCategories.textContent = String(categories.size);
  elements.statFeatured.textContent = String(state.favorites.size);
}

function renderFilters() {
  const categories = ["all", ...new Set(catalog.map((item) => item.category))];

  elements.categoryFilter.innerHTML = categories
    .map((category) => {
      const label = category === "all" ? "Todas las categorías" : capitalize(category);
      return `<option value="${escapeHTML(category)}">${escapeHTML(label)}</option>`;
    })
    .join("");

  elements.chipContainer.innerHTML = categories
    .map((category) => {
      const label = category === "all" ? "Todo" : capitalize(category);
      const activeClass = category === state.activeCategory ? "active" : "";
      const pressed = String(category === state.activeCategory);

      return `
        <button
          type="button"
          class="chip ${activeClass}"
          data-category="${escapeHTML(category)}"
          aria-pressed="${pressed}"
        >
          ${escapeHTML(label)}
        </button>
      `;
    })
    .join("");

  elements.categoryFilter.value = state.activeCategory;
}

function getFilteredCatalog() {
  return catalog.filter((item) => {
    const matchesCategory = state.activeCategory === "all" || item.category === state.activeCategory;
    const searchable = normalizeText(
      `${item.title} ${item.category} ${item.description} ${item.flavor} ${item.tags.join(" ")}`,
    );

    return matchesCategory && searchable.includes(normalizeText(state.searchTerm));
  });
}

function renderCards(items) {
  if (!items.length) {
    elements.cardsGrid.innerHTML = "";
    elements.emptyState.classList.remove("hidden");
    return;
  }

  elements.emptyState.classList.add("hidden");

  elements.cardsGrid.innerHTML = items
    .map((item) => {
      const isFavorite = state.favorites.has(item.id);

      return `
        <article class="card reveal is-visible">
          <img class="card__image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" />

          <div class="card__body">
            <div class="card__meta">
              <span class="card__tag">${escapeHTML(item.label)}</span>
              <span class="price-badge">${escapeHTML(item.price)}</span>
            </div>

            <h3>${escapeHTML(item.title)}</h3>
            <p>${escapeHTML(item.description)}</p>

            <div class="card__notes">
              <span>${escapeHTML(item.categoryLabel)}</span>
              <span>${escapeHTML(item.prep)}</span>
            </div>

            <div class="card__actions">
              <button type="button" class="card__button card__button--primary" data-action="detail" data-id="${item.id}">
                Ver detalle
              </button>

              <button
                type="button"
                class="card__button card__button--ghost ${isFavorite ? "is-active" : ""}"
                data-action="favorite"
                data-id="${item.id}"
                aria-pressed="${String(isFavorite)}"
              >
                ${isFavorite ? "Guardado" : "Guardar"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function setupEvents() {
  elements.searchInput.addEventListener("input", (event) => {
    state.searchTerm = event.target.value.trim();
    renderCards(getFilteredCatalog());
  });

  elements.categoryFilter.addEventListener("change", (event) => {
    state.activeCategory = event.target.value;
    syncChips();
    renderCards(getFilteredCatalog());
  });

  elements.chipContainer.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-category]");
    if (!chip) return;

    state.activeCategory = chip.dataset.category;
    elements.categoryFilter.value = state.activeCategory;
    syncChips();
    renderCards(getFilteredCatalog());
  });

  elements.cardsGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    const item = catalog.find((entry) => entry.id === id);

    if (!item) return;

    if (action === "detail") {
      openDetails(item);
      return;
    }

    if (action === "favorite") {
      toggleFavorite(id);
      renderCards(getFilteredCatalog());
      updateFavoriteCount();
    }
  });

  elements.closeModal.addEventListener("click", closeDetails);

  elements.detailModal.addEventListener("click", (event) => {
    if (event.target === elements.detailModal) {
      closeDetails();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && elements.detailModal.open) {
      closeDetails();
    }
  });

  elements.navToggle.addEventListener("click", toggleMobileNav);
  elements.mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  elements.contactForm.addEventListener("submit", handleSubmit);
}

function syncChips() {
  elements.chipContainer.querySelectorAll("[data-category]").forEach((chip) => {
    const isActive = chip.dataset.category === state.activeCategory;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
}

function updateFavoriteCount() {
  const amount = state.favorites.size;
  const label = amount === 1 ? "plato" : "platos";

  elements.favoriteCount.textContent = `${amount} ${label}`;
  elements.statFeatured.textContent = String(amount);
}

function openDetails(item) {
  const tagsMarkup = item.tags.map((tag) => `<span class="chip">#${escapeHTML(tag)}</span>`).join("");
  const ingredientsMarkup = item.ingredients.map((ingredient) => `<li>${escapeHTML(ingredient)}</li>`).join("");

  elements.modalContent.innerHTML = `
    <div class="modal__media">
      <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}" />
    </div>

    <div class="modal__body">
      <div class="modal__meta">
        <span class="card__tag">${escapeHTML(item.categoryLabel)}</span>
        <span class="modal__price">${escapeHTML(item.price)}</span>
      </div>

      <h2 id="modalTitle">${escapeHTML(item.title)}</h2>
      <p>${escapeHTML(item.description)}</p>
      <p><strong>Perfil:</strong> ${escapeHTML(item.flavor)}</p>
      <p><strong>Preparación:</strong> ${escapeHTML(item.prep)}</p>

      <div class="modal__tags">${tagsMarkup}</div>

      <ul>${ingredientsMarkup}</ul>

      <div class="hero__actions">
        <a class="btn btn--primary" href="#reservas">Quiero este plato</a>
      </div>
    </div>
  `;

  if (typeof elements.detailModal.showModal === "function") {
    elements.detailModal.showModal();
  }
}

function closeDetails() {
  if (typeof elements.detailModal.close === "function" && elements.detailModal.open) {
    elements.detailModal.close();
  }
}

function toggleMobileNav() {
  const isOpen = elements.mainNav.classList.toggle("open");
  elements.navToggle.setAttribute("aria-expanded", String(isOpen));
  elements.navToggle.setAttribute("aria-label", isOpen ? "Cerrar navegación" : "Abrir navegación");
}

function closeMobileNav() {
  elements.mainNav.classList.remove("open");
  elements.navToggle.setAttribute("aria-expanded", "false");
  elements.navToggle.setAttribute("aria-label", "Abrir navegación");
}

function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(elements.contactForm);
  const payload = Object.fromEntries(formData.entries());
  const errors = validateForm(payload);

  clearErrors();

  if (Object.keys(errors).length > 0) {
    renderErrors(errors);
    elements.formSuccess.classList.add("hidden");

    const firstField = Object.keys(errors)[0];
    const input = elements.contactForm.elements[firstField];
    if (input && typeof input.focus === "function") input.focus();
    return;
  }

  console.log("Solicitud lista para integrar con backend:", payload);
  elements.contactForm.reset();
  elements.formSuccess.classList.remove("hidden");
}

function validateForm(data) {
  const errors = {};

  if (!data.name || data.name.trim().length < 3) {
    errors.name = "Escribe un nombre con al menos 3 caracteres.";
  }

  if (!/^\d{10}$/.test((data.phone || "").trim())) {
    errors.phone = "El teléfono debe tener exactamente 10 dígitos.";
  }

  if (!/^\S+@\S+\.\S+$/.test((data.email || "").trim())) {
    errors.email = "Ingresa un correo válido.";
  }

  if (!data.experienceType) {
    errors.experienceType = "Selecciona el tipo de solicitud.";
  }

  if (!data.message || data.message.trim().length < 12) {
    errors.message = "El mensaje debe tener al menos 12 caracteres.";
  }

  return errors;
}

function clearErrors() {
  Object.entries(fieldErrorMap).forEach(([field, errorId]) => {
    const input = elements.contactForm.elements[field];
    const errorNode = document.getElementById(errorId);

    if (input) input.setAttribute("aria-invalid", "false");
    if (errorNode) errorNode.textContent = "";
  });
}

function renderErrors(errors) {
  Object.entries(errors).forEach(([field, message]) => {
    const input = elements.contactForm.elements[field];
    const errorNode = document.getElementById(fieldErrorMap[field]);

    if (input) input.setAttribute("aria-invalid", "true");
    if (errorNode) errorNode.textContent = message;
  });
}

function setupRevealObserver() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("[data-reveal]").forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 },
  );

  document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));
}

function revealVisibleHero() {
  document.querySelectorAll(".hero, .topbar").forEach((node) => node.classList.add("is-visible"));
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function capitalize(value) {
  const safe = String(value || "").trim();
  return safe ? safe.charAt(0).toUpperCase() + safe.slice(1) : "";
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

init();
