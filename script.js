/* =====================================================
   1. RESTAURANT CONFIGURATION — edit ONLY this block
   for each new restaurant client.
   ===================================================== */
const CONFIG = {
  name: "Maison Aurelia",
  whatsappNumber: "919876543210",   // international format, digits only (91 + 10-digit number)
  currency: "₹",
  deliveryCharge: 40,
  minOrderAmount: 200,              // minimum subtotal for home delivery
  deliveryAvailable: true,          // set false to disable home delivery
  address: "12-4, Main Road, Ongole, Andhra Pradesh 523001",
  mapQuery: "Ongole, Andhra Pradesh", // Google Maps search text (restaurant name + city works best)
  storyImage: "story.jpg",          // Our Story photo: put this file in the same folder as index.html
  phone: "+91 98765 43210",
  email: "hello@maisonaurelia.example",
  hours: "Mon–Sun · 12:00 – 23:00",
  cashNote: {
    delivery: "Pay with Cash when your order is delivered.",
    takeaway: "Pay with cash at the restaurant when you collect your order.",
    dinein: "Pay with cash at the restaurant after your meal."
  }
};

/* =====================================================
   2. MENU DATA — one consistent structure
   ===================================================== */
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=75`;
const STORY_FALLBACK = U("photo-1555396273-367ea4eb4db5"); // used only if story.jpg is missing
const MENU = [
  { id:"s1", cat:"Starters", name:"Saffron Arancini", desc:"Crisp risotto spheres, molten mozzarella, saffron aioli.", price:240, veg:true, img:U("photo-1565299624946-b28f40a0ae38") },
  { id:"s2", cat:"Starters", name:"Charred Burrata Salad", desc:"Heirloom tomato, basil oil, aged balsamic.", price:280, veg:true, img:U("photo-1546069901-ba9599a7e63c") },
  { id:"v1", cat:"Vegetarian", name:"Tandoori Paneer Tikka", desc:"Smoked cottage cheese, mint chutney, pickled onion.", price:260, veg:true, img:U("photo-1567188040759-fb8a883dc6d8") },
  { id:"v2", cat:"Vegetarian", name:"Garden Truffle Bowl", desc:"Roasted seasonal vegetables, quinoa, truffle dressing.", price:310, veg:true, img:U("photo-1512621776951-a57141f2eefd") },
  { id:"n1", cat:"Non-Vegetarian", name:"Chicken Tikka Royale", desc:"Slow-marinated, clay-oven finished, ember butter.", price:340, veg:false, img:U("photo-1601050690597-df0568f70950") },
  { id:"n2", cat:"Non-Vegetarian", name:"Butter Chicken Reserve", desc:"Charred chicken, tomato-cream gravy, kasuri methi.", price:380, veg:false, img:U("photo-1631452180519-c014fe946bc7") },
  { id:"m1", cat:"Main Course", name:"Dum Biryani Aurelia", desc:"Aged basmati, whole spices, sealed and slow-steamed.", price:420, veg:false, img:U("photo-1589302168068-964664d93dc0") },
  { id:"m2", cat:"Main Course", name:"Herb-Seared Steak", desc:"Grass-fed cut, red wine jus, buttered greens.", price:690, veg:false, img:U("photo-1544025162-d76694265947") },
  { id:"m3", cat:"Main Course", name:"Wild Mushroom Pasta", desc:"Hand-cut tagliatelle, porcini cream, parmesan.", price:360, veg:true, img:U("photo-1563379926898-05f4575a45d8") },
  { id:"d1", cat:"Desserts", name:"Gold Leaf Chocolate Torte", desc:"Dark chocolate, hazelnut praline, edible gold.", price:260, veg:true, img:U("photo-1551024601-bec78aea704b") },
  { id:"d2", cat:"Desserts", name:"Vanilla Bean Cheesecake", desc:"Berry compote, buttery biscuit crumb.", price:240, veg:true, img:U("photo-1565958011703-44f9829ba187") },
  { id:"b1", cat:"Beverages", name:"Single-Origin Coffee", desc:"Slow-poured, medium roast, served with biscotti.", price:140, veg:true, img:U("photo-1509042239860-f550ce710b93") },
  { id:"b2", cat:"Beverages", name:"Rose &amp; Citrus Cooler", desc:"Pressed citrus, rose syrup, sparkling water.", price:160, veg:true, img:U("photo-1544145945-f90425340c7e") }
];
const CATS = ["All","Starters","Vegetarian","Non-Vegetarian","Main Course","Desserts","Beverages"];
const GALLERY = [
  ["photo-1555396273-367ea4eb4db5","Dining room"],["photo-1414235077428-338989a2e8c0","Signature plate"],
  ["photo-1504674900247-0877df9cc836","Chef at work"],["photo-1509042239860-f550ce710b93","Morning coffee"],
  ["photo-1517248135467-4c7edcad34c4","Restaurant interior"],["photo-1559339352-11d035aa65de","Evening ambience"],
  ["photo-1551024601-bec78aea704b","Dessert"]
];

/* =====================================================
   3. HELPERS & STATE
   ===================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => CONFIG.currency + Number(n).toLocaleString("en-IN");
const TYPES = { delivery:"Home Delivery", takeaway:"Takeaway", dinein:"Dine-in Pre-order" };
const state = { cart:{}, type: CONFIG.deliveryAvailable ? "delivery" : "takeaway", cat:"All", opening:false };

const decode = s => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
// safe text for use inside HTML attributes (alt, aria-label)
const esc = s => decode(String(s)).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

// Load saved cart safely (ignore anything invalid)
(function loadCart(){
  try {
    const raw = JSON.parse(localStorage.getItem("aurelia_cart") || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      Object.entries(raw).forEach(([id, q]) => {
        q = Math.floor(Number(q));
        if (MENU.some(m => m.id === id) && Number.isFinite(q) && q >= 1) state.cart[id] = Math.min(20, q);
      });
    }
  } catch { state.cart = {}; }
})();
const saveCart = () => { try { localStorage.setItem("aurelia_cart", JSON.stringify(state.cart)); } catch {} };

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2400);
}
// Works even if the image already failed before this script ran
function imgFallback(img){
  const apply = () => { img.style.background = "linear-gradient(135deg,#2a211a,#161311)"; img.removeAttribute("src"); };
  if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) return apply();
  img.addEventListener("error", apply, { once:true });
}

/* =====================================================
   4. CALCULATIONS
   ===================================================== */
function cartLines(){
  return Object.entries(state.cart).map(([id, q]) => {
    const m = MENU.find(x => x.id === id);
    return m ? { ...m, qty:q, total:m.price * q } : null;
  }).filter(Boolean);
}
function totals(){
  const lines = cartLines();
  const sub = lines.reduce((s, l) => s + l.total, 0);
  const del = state.type === "delivery" && sub > 0 ? CONFIG.deliveryCharge : 0;
  return { lines, sub, del, total: sub + del, count: lines.reduce((s, l) => s + l.qty, 0) };
}

/* =====================================================
   5. MENU RENDER  (all photos use ONE shape — see .dish-img in style.css)
   ===================================================== */
function renderTabs(){
  $("#menuTabs").innerHTML = CATS.map(c => `<button class="tab" role="tab" aria-selected="${c === state.cat}" data-cat="${c}">${c}</button>`).join("");
}
function renderMenu(){
  const items = MENU.filter(m => state.cat === "All" || m.cat === state.cat);
  $("#menuGrid").innerHTML = items.map((m, i) => `
    <article class="dish" style="animation-delay:${i * 50}ms">
      <div class="dish-img"><img loading="lazy" src="${m.img}" alt="${esc(m.name)}"></div>
      <div class="dish-body">
        <div class="dish-top"><h3>${m.name}</h3><span class="price">${fmt(m.price)}</span></div>
        <p>${m.desc}</p>
        <div class="diet"><span class="dot ${m.veg ? "" : "nv"}"></span>${m.veg ? "Vegetarian" : "Contains meat"} · ${m.cat}</div>
        <button class="btn btn-ghost btn-sm" data-add="${m.id}">Add to Cart</button>
      </div>
    </article>`).join("");
  $$("#menuGrid img").forEach(imgFallback);
}

/* =====================================================
   6. CART
   ===================================================== */
function addToCart(id){
  if (!MENU.some(m => m.id === id)) return;
  state.cart[id] = Math.min(20, (state.cart[id] || 0) + 1);
  update(); bumpCount(); toast("Added to cart");
}
function setQty(id, q){
  q = Math.floor(q);
  if (!Number.isFinite(q) || q < 1) delete state.cart[id];
  else state.cart[id] = Math.min(20, q);
  update();
}
function bumpCount(){ const c = $("#cartCount"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }

function update(){
  saveCart();
  const t = totals();
  $("#cartCount").textContent = t.count;
  const items = $("#cartItems"), foot = $("#cartFoot");
  if (!t.lines.length) {
    items.innerHTML = `<div class="empty"><h4>Your cart is empty</h4><p>Discover something exceptional from our menu.</p><button class="btn btn-gold" data-close>Browse Menu</button></div>`;
    foot.hidden = true;
  } else {
    foot.hidden = false;
    items.innerHTML = t.lines.map(l => `
      <div class="ci">
        <img src="${l.img}" alt="${esc(l.name)}">
        <div><h4>${l.name}</h4><small>${fmt(l.price)} each</small>
          <div class="qty"><button data-dec="${l.id}" aria-label="Decrease quantity">−</button><span aria-live="polite">${l.qty}</span><button data-inc="${l.id}" aria-label="Increase quantity">+</button></div></div>
        <div class="ci-end"><span class="price">${fmt(l.total)}</span><button class="rm" data-rm="${l.id}">Remove</button></div>
      </div>`).join("");
    $$("#cartItems img").forEach(imgFallback);
  }
  $("#sumSub").textContent = fmt(t.sub);
  $("#sumDel").textContent = state.type === "delivery" ? fmt(t.del) : "—";
  $("#rowDel").hidden = state.type !== "delivery";
  $("#sumTotal").textContent = fmt(t.total);
  $("#typeNote").textContent = state.type === "delivery"
    ? `Delivery charge ${fmt(CONFIG.deliveryCharge)} · Minimum order ${fmt(CONFIG.minOrderAmount)}`
    : state.type === "takeaway" ? "Collect from the restaurant. No delivery charge." : "Pre-order before your visit. No delivery charge.";
  $$('input[name="otype"]').forEach(r => {
    r.checked = r.value === state.type;
    if (r.value === "delivery") r.disabled = !CONFIG.deliveryAvailable;
  });
  renderMini();
}
function renderMini(){
  const t = totals();
  $("#miniSum").innerHTML = t.lines.map(l => `<div><span>${decode(l.name)} × ${l.qty}</span><span>${fmt(l.total)}</span></div>`).join("")
    + `<div><span>Subtotal</span><span>${fmt(t.sub)}</span></div>`
    + (state.type === "delivery" ? `<div><span>Delivery</span><span>${fmt(t.del)}</span></div>` : "")
    + `<div class="t"><span>Total</span><span>${fmt(t.total)}</span></div>`;
}

/* =====================================================
   7. DRAWER & CHECKOUT VIEW
   ===================================================== */
let overlayTimer;
function openDrawer(){
  clearTimeout(overlayTimer);
  const ov = $("#overlay");
  ov.hidden = false; requestAnimationFrame(() => ov.classList.add("show"));
  $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; showView("cart");
}
function closeDrawer(){
  const ov = $("#overlay");
  ov.classList.remove("show"); $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  clearTimeout(overlayTimer); overlayTimer = setTimeout(() => { ov.hidden = true; }, 400);
}
function showView(v){
  $("#cartView").hidden = v !== "cart"; $("#checkoutView").hidden = v !== "checkout";
  $("#drawerTitle").textContent = v === "cart" ? "Your Cart" : "Checkout";
  if (v === "checkout") configureForm();
  $("#checkoutView").scrollTop = 0; $("#cartView").scrollTop = 0;
}
function configureForm(){
  const t = state.type;
  $("#coType").textContent = TYPES[t];
  $('[data-group="delivery"]').hidden = t !== "delivery";
  $('[data-group="datetime"]').hidden = t === "delivery";
  $('[data-group="dinein"]').hidden = t !== "dinein";
  $("#dateLabel").textContent = t === "takeaway" ? "Preferred pickup date" : "Preferred visit date";
  $("#timeLabel").textContent = t === "takeaway" ? "Preferred pickup time" : "Preferred visit time";
  $("#notesLabel").textContent = t === "delivery" ? "Delivery instructions" : "Special instructions";
  $("#payNote").textContent = CONFIG.cashNote[t];
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("#cDate").min = today;
  clearErrors(); renderMini();
}

/* =====================================================
   8. VALIDATION
   ===================================================== */
function clearErrors(){ $$(".err").forEach(e => e.textContent = ""); $$(".field.bad").forEach(f => f.classList.remove("bad")); }
function setErr(key, msg){
  const e = $(`[data-err="${key}"]`);
  if (e) { e.textContent = msg; const f = e.closest(".field"); if (f) f.classList.add("bad"); }
}
const v = id => $(id).value.trim();

function validate(){
  clearErrors();
  const t = state.type, tot = totals(), errs = {};
  if (!tot.lines.length) errs.cart = "Your cart is empty.";
  if (v("#cName").length < 2) errs.name = "Please enter your full name.";
  const mob = v("#cMobile").replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(mob)) errs.mobile = "Enter a valid 10-digit Indian mobile number.";

  if (t === "delivery") {
    if (!CONFIG.deliveryAvailable) errs.cart = "Home delivery is currently unavailable.";
    if (!v("#cHouse")) errs.house = "Required.";
    if (!v("#cStreet")) errs.street = "Required.";
    if (!v("#cCity")) errs.city = "Required.";
    if (!v("#cState")) errs.state = "Required.";
    if (!/^[1-9]\d{5}$/.test(v("#cPin"))) errs.pin = "Enter a valid 6-digit PIN.";
    if (tot.sub > 0 && tot.sub < CONFIG.minOrderAmount) errs.cart = `Minimum order for delivery is ${fmt(CONFIG.minOrderAmount)}.`;
  } else {
    const d = v("#cDate"), tm = v("#cTime");
    if (!d) errs.date = "Select a date.";
    else if (new Date(d + "T23:59:59") < new Date()) errs.date = "Date can't be in the past.";
    if (!tm) errs.time = "Select a time.";
    else if (d && !errs.date && new Date(d + "T" + tm) < new Date()) errs.time = "Please choose a future time.";
  }
  if (t === "dinein") {
    const g = Number(v("#cGuests"));
    if (!Number.isInteger(g) || g < 1 || g > 20) errs.guests = "Guests must be 1–20.";
  }

  Object.entries(errs).forEach(([k, m]) => setErr(k, m));
  if (errs.cart) toast(errs.cart);
  const first = $(".field.bad input"); if (first) first.focus();
  return { ok: !Object.keys(errs).length, mobile: mob };
}

/* =====================================================
   9. WHATSAPP MESSAGE & ORDER
   ===================================================== */
function fmtDate(d){ const [y, m, day] = d.split("-"); return `${day}-${m}-${y}`; }
function buildMessage(mobile){
  const t = state.type, tot = totals(), L = [];
  L.push("NEW RESTAURANT ORDER", "", "Hello! I'd like to place an order.", "");
  L.push(`Customer: ${v("#cName")}`, "", `Mobile: ${mobile}`, "", `Order Type: ${TYPES[t]}`, "", "Items:", "");
  tot.lines.forEach(l => L.push(`${decode(l.name)} × ${l.qty} — ${fmt(l.total)}`));
  L.push("", `Subtotal: ${fmt(tot.sub)}`, "");
  if (t === "delivery") L.push(`Delivery: ${fmt(tot.del)}`, "");
  L.push(`Total: ${fmt(tot.total)}`, "");
  L.push(`Payment: ${t === "delivery" ? "Cash on Delivery" : "Cash (pay at restaurant)"}`, "");
  if (t === "delivery") {
    L.push(`Address: ${[v("#cHouse"), v("#cStreet"), v("#cCity"), v("#cState"), v("#cPin")].join(", ")}`, "");
    if (v("#cLandmark")) L.push(`Landmark: ${v("#cLandmark")}`, "");
  } else {
    const w = t === "takeaway" ? "Pickup" : "Visit";
    L.push(`${w} Date: ${fmtDate(v("#cDate"))}`, "", `${w} Time: ${v("#cTime")}`, "");
    if (t === "dinein") L.push(`Guests: ${v("#cGuests")}`, "");
  }
  L.push(`Instructions: ${v("#cNotes") || "None"}`);
  return L.join("\n");
}
const waUrl = (msg = "") => `https://wa.me/${CONFIG.whatsappNumber}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;

function placeOrder(e){
  e.preventDefault();
  if (state.opening) return;                       // block duplicate clicks
  if (!/^\d{10,15}$/.test(CONFIG.whatsappNumber)) { toast("Restaurant WhatsApp number is not configured correctly."); return; }
  const r = validate(); if (!r.ok) return;

  const url = waUrl(buildMessage(r.mobile));
  state.opening = true;
  const btn = $("#waBtn"), st = $("#waStatus");
  btn.disabled = true;
  st.hidden = false;
  st.innerHTML = `Your order details are ready! Please send the message on WhatsApp to complete your order.<br><small>Opening WhatsApp… If nothing opens, <a href="${url}" target="_blank" rel="noopener">tap here to open it manually</a>.</small>`;

  // Open immediately inside the click (browsers block pop-ups opened after a delay)
  let w = null;
  try { w = window.open(url, "_blank"); } catch {}
  if (w) { try { w.opener = null; } catch {} }
  else { st.innerHTML += `<br><small>Couldn't open WhatsApp automatically. Use the link above, or message ${CONFIG.phone}.</small>`; }

  setTimeout(() => { state.opening = false; btn.disabled = false; }, 3000);
  // Cart intentionally NOT cleared. The order is only placed once the customer presses Send in WhatsApp.
}

/* =====================================================
   10. GALLERY / LIGHTBOX
   ===================================================== */
let lb = 0;
function renderGallery(){
  $("#galGrid").innerHTML = GALLERY.map((g, i) => `<button data-lb="${i}" aria-label="Open image: ${esc(g[1])}"><img loading="lazy" src="${U(g[0])}" alt="${esc(g[1])}"></button>`).join("");
  $$("#galGrid img").forEach(imgFallback);
}
function showLb(i){
  lb = (i + GALLERY.length) % GALLERY.length;
  const im = $("#lbImg");
  im.src = U(GALLERY[lb][0]).replace("w=800", "w=1400");
  im.alt = GALLERY[lb][1];
}
function openLb(i){ $("#lightbox").hidden = false; showLb(i); document.body.style.overflow = "hidden"; $("#lbClose").focus(); }
function closeLb(){ $("#lightbox").hidden = true; document.body.style.overflow = $("#drawer").classList.contains("open") ? "hidden" : ""; }

/* =====================================================
   11. INIT & EVENTS
   ===================================================== */
function fillConfig(){
  document.title = `${CONFIG.name} — Fine Dining Restaurant`;
  $("#fAddress").textContent = CONFIG.address; $("#fHours").textContent = CONFIG.hours;
  const p = $("#fPhone"); p.textContent = CONFIG.phone; p.href = "tel:" + CONFIG.phone.replace(/[^\d+]/g, "");
  const e = $("#fEmail"); e.textContent = CONFIG.email; e.href = "mailto:" + CONFIG.email;
  $("#fWa").href = waUrl("Hello! I'd like to know more.");
  $("#reserveWa").href = waUrl("Hello! I'd like to reserve a table.\n\nName:\nDate:\nTime:\nGuests:");
  $("#reserveTel").href = p.href; $("#year").textContent = new Date().getFullYear();

  // Google Map (no API key needed) — follows CONFIG.mapQuery
  const q = encodeURIComponent(CONFIG.mapQuery);
  const mf = $("#mapFrame"), want = `https://www.google.com/maps?q=${q}&output=embed`;
  if (mf.getAttribute("src") !== want) mf.src = want;
  $("#mapLink").href = `https://www.google.com/maps?q=${q}`;

  // Our Story image: use story.jpg, fall back to a demo photo if it is missing
  const si = $("#storyImg");
  let usedFallback = false;
  const useFallback = () => { if (!usedFallback) { usedFallback = true; si.src = STORY_FALLBACK; } };
  si.addEventListener("error", useFallback);
  if (si.getAttribute("src") !== CONFIG.storyImage) si.src = CONFIG.storyImage;
  else if (si.complete && si.naturalWidth === 0) useFallback();
}

document.addEventListener("DOMContentLoaded", () => {
  fillConfig(); renderTabs(); renderMenu(); renderGallery(); update();
  $$(".hero img").forEach(imgFallback);

  // loader
  const hideLoader = () => $("#loader").classList.add("done");
  window.addEventListener("load", () => setTimeout(hideLoader, 500));
  setTimeout(hideLoader, 2500);

  // header scroll state + mobile nav
  const hdr = $("#header"), onScroll = () => hdr.classList.toggle("scrolled", scrollY > 40);
  onScroll(); addEventListener("scroll", onScroll, { passive:true });
  const nav = $("#nav"), tog = $("#navToggle");
  const closeNav = () => { nav.classList.remove("open"); tog.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; };
  tog.addEventListener("click", () => {
    const o = nav.classList.toggle("open");
    tog.setAttribute("aria-expanded", String(o));
    document.body.style.overflow = o ? "hidden" : "";
  });
  $$("#nav a,#wordmark").forEach(a => a.addEventListener("click", closeNav));

  // active link highlight
  const links = $$("#nav a");
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin:"-45% 0px -50% 0px" });
  ["home", "story", "menu", "gallery", "reservations", "contact"].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // reveal on scroll
  const rv = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); }
  }), { threshold:.12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; rv.observe(el); });

  // subtle hero parallax (separate "translate" property, so it never lags with the reveal transition)
  const col = $("#collage");
  if (col && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => { col.style.translate = `0 ${Math.min(scrollY, 900) * -0.05}px`; ticking = false; });
    }, { passive:true });
  }

  // menu events
  $("#menuTabs").addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    state.cat = b.dataset.cat; renderTabs(); renderMenu();
  });
  $("#menuGrid").addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (b) addToCart(b.dataset.add); });

  // cart events
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#closeDrawer").addEventListener("click", closeDrawer);
  $("#overlay").addEventListener("click", closeDrawer);
  $("#cartItems").addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.inc) setQty(t.dataset.inc, (state.cart[t.dataset.inc] || 0) + 1);
    else if (t.dataset.dec) setQty(t.dataset.dec, (state.cart[t.dataset.dec] || 0) - 1);
    else if (t.dataset.rm) setQty(t.dataset.rm, 0);
    else if (t.hasAttribute("data-close")) { closeDrawer(); location.hash = "#menu"; }
  });
  $("#typeSwitch").addEventListener("change", e => {
    if (e.target.name === "otype") { state.type = e.target.value; update(); }
  });
  $("#checkoutBtn").addEventListener("click", () => {
    if (!totals().lines.length) return toast("Your cart is empty.");
    showView("checkout");
  });
  $("#backBtn").addEventListener("click", () => { $("#waStatus").hidden = true; showView("cart"); });
  $("#orderForm").addEventListener("submit", placeOrder);
  $("#cMobile").addEventListener("input", e => { e.target.value = e.target.value.replace(/[^\d+\s-]/g, ""); });
  $("#cPin").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, ""); });

  // lightbox
  $("#galGrid").addEventListener("click", e => { const b = e.target.closest("[data-lb]"); if (b) openLb(+b.dataset.lb); });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => showLb(lb - 1));
  $("#lbNext").addEventListener("click", () => showLb(lb + 1));
  $("#lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") closeLb(); });

  // keyboard
  document.addEventListener("keydown", e => {
    if (!$("#lightbox").hidden) {
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") showLb(lb - 1);
      if (e.key === "ArrowRight") showLb(lb + 1);
    } else if (e.key === "Escape") {
      if ($("#drawer").classList.contains("open")) closeDrawer();
      else if (nav.classList.contains("open")) closeNav();
    }
  });

  // demo order status
  const steps = $$("#steps li"); let si = 0, timer;
  $("#demoStatus").addEventListener("click", () => {
    clearInterval(timer); steps.forEach(s => s.classList.remove("on")); si = 0;
    timer = setInterval(() => {
      if (si >= steps.length) return clearInterval(timer);
      steps[si++].classList.add("on");
    }, 900);
  });

  // newsletter (demo)
  $("#newsletter").addEventListener("submit", e => {
    e.preventDefault();
    const m = $("#newsMsg");
    m.textContent = /^\S+@\S+\.\S+$/.test($("#newsEmail").value.trim())
      ? "Thank you. (Demo: no email was stored.)"
      : "Please enter a valid email.";
  });
});