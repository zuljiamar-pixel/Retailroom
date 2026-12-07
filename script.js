{
// ===== Einstellungen =====
const CURRENCY = "CHF";

// ===== Produkte =====
// Hier kommen die echten Produkte rein. Bilder liegen im Ordner "images/".
// Beispiel:
// { name: "Essential Hoodie", cat: "kleidung", price: 69, img: "images/hoodie.jpg", badge: "Neu" },
// cat: "kleidung" | "zimmer" | "accessoires"
const PRODUCTS = [
  { name: "Stern-Spiegel Set (3-teilig)",   cat: "zimmer", price: 10, img: "images/stern-spiegel.jpg",  badge: "Neu" },
  { name: "Hexagon Wandregal Set",          cat: "zimmer", price: 20, img: "images/hexagon-regal.jpg" },
  { name: "Hängepflanzen (2 Stück)",        cat: "zimmer", price: 10, img: "images/haengepflanzen.jpg" },
  { name: "Mini-Topfpflanzen (4er-Set)",    cat: "zimmer", price: 10, img: "images/topfpflanzen.jpg" },
  { name: "Maus-Ständer Weiss (ohne Maus)", cat: "zimmer", price: 7,  img: "images/maus-staender.jpg" },
  { name: "Controller- & Headset-Halter (ohne Zubehör)", cat: "zimmer", price: 7, img: "images/controller-halter.jpg" },
  { name: "Boxhandschuh-Figur „Never Give Up“", cat: "zimmer", price: 5, img: "images/boxhandschuh.jpg" },
  { name: "Skibrille Silber verspiegelt",   cat: "accessoires", price: 15, img: "images/skibrille.jpg", badge: "Neu" },
  { name: "Winter-Set Mütze, Schal & Handschuhe", cat: "accessoires", price: 15, img: "images/winter-set.jpg" },
];

const LABELS = { kleidung: "Kleidung", zimmer: "Zimmer & Deko", accessoires: "Accessoires" };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const formatPrice = (n) => `${CURRENCY} ${Number(n).toFixed(2)}`;

const grid = document.getElementById("products");
const filtersEl = document.querySelector(".filters");

const EMPTY_ICON = '<svg viewBox="0 0 76 76" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M38 20v-4a5 5 0 1 1 5 5c-3 0-5 2-5 4v3"/><path d="M38 28 8 46c-3 2-2 6 2 6h56c4 0 5-4 2-6L38 28Z"/><path d="M20 60h36" stroke="#6f7356"/></svg>';

function renderProducts(filter = "alle") {
  const list = filter === "alle" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === filter);

  if (!list.length) {
    const none = !PRODUCTS.length;
    grid.innerHTML = `
      <div class="empty">
        ${EMPTY_ICON}
        <div>
          <h3>${none ? "Die ersten Teile kommen bald" : "Hier kommt bald mehr"}</h3>
          <p>${none ? "Wir füllen den Shop gerade auf. Trag dich ein, dann sagen wir dir Bescheid." : "In dieser Kategorie ist gerade nichts online. Schau dir die anderen an."}</p>
        </div>
        <a href="#newsletter" class="btn btn--dark">Benachrichtige mich</a>
      </div>`;
    return;
  }

  grid.innerHTML = list
    .map((p, i) => `
      <article class="product" style="animation-delay:${i * 40}ms">
        <div class="product__img">
          ${p.badge ? `<span class="product__badge">${esc(p.badge)}</span>` : ""}
          <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">
          <button class="product__add" data-name="${esc(p.name)}">In den Warenkorb</button>
        </div>
        <div class="product__info">
          <div>
            <h3 class="product__name">${esc(p.name)}</h3>
            <p class="product__cat">${LABELS[p.cat] || ""}</p>
          </div>
          <span class="product__price">${formatPrice(p.price)}</span>
        </div>
      </article>`)
    .join("");
}

// ===== Filter =====
const filterButtons = document.querySelectorAll(".filter");
filtersEl.hidden = !PRODUCTS.length;

function setFilter(filter) {
  filterButtons.forEach((btn) => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active);
  });
  renderProducts(filter);
}

filterButtons.forEach((btn) => btn.addEventListener("click", () => setFilter(btn.dataset.filter)));

// ===== Mobile-Menü =====
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

function closeMenu() {
  nav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", open);
});

// Links in Navigation, Kategorien und Banner setzen den passenden Filter
document.querySelectorAll("[data-nav-filter]").forEach((link) => {
  link.addEventListener("click", () => {
    setFilter(link.dataset.navFilter);
    closeMenu();
  });
});
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

// ===== Warenkorb (Zähler) =====
const cartCount = document.querySelector(".cart-count");
let cart = 0;
try { cart = Number(localStorage.getItem("rr-cart") || 0); } catch (e) {}
if (!PRODUCTS.length) cart = 0;
cartCount.textContent = cart;

grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".product__add");
  if (!btn) return;
  cart += 1;
  try { localStorage.setItem("rr-cart", cart); } catch (e) {}
  cartCount.textContent = cart;
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth;
  cartCount.classList.add("bump");
  showToast(`${btn.dataset.name} wurde hinzugefügt`);
});

// ===== Toast =====
const toast = document.getElementById("toast");
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

// ===== Newsletter =====
document.getElementById("newsletter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("newsletter-msg").textContent = "Danke! Wir melden uns, sobald neue Teile online sind.";
  document.getElementById("email").value = "";
});

// ===== Start =====
document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
}
