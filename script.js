// ===== Einstellungen =====
const CURRENCY = "CHF";

// Einfache Linien-Icons als Produktbilder (Platzhalter, bis echte Fotos da sind)
const ICONS = {
  hoodie: '<path d="M22 12c2-4 6-6 10-6s8 2 10 6l12 8-4 12-6-2v26H20V30l-6 2-4-12 12-8Z"/><path d="M26 12c0 6 3 10 6 10s6-4 6-10"/><path d="M26 44h12"/>',
  tee: '<path d="M22 10 12 16l-6 12 8 4 4-6v28h28V26l4 6 8-4-6-12-10-6c-1 4-5 7-10 7s-9-3-10-7Z"/>',
  pants: '<path d="M20 8h24l2 48h-9l-5-30-5 30h-9l2-48Z"/><path d="M20 14h24"/>',
  jacket: '<path d="M24 8h16l14 10-2 38H12l-2-38L24 8Z"/><path d="M32 12v44M24 8l8 8 8-8"/><path d="M18 34h6M40 34h6"/>',
  lamp: '<path d="M24 8h16l8 22H16l8-22Z"/><path d="M32 30v20M22 54h20"/>',
  poster: '<rect x="14" y="8" width="36" height="48" rx="1"/><path d="M20 44l9-12 7 8 4-5 6 9"/><circle cx="38" cy="20" r="4"/>',
  neon: '<rect x="8" y="16" width="48" height="30" rx="4"/><path d="M18 36V26l8 10V26M32 26v10M40 26h6M40 31h5M40 36h6"/><path d="M24 46v8M40 46v8"/>',
  rug: '<rect x="10" y="14" width="44" height="36" rx="2"/><rect x="18" y="22" width="28" height="20" rx="1"/><path d="M10 18H6M10 26H6M10 34H6M10 42H6M54 18h4M54 26h4M54 34h4M54 42h4"/>',
  cap: '<path d="M10 42c0-13 8-22 19-22s19 9 19 22H10Z"/><path d="M48 42c5 0 10 1 10 3.5S52 49 47 47.5"/><path d="M29 20v22M19 25c2 5 3 11 3 17M39 25c-2 5-3 11-3 17"/><circle cx="29" cy="19" r="1.5"/>',
  bag: '<path d="M14 22h36l-3 34H17l-3-34Z"/><path d="M24 22v-4a8 8 0 0 1 16 0v4"/>',
  chain: '<ellipse cx="22" cy="20" rx="7" ry="5"/><ellipse cx="32" cy="30" rx="7" ry="5"/><ellipse cx="42" cy="40" rx="7" ry="5"/><path d="M42 45v8"/><circle cx="42" cy="56" r="3"/>',
  watch: '<circle cx="32" cy="32" r="12"/><path d="M26 20l2-12h8l2 12M26 44l2 12h8l2-12"/><path d="M32 26v6l4 3"/>',
};

const PRODUCTS = [
  { name: "Essential Hoodie",      cat: "kleidung",    label: "Kleidung",      price: 69,  icon: "hoodie", bg: "stone", badge: "Bestseller" },
  { name: "Heavy Tee Schwarz",     cat: "kleidung",    label: "Kleidung",      price: 35,  icon: "tee",    bg: "slate" },
  { name: "Relaxed Cargo Pants",   cat: "kleidung",    label: "Kleidung",      price: 79,  icon: "pants",  bg: "sand",  badge: "Neu" },
  { name: "Coach Jacket",          cat: "kleidung",    label: "Kleidung",      price: 119, icon: "jacket", bg: "sage" },
  { name: "Minimal Tischlampe",    cat: "zimmer",      label: "Zimmer & Deko", price: 59,  icon: "lamp",   bg: "sand",  badge: "Neu" },
  { name: "Poster Set „Mono“",     cat: "zimmer",      label: "Zimmer & Deko", price: 39,  icon: "poster", bg: "stone" },
  { name: "LED Neon Schild",       cat: "zimmer",      label: "Zimmer & Deko", price: 89,  icon: "neon",   bg: "slate", badge: "Bestseller" },
  { name: "Teppich Grid",          cat: "zimmer",      label: "Zimmer & Deko", price: 129, icon: "rug",    bg: "clay" },
  { name: "Classic Cap",           cat: "accessoires", label: "Accessoires",   price: 29,  icon: "cap",    bg: "clay" },
  { name: "Canvas Tote Bag",       cat: "accessoires", label: "Accessoires",   price: 25,  icon: "bag",    bg: "sage" },
  { name: "Silberkette Steel",     cat: "accessoires", label: "Accessoires",   price: 45,  icon: "chain",  bg: "stone", badge: "Neu" },
  { name: "Uhr Black Edition",     cat: "accessoires", label: "Accessoires",   price: 149, icon: "watch",  bg: "slate" },
];

const formatPrice = (n) => `${CURRENCY} ${n.toFixed(2)}`;

// ===== Produkte anzeigen =====
const grid = document.getElementById("products");

function renderProducts(filter = "alle") {
  const list = filter === "alle" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === filter);
  grid.innerHTML = list
    .map((p, i) => {
      const badge = p.badge
        ? `<span class="product__badge ${p.badge === "Neu" ? "product__badge--dark" : ""}">${p.badge}</span>`
        : "";
      return `
        <article class="product" style="animation-delay:${i * 40}ms">
          <div class="product__img" style="background:var(--${p.bg})">
            ${badge}
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[p.icon]}</svg>
            <button class="product__add" data-name="${p.name}">In den Warenkorb</button>
          </div>
          <div class="product__info">
            <div>
              <h3 class="product__name">${p.name}</h3>
              <p class="product__cat">${p.label}</p>
            </div>
            <span class="product__price">${formatPrice(p.price)}</span>
          </div>
        </article>`;
    })
    .join("");
}

// ===== Filter =====
const filterButtons = document.querySelectorAll(".filter");

function setFilter(filter) {
  filterButtons.forEach((btn) => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active);
  });
  renderProducts(filter);
}

filterButtons.forEach((btn) => btn.addEventListener("click", () => setFilter(btn.dataset.filter)));

// Links in Navigation, Kategorien und Banner setzen den passenden Filter
document.querySelectorAll("[data-nav-filter]").forEach((link) => {
  link.addEventListener("click", () => {
    setFilter(link.dataset.navFilter);
    closeMenu();
  });
});

// ===== Warenkorb (Zähler) =====
const cartCount = document.querySelector(".cart-count");
let cart = 0;
try { cart = Number(localStorage.getItem("rr-cart") || 0); } catch (e) {}
cartCount.textContent = cart;

grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".product__add");
  if (!btn) return;
  cart += 1;
  try { localStorage.setItem("rr-cart", cart); } catch (e) {}
  cartCount.textContent = cart;
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth; // Animation neu starten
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

nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

// ===== Newsletter =====
document.getElementById("newsletter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("email");
  document.getElementById("newsletter-msg").textContent = "Danke! Du bist jetzt angemeldet.";
  input.value = "";
});

// ===== Start =====
document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
