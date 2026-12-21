const propertyGrid = document.getElementById("propertyGrid");
const noResults = document.getElementById("noResults");
const searchInput = document.getElementById("searchInput");
const cityFilter = document.getElementById("cityFilter");
const typeFilter = document.getElementById("typeFilter");
const budgetFilter = document.getElementById("budgetFilter");
const resetFilters = document.getElementById("resetFilters");

const modal = document.getElementById("detailModal");
const closeModal = document.getElementById("closeModal");
const modalImage = document.getElementById("modalImage");
const modalBadge = document.getElementById("modalBadge");
const modalTitle = document.getElementById("modalTitle");
const modalLocation = document.getElementById("modalLocation");
const modalPrice = document.getElementById("modalPrice");
const modalDesc = document.getElementById("modalDesc");
const modalSpecs = document.getElementById("modalSpecs");
const modalEnquireBtn = document.getElementById("modalEnquireBtn");
const modalWaBtn = document.getElementById("modalWaBtn");

const enquiryForm = document.getElementById("enquiryForm");
const selectedPropertyInput = document.getElementById("selectedProperty");
const formSuccess = document.getElementById("formSuccess");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

function renderProperties(list) {
  propertyGrid.innerHTML = "";
  if (list.length === 0) {
    noResults.classList.remove("hidden");
    return;
  }
  noResults.classList.add("hidden");

  list.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card property-card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.title}" loading="lazy" />
      <div class="card-body">
        <span class="badge">${p.type} • ${p.city}</span>
        <h3>${p.title}</h3>
        <p class="muted">${p.locality}, ${p.city}</p>
        <p class="price">${p.priceLabel}</p>
        <p class="muted">${p.beds} • ${p.baths} • ${p.area}</p>
        <div class="card-actions">
          <button class="btn-primary view-btn" data-id="${p.id}">View Details</button>
          <a class="btn-wa" target="_blank" rel="noopener noreferrer"
             href="https://wa.me/919876543210?text=${encodeURIComponent(`Hi, I am interested in ${p.title} (${p.priceLabel}) in ${p.locality}, ${p.city}.`)}">
            WhatsApp
          </a>
        </div>
      </div>
    `;
    propertyGrid.appendChild(card);
  });

  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => openDetail(btn.dataset.id));
  });
}

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const city = cityFilter.value;
  const type = typeFilter.value;
  const maxBudget = budgetFilter.value === "All" ? Infinity : Number(budgetFilter.value);

  const filtered = PROPERTIES.filter((p) => {
    const matchText =
      p.title.toLowerCase().includes(q) ||
      p.locality.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q);
    const matchCity = city === "All" || p.city === city;
    const matchType = type === "All" || p.type === type;
    const matchBudget = p.priceLakhs <= maxBudget;
    return matchText && matchCity && matchType && matchBudget;
  });

  renderProperties(filtered);
}

function openDetail(id) {
  const p = PROPERTIES.find((item) => item.id === id);
  if (!p) return;

  modalImage.src = p.image;
  modalImage.alt = p.title;
  modalBadge.textContent = `${p.id} • ${p.type}`;
  modalTitle.textContent = p.title;
  modalLocation.textContent = `${p.locality}, ${p.city}`;
  modalPrice.textContent = p.priceLabel;
  modalDesc.textContent = p.description;
  modalSpecs.innerHTML = `
    <span>${p.beds}</span>
    <span>${p.baths}</span>
    <span>${p.area}</span>
  `;
  modalWaBtn.href = `https://wa.me/919876543210?text=${encodeURIComponent(`Hello, I would like details for ${p.title} (${p.id}) listed at ${p.priceLabel}.`)}`;
  modalEnquireBtn.onclick = () => {
    selectedPropertyInput.value = `${p.title} (${p.id})`;
    modal.classList.add("hidden");
    document.getElementById("enquiry").scrollIntoView({ behavior: "smooth" });
  };

  modal.classList.remove("hidden");
}

closeModal.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

[searchInput, cityFilter, typeFilter, budgetFilter].forEach((el) => {
  el.addEventListener("input", applyFilters);
  el.addEventListener("change", applyFilters);
});

resetFilters.addEventListener("click", () => {
  searchInput.value = "";
  cityFilter.value = "All";
  typeFilter.value = "All";
  budgetFilter.value = "All";
  applyFilters();
});

enquiryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  formSuccess.classList.add("hidden");

  const name = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();

  let valid = true;
  document.getElementById("nameError").textContent = "";
  document.getElementById("phoneError").textContent = "";
  document.getElementById("emailError").textContent = "";

  if (name.length < 2) {
    document.getElementById("nameError").textContent = "Please enter your full name.";
    valid = false;
  }
  if (!/^\d{10}$/.test(phone)) {
    document.getElementById("phoneError").textContent = "Enter a valid 10-digit phone number.";
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("emailError").textContent = "Enter a valid email address.";
    valid = false;
  }

  if (!valid) return;

  const enquiries = JSON.parse(localStorage.getItem("urbannest_enquiries") || "[]");
  enquiries.push({
    name,
    phone,
    email,
    property: selectedPropertyInput.value.trim() || "General",
    message: document.getElementById("message").value.trim(),
    createdAt: new Date().toISOString()
  });
  localStorage.setItem("urbannest_enquiries", JSON.stringify(enquiries));

  formSuccess.textContent = `Thank you, ${name}! Your demo enquiry has been saved locally.`;
  formSuccess.classList.remove("hidden");
  enquiryForm.reset();
});

renderProperties(PROPERTIES);
