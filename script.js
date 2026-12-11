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
let motionReady = false;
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
  if (typeof observeProducts === "function" && motionReady) observeProducts();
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

// ===== Scroll-Effekte =====
const motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (motionOK) document.documentElement.classList.add("js-motion");

// Elemente gleiten beim Scrollen herein
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 })
  : null;

function reveal(els, step = 0) {
  els.forEach((el, i) => {
    if (!io) return el.classList.add("in");
    el.classList.add("rv");
    el.style.setProperty("--d", `${(i * step) / 1000}s`);
    io.observe(el);
  });
}
document.querySelectorAll(".section__head, .edit__text, .edit__wall, .about__text, .news").forEach((el) => reveal([el]));
reveal([...document.querySelectorAll(".cat")], 110);
reveal([...document.querySelectorAll(".perks li")], 110);
reveal([...document.querySelectorAll(".footer__grid > div")], 80);
const footerWord = document.querySelector(".footer__word");
if (io) io.observe(footerWord); else footerWord.classList.add("in");

function observeProducts() {
  const els = [...grid.querySelectorAll(".product")];
  reveal(els);
  els.forEach((el, i) => el.style.setProperty("--d", `${(i % 4) * 0.08}s`));
}

// 3D-Box: Foto vorne, Logo hinten, schwarze Kanten
const slabHTML = (p) => `
  <div class="slab">
    <div class="slab__f"><img src="${esc(p.img)}" alt="${esc(p.name)}"></div>
    <div class="slab__b"><span class="logo__mark"><i></i></span>RETAIL ROOM</div>
    <span class="slab__l"></span><span class="slab__r"></span><span class="slab__t"></span><span class="slab__d"></span>
  </div>`;

// Highlights: Produkt-Bühne
const SHOW = [
  { name: "Stern-Spiegel Set (3-teilig)", word: "SHINE", bg: "#d9572b", ink: "#ffffff", line: "Drei Spiegel, ein Statement für deine Wand." },
  { name: "Hängepflanzen (2 Stück)", word: "GREEN", bg: "#2f4a34", ink: "#ffffff", line: "Grün ohne Giessen. Sieht immer frisch aus." },
  { name: "Skibrille Silber verspiegelt", word: "WINTER", bg: "#a9c8dc", ink: "#111111", line: "Verspiegelt und beschlagfrei. Bereit für die Piste." },
  { name: "Controller- & Headset-Halter (ohne Zubehör)", word: "SETUP", bg: "#c8102e", ink: "#ffffff", line: "Controller und Headset an die Wand. Ordnung im Setup." },
].filter((s) => byName(s.name));

const showSection = document.getElementById("highlights");
const stage = document.getElementById("show-stage");
const N = SHOW.length;
if (!N) showSection.hidden = true;
showSection.style.height = `${N * 85 + 100}vh`;
document.getElementById("show-words").innerHTML = SHOW.map((s) => `<span class="show__word">${esc(s.word)}</span>`).join("");
document.getElementById("show-cards").innerHTML = SHOW.map((s) => slabHTML(byName(s.name))).join("");
document.getElementById("show-texts").innerHTML = SHOW.map((s) => {
  const p = byName(s.name);
  return `<div class="show__text">
      <h3>${esc(p.name)}</h3>
      <p>${esc(s.line)}</p>
      <strong class="show__price">${formatPrice(p.price)}</strong>
      <button class="btn show__btn" data-add="${esc(p.name)}">In den Warenkorb</button>
    </div>`;
}).join("");
document.getElementById("show-dots").innerHTML = SHOW.map(() => "<i></i>").join("");
const words = [...stage.querySelectorAll(".show__word")];
const cards = [...stage.querySelectorAll(".show__cards .slab")];
const texts = [...stage.querySelectorAll(".show__text")];
const dots = [...stage.querySelectorAll(".show__dots i")];
let active = -1;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function updateShow(time) {
  if (!N) return;
  const r = showSection.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const total = showSection.offsetHeight - stage.offsetHeight;
  const pos = clamp(-r.top / total, 0, 0.9999) * N;
  const now = Math.min(N - 1, Math.floor(pos));
  if (now !== active) {
    active = now;
    stage.style.setProperty("--show-bg", SHOW[now].bg);
    stage.style.setProperty("--show-ink", SHOW[now].ink);
    dots.forEach((d, i) => d.classList.toggle("on", i === now));
    texts.forEach((t, i) => t.classList.toggle("is-active", i === now));
  }
  const float = motionOK ? Math.sin(time / 900) * 6 : 0;
  for (let i = 0; i < N; i++) {
    let d = pos - (i + 0.5);
    let op = clamp(1 - (Math.abs(d) - 0.3) / 0.2, 0, 1);
    if ((i === 0 && d < 0) || (i === N - 1 && d > 0)) op = 1;
    const k = motionOK ? 1 : 0;
    const show = Math.abs(d) <= 0.5 || (i === 0 && d < 0) || (i === N - 1 && d > 0);
    const rd = (i === 0 && d < 0) || (i === N - 1 && d > 0) ? d * 0.6 : d;
    cards[i].style.visibility = show ? "visible" : "hidden";
    cards[i].style.transform =
      `translateY(${float * k}px) rotateX(${(-10 - Math.abs(rd) * 6) * k}deg) rotateY(${(rd * 180 - 22 * (1 - 4 * Math.min(0.25, rd * rd))) * k}deg) scale(${1 - Math.abs(rd) * 0.08 * k})`;
    const edge = (i === 0 && d < 0) || (i === N - 1 && d > 0);
    texts[i].style.opacity = op;
    texts[i].style.transform = `translateY(${edge ? 0 : d * 70 * k}px)`;
    words[i].style.opacity = op * 0.16;
    words[i].style.transform = `translate(-50%, -50%) translateX(${-d * 40 * k}vw)`;
  }
}

// Kollektion: Ring aus 3D-Boxen
const ringSection = document.getElementById("kollektion");
const ringScene = document.getElementById("ring-scene");
const ringSpin = document.getElementById("ring-spin");
const ringInfo = document.getElementById("ring-info");
const RN = PRODUCTS.length;
if (RN < 3) ringSection.hidden = true;
ringSpin.innerHTML = PRODUCTS.map(slabHTML).join("");
const ringSlabs = [...ringSpin.querySelectorAll(".slab")];
let ringR = 0, ringFront = -1, ringAngle = 0;
function layoutRing() {
  const w = ringScene.offsetWidth;
  ringR = (w * 0.68) / Math.tan(Math.PI / RN);
  ringSlabs.forEach((el, i) => { el.style.transform = `rotateY(${(i * 360) / RN}deg) translateZ(${ringR}px)`; });
}
layoutRing();
addEventListener("resize", layoutRing);
ringSlabs.forEach((el, i) => el.addEventListener("click", () => {
  const total = ringSection.offsetHeight - ringScene.parentElement.offsetHeight;
  const target = ringSection.offsetTop + (i / Math.max(1, RN - 1)) * total;
  scrollTo({ top: target, behavior: motionOK ? "smooth" : "auto" });
}));

function updateRing(time) {
  if (RN < 3) return;
  const r = ringSection.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const total = ringSection.offsetHeight - ringScene.parentElement.offsetHeight;
  const p = clamp(-r.top / total, 0, 1);
  const step = 360 / RN;
  // bei jedem Produkt kurz einrasten
  const pos = p * (RN - 1);
  const base = Math.floor(pos);
  const f = clamp((pos - base - 0.3) / 0.4, 0, 1);
  const target = -step * (base + f * f * (3 - 2 * f));
  ringAngle += (target - ringAngle) * (motionOK ? 0.12 : 1);
  const idle = motionOK ? Math.sin(time / 1400) * 2 : 0;
  ringSpin.style.transform = `translateZ(${-ringR}px) rotateX(-8deg) rotateY(${ringAngle + idle}deg)`;
  const front = ((Math.round(-ringAngle / step) % RN) + RN) % RN;
  if (front !== ringFront) {
    ringFront = front;
    const fp = PRODUCTS[front];
    ringInfo.innerHTML = `<h3>${esc(fp.name)}</h3><p>${LABELS[fp.cat] || ""} · ${formatPrice(fp.price)}</p>
      <button class="btn btn--dark" data-add="${esc(fp.name)}">In den Warenkorb</button>`;
  }
}

// Zimmer im Hero: Parallax und schwingende Kleider
const heroText = document.querySelector(".hero__text");
const poster = document.getElementById("px-poster");
const shelf = document.getElementById("px-shelf");
const hero = document.querySelector(".hero");
const swings = [...document.querySelectorAll(".sway")].map((g, i) => ({ g, x: g.dataset.x, y: g.dataset.y, a: 0, v: 0, k: 0.06 + i * 0.012 }));

// Laufband folgt dem Scrollen
const track = document.querySelector(".ticker__track");
let tickerX = 0, dir = 1;

const header = document.querySelector(".header");
const bar = document.getElementById("progress");
let lastY = scrollY, vel = 0;

function frame(time) {
  const y = scrollY;
  const dy = y - lastY;
  lastY = y;
  vel += (dy - vel) * 0.2;
  if (dy) dir = dy > 0 ? 1 : -1;

  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header.classList.toggle("is-scrolled", y > 8);

  if (motionOK) {
    if (y < hero.offsetHeight + 200) {
      heroText.style.transform = `translateY(${y * 0.22}px)`;
      heroText.style.opacity = clamp(1 - y / 650, 0, 1);
      poster.setAttribute("transform", `translate(0 ${y * 0.07})`);
      shelf.setAttribute("transform", `translate(0 ${y * 0.035})`);
    }
    swings.forEach((s) => {
      const target = clamp(-vel * 0.5, -12, 12);
      s.v += (target - s.a) * s.k;
      s.v *= 0.86;
      s.a += s.v;
      s.g.setAttribute("transform", `rotate(${s.a.toFixed(2)} ${s.x} ${s.y})`);
    });
    const half = track.scrollWidth / 2;
    tickerX -= (0.5 + Math.min(Math.abs(vel), 60) * 0.18) * dir;
    if (tickerX <= -half) tickerX += half;
    if (tickerX > 0) tickerX -= half;
    track.style.transform = `translateX(${tickerX}px)`;
  }
  updateShow(time);
  updateRing(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
motionReady = true;

// ===== Start =====
document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
}
