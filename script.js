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
          <button class="product__add" data-add="${esc(p.name)}">In den Warenkorb</button>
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

// ===== Warenkorb =====
const FREE_SHIPPING = 60;
const byName = (n) => PRODUCTS.find((p) => p.name === n);
const cartCount = document.querySelector(".cart-count");
const cartEl = document.getElementById("cart");
const cartItems = document.getElementById("cart-items");
const cartFoot = document.getElementById("cart-foot");
const scrim = document.getElementById("scrim");

// Warenkorb: [{ name, qty }] – im Browser gespeichert
let cart = [];
try { cart = JSON.parse(localStorage.getItem("rr-cart-v2") || "[]"); } catch (e) {}
if (!Array.isArray(cart)) cart = [];
cart = cart.filter((i) => byName(i.name) && i.qty > 0);

const saveCart = () => { try { localStorage.setItem("rr-cart-v2", JSON.stringify(cart)); } catch (e) {} };
const cartQty = () => cart.reduce((n, i) => n + i.qty, 0);
const cartSum = () => cart.reduce((n, i) => n + i.qty * byName(i.name).price, 0);

function addToCart(name) {
  const item = cart.find((i) => i.name === name);
  if (item) item.qty += 1; else cart.push({ name, qty: 1 });
  saveCart();
  renderCart();
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth;
  cartCount.classList.add("bump");
  showToast(`${name} wurde hinzugefügt`);
}

function changeQty(name, delta) {
  const item = cart.find((i) => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i !== item);
  saveCart();
  renderCart();
}

function renderCart() {
  const qty = cartQty();
  cartCount.textContent = qty;
  document.getElementById("cart-head-count").textContent = qty ? `(${qty})` : "";
  document.getElementById("checkout-msg").textContent = "";

  if (!cart.length) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
        <p>Dein Warenkorb ist leer.</p>
        <a href="#shop" class="btn btn--dark" data-close>Weiter shoppen</a>
      </div>`;
    cartFoot.hidden = true;
    return;
  }

  cartFoot.hidden = false;
  cartItems.innerHTML = cart.map((i) => {
    const p = byName(i.name);
    return `
      <div class="line">
        <img src="${esc(p.img)}" alt="">
        <div class="line__info">
          <p class="line__name">${esc(p.name)}</p>
          <p class="line__price">${formatPrice(p.price)}</p>
          <div class="qty" data-name="${esc(p.name)}">
            <button data-delta="-1" aria-label="Eins weniger">−</button>
            <span aria-label="Menge">${i.qty}</span>
            <button data-delta="1" aria-label="Eins mehr">+</button>
          </div>
        </div>
        <div class="line__right">
          <strong>${formatPrice(p.price * i.qty)}</strong>
          <button class="line__remove" data-remove="${esc(p.name)}">Entfernen</button>
        </div>
      </div>`;
  }).join("");

  const sum = cartSum();
  document.getElementById("cart-total").textContent = formatPrice(sum);
  const missing = FREE_SHIPPING - sum;
  document.getElementById("cart-ship").innerHTML = missing > 0
    ? `Noch <strong>${formatPrice(missing)}</strong> bis zum Gratis-Versand.<span class="ship__bar"><i style="width:${Math.min(100, (sum / FREE_SHIPPING) * 100)}%"></i></span>`
    : `Du bekommst <strong>Gratis-Versand</strong>.<span class="ship__bar"><i style="width:100%"></i></span>`;
}

cartItems.addEventListener("click", (e) => {
  const q = e.target.closest(".qty button");
  if (q) return changeQty(q.parentElement.dataset.name, Number(q.dataset.delta));
  const r = e.target.closest("[data-remove]");
  if (r) changeQty(r.dataset.remove, -Infinity);
});

document.getElementById("checkout").addEventListener("click", () => {
  document.getElementById("checkout-msg").textContent =
    "Die Online-Kasse ist noch nicht aktiv. Bezahlung mit TWINT kommt bald.";
});

// Produkt-Buttons ("In den Warenkorb") im Shop und in der Suche
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (btn) addToCart(btn.dataset.add);
});

// ===== Panels (Warenkorb & Suche) öffnen/schliessen =====
const searchEl = document.getElementById("search");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const cartBtn = document.getElementById("cart-btn");
let openPanel = null;
let lastFocus = null;

function open(panel, trigger) {
  if (openPanel) close();
  lastFocus = trigger;
  openPanel = panel;
  panel.hidden = false;
  scrim.hidden = false;
  trigger.setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll");
  requestAnimationFrame(() => { panel.classList.add("is-open"); scrim.classList.add("is-open"); });
  if (panel === searchEl) { searchInput.value = ""; renderSearch(""); searchInput.focus(); }
  else panel.querySelector("[data-close]").focus();
}

function close() {
  if (!openPanel) return;
  const panel = openPanel;
  openPanel = null;
  panel.classList.remove("is-open");
  scrim.classList.remove("is-open");
  document.body.classList.remove("no-scroll");
  [searchBtn, cartBtn].forEach((b) => b.setAttribute("aria-expanded", "false"));
  setTimeout(() => { if (openPanel !== panel) panel.hidden = true; if (!openPanel) scrim.hidden = true; }, 250);
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}

cartBtn.addEventListener("click", () => open(cartEl, cartBtn));
searchBtn.addEventListener("click", () => open(searchEl, searchBtn));
scrim.addEventListener("click", close);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
[cartEl, searchEl].forEach((p) => p.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); }));

// ===== Suche =====
const searchResults = document.getElementById("search-results");
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function renderSearch(q) {
  const t = norm(q.trim());
  const list = t
    ? PRODUCTS.filter((p) => norm(`${p.name} ${LABELS[p.cat] || ""}`).includes(t))
    : PRODUCTS;
  if (!list.length) {
    searchResults.innerHTML = `<p class="search__none">Nichts gefunden für „${esc(q.trim())}“.</p>`;
    return;
  }
  searchResults.innerHTML = `
    <p class="search__count">${t ? `${list.length} Treffer` : "Alle Produkte"}</p>
    <div class="results">${list.map((p) => `
      <div class="result">
        <img src="${esc(p.img)}" alt="">
        <div class="result__info">
          <p class="result__name">${esc(p.name)}</p>
          <p class="result__meta">${LABELS[p.cat] || ""} · ${formatPrice(p.price)}</p>
        </div>
        <button class="result__add" data-add="${esc(p.name)}" aria-label="${esc(p.name)} in den Warenkorb">+</button>
      </div>`).join("")}
    </div>`;
}
searchInput.addEventListener("input", () => renderSearch(searchInput.value));

renderCart();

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
