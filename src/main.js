import * as amplitude from "@amplitude/analytics-browser";
import { sessionReplayPlugin } from "@amplitude/plugin-session-replay-browser";
import "./style.css";

const AMPLITUDE_API_KEY = import.meta.env.VITE_AMPLITUDE_API_KEY;

if (AMPLITUDE_API_KEY) {
  amplitude.add(sessionReplayPlugin({ sampleRate: 1.0 }));
  amplitude.init(AMPLITUDE_API_KEY, {
    autocapture: {
      attribution: true,
      pageViews: true,
      sessions: true,
      formInteractions: true,
      fileDownloads: true,
      pageUrlEnrichment: true,
      elementInteractions: { dataAttributePrefix: "data-analytics-", elementSelector: { enabled: true, explicitTrackingAttribute: "data-amp-track-id" } },
      viewedElements: true,
      scrollDepth: true,
      frustrationInteractions: {
        rageClicks: true,
        thrashedCursor: {
          directionChanges: 9,
          threshold: 2000,
        },
        webVitals: {
          reportSoftNav: true
        }
        ,
        networkTracking: true,
        
      },
    },
  });
  console.info("Amplitude initialized for ShopSmart.");
} else {
  console.warn("Set VITE_AMPLITUDE_API_KEY in .env to send events.");
}

const track = (eventName, properties = {}) => {
  if (AMPLITUDE_API_KEY) amplitude.track(eventName, properties);
};

const products = [
  { id: 1, name: "Studio Wireless", category: "Audio", price: 2499, oldPrice: 2999, rating: 4.8, badge: "Bestseller", glyph: "◖", bg: "#dce8df", color: "#557268", description: "Immersive wireless headphones with soft over-ear cushions and up to 30 hours of listening." },
  { id: 2, name: "Pulse Smart Watch", category: "Wearables", price: 3999, oldPrice: 4999, rating: 4.7, badge: "New", glyph: "◷", bg: "#e9e4da", color: "#77684f", description: "A slim everyday watch for activity tracking, notifications and all-day wear." },
  { id: 3, name: "Pocket Speaker", category: "Audio", price: 1799, oldPrice: 2199, rating: 4.6, badge: "Popular", glyph: "◉", bg: "#dbe3ed", color: "#5a708a", description: "Compact room-filling sound with a travel-friendly form and water-resistant build." },
  { id: 4, name: "SnapCharge Cable", category: "Accessories", price: 699, oldPrice: 899, rating: 4.9, badge: "Staff pick", glyph: "ϟ", bg: "#ebe2d7", color: "#806a51", description: "A durable fast-charging cable made for everyday charging at home or on the go." },
  { id: 5, name: "AirLoop Earbuds", category: "Audio", price: 2199, oldPrice: 2799, rating: 4.5, badge: "Hot", glyph: "••", bg: "#ddddea", color: "#666688", description: "Lightweight true-wireless earbuds with clear calls and an easy pocket-size charging case." },
  { id: 6, name: "Flex Laptop Stand", category: "Accessories", price: 1299, oldPrice: 1599, rating: 4.8, badge: "Top rated", glyph: "⌄", bg: "#dce6e3", color: "#4f6f66", description: "An adjustable aluminium stand that improves posture and keeps your desk organised." }
];

let cart = [];
let activeCategory = "all";
const formatPrice = (value) => `₹${value.toLocaleString("en-IN")}`;

const productGrid = document.querySelector("#product-grid");
const cartDrawer = document.querySelector("#cart-drawer");
const overlay = document.querySelector("#overlay");
const cartItems = document.querySelector("#cart-items");

function renderProducts() {
  const search = document.querySelector("#product-search").value.trim().toLowerCase();
  const visible = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search) || product.category.toLowerName?.toLowerCase?.().includes(search);
    return (activeCategory === "all" || product.category === activeCategory) && (product.name.toLowerCase().includes(search) || product.category.toLowerCase().includes(search));
  });

  productGrid.innerHTML = visible.map((product) => `
    <article class="product-card" data-name="${product.name}" data-category="${product.category}">
      <div class="product-image" style="--product-bg:${product.bg}"><span class="badge">${product.badge}</span><button class="wishlist" aria-label="Save ${product.name}" data-wishlist="${product.id}">♡</button><span class="product-glyph" style="--product-color:${product.color}">${product.glyph}</span></div>
      <div class="product-info"><div class="product-meta"><span>${product.category}</span><span>★ ${product.rating}</span></div><h3>${product.name}</h3><div class="price-row"><div><span class="price">${formatPrice(product.price)}</span><span class="old-price">${formatPrice(product.oldPrice)}</span></div></div><div class="card-actions"><button class="button secondary view-product" data-product-id="${product.id}" data-amp-track-id="details-${product.id}">Details</button><button class="button primary add-cart" data-product-id="${product.id}" data-analytics-product="${product.name}" data-analytics-category="${product.category}" data-analytics-price="${product.price}" data-amp-track-id="add-to-bag-${product.id}">Add to bag</button></div></div>
    </article>`).join("");

  document.querySelector("#search-message").textContent = visible.length ? "" : "No products match your search.";
  bindProductActions();
}

function bindProductActions() {
  document.querySelectorAll(".add-cart").forEach((button) => button.addEventListener("click", () => addToCart(Number(button.dataset.productId), button)));
  document.querySelectorAll(".view-product").forEach((button) => button.addEventListener("click", () => openProduct(Number(button.dataset.productId))));
  document.querySelectorAll(".wishlist").forEach((button) => button.addEventListener("click", () => {
    button.classList.toggle("active");
    button.textContent = button.classList.contains("active") ? "♥" : "♡";
    const product = products.find((item) => item.id === Number(button.dataset.wishlist));
    track("Product Saved", { product_name: product.name, product_category: product.category });
  }));
}

function addToCart(productId, button) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ ...products.find((item) => item.id === productId), quantity: 1 });
  updateCart();
  if (button) { const original = button.textContent; button.textContent = "Added ✓"; setTimeout(() => { button.textContent = original; }, 900); }
  showToast(`${existing?.name || products.find((item) => item.id === productId).name} added to your bag`);
  track("Add to Cart", { product_id: productId, cart_value: getCartSubtotal() });
}

function getCartSubtotal() { return cart.reduce((sum, item) => sum + item.price * item.quantity, 0); }

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#cart-count").textContent = count;
  const subtotal = getCartSubtotal();
  const delivery = subtotal === 0 || subtotal >= 1499 ? 0 : 99;

  if (!cart.length) {
    cartItems.innerHTML = '<div class="empty-cart"><span>Bag</span><h3>Your bag is empty</h3><p>Add a few favourites to get started.</p></div>';
  } else {
    cartItems.innerHTML = cart.map((item) => `
      <article class="cart-item"><div class="cart-thumb" style="--thumb-bg:${item.bg};--thumb-color:${item.color}">${item.glyph}</div><div class="cart-item-info"><h3>${item.name}</h3><small>${formatPrice(item.price)}</small><div class="quantity-control"><button data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button></div></div><button class="remove-item" data-action="remove" data-id="${item.id}">Remove</button></article>`).join("");
  }

  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#delivery-cost").textContent = delivery ? formatPrice(delivery) : "Free";
  document.querySelector("#cart-total").textContent = formatPrice(subtotal + delivery);

  cartItems.querySelectorAll("button[data-action]").forEach((button) => button.addEventListener("click", () => changeQuantity(Number(button.dataset.id), button.dataset.action)));
}

function changeQuantity(id, action) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  if (action === "increase") item.quantity += 1;
  if (action === "decrease") item.quantity -= 1;
  if (action === "remove" || item.quantity <= 0) cart = cart.filter((entry) => entry.id !== id);
  updateCart();
  track("Cart Quantity Changed", { product_id: id, action, cart_value: getCartSubtotal() });
}

function openCart() { cartDrawer.classList.add("open"); cartDrawer.setAttribute("aria-hidden", "false"); overlay.classList.add("visible"); document.body.classList.add("locked"); track("Cart Opened", { cart_count: cart.reduce((sum, item) => sum + item.quantity, 0) }); }
function closeCart() { cartDrawer.classList.remove("open"); cartDrawer.setAttribute("aria-hidden", "true"); overlay.classList.remove("visible"); document.body.classList.remove("locked"); }

function openProduct(id) {
  const product = products.find((item) => item.id === id);
  const modal = document.querySelector("#product-modal");
  document.querySelector("#product-modal-content").innerHTML = `<div class="product-modal-content"><div class="modal-product-image" style="--modal-bg:${product.bg};--modal-color:${product.color}">${product.glyph}</div><div class="modal-product-info"><p class="eyebrow">${product.category}</p><h2>${product.name}</h2><p class="modal-rating">★ ${product.rating} · 120+ reviews</p><p class="modal-description">${product.description}</p><div><span class="price">${formatPrice(product.price)}</span><span class="old-price">${formatPrice(product.oldPrice)}</span></div><button class="button primary modal-add" data-product-id="${product.id}">Add to bag</button></div></div>`;
  modal.showModal();
  document.querySelector(".modal-add").addEventListener("click", () => { addToCart(product.id); modal.close(); openCart(); });
  track("Product Viewed", { product_id: id, product_name: product.name, product_category: product.category });
}

function openCheckout() {
  if (!cart.length) { showToast("Add an item before checking out"); return; }
  closeCart();
  const modal = document.querySelector("#checkout-modal");
  const subtotal = getCartSubtotal();
  const delivery = subtotal >= 1499 ? 0 : 99;
  document.querySelector("#checkout-items").innerHTML = cart.map((item) => `<div class="checkout-line"><span>${item.quantity} × ${item.name}</span><strong>${formatPrice(item.price * item.quantity)}</strong></div>`).join("");
  document.querySelector("#checkout-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#checkout-delivery").textContent = delivery ? formatPrice(delivery) : "Free";
  document.querySelector("#checkout-total").textContent = formatPrice(subtotal + delivery);
  modal.showModal();
  track("Checkout Started", { cart_value: subtotal, item_count: cart.reduce((sum, item) => sum + item.quantity, 0) });
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("visible"), 2200);
}

// --- Auth ---
const DEMO_ACCOUNT = {
  name: "Demo User",
  email: "demo@shopsmart.com",
  password: "Demo123!"
};

let currentUser = null;

function openAuth() { document.querySelector("#auth-modal").showModal(); }
function closeAuth() { document.querySelector("#auth-modal").close(); }

function setUser(user) {
  currentUser = user;
  amplitude.setUserId(user.email);                          // Scenario 2, 3, 5 — tells Amplitude who this user is
  amplitude.identify(new amplitude.Identify()             // attach user properties to this Amplitude ID
    .set("name", user.name)
    .set("email_domain", user.email.split("@")[1])
  );
  document.querySelector("#user-avatar").textContent = user.name.charAt(0).toUpperCase();
  document.querySelector("#user-name-display").textContent = user.name.split(" ")[0];
  document.querySelector("#user-pill").hidden = false;
  document.querySelector("#open-auth").hidden = true;
}

function clearUser() {
  currentUser = null;

  if (AMPLITUDE_API_KEY) {
    // Track the sign-out action while the current user is still associated.
    track("User Logged Out");

    amplitude.setUserId(undefined);  // Option A — removes only the user ID, keeps existing device ID
    // amplitude.reset();                  // Option B — resets both user ID and device ID in a single call
  }

  document.querySelector("#user-pill").hidden = true;
  document.querySelector("#open-auth").hidden = false;
  showToast("You've been signed out.");
}

document.querySelector("#open-auth").addEventListener("click", openAuth);
document.querySelector("#close-auth").addEventListener("click", closeAuth);
document.querySelector("#sign-out").addEventListener("click", clearUser);

document.querySelectorAll(".auth-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const isLogin = tab.dataset.tab === "login";
    document.querySelector("#login-form").hidden = !isLogin;
    document.querySelector("#register-form").hidden = isLogin;
    document.querySelector("#login-message").textContent = "";
    document.querySelector("#register-message").textContent = "";
  });
});

document.querySelector("#register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = event.target.name.value.trim();
  const email = event.target.email.value.trim();
  const msg = document.querySelector("#register-message");
  if (localStorage.getItem(`user:${email}`)) {
    msg.textContent = "An account with this email already exists.";
    msg.className = "auth-message error";
    return;
  }
  localStorage.setItem(`user:${email}`, JSON.stringify({ name, email, password: event.target.password.value }));
  msg.textContent = "Account created! Signing you in...";
  msg.className = "auth-message success";
  track("User Registered", { email_domain: email.split("@")[1] });
  setTimeout(() => { setUser({ name, email }); closeAuth(); showToast(`Welcome, ${name.split(" ")[0]}!`); event.target.reset(); msg.textContent = ""; }, 900);
});

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = event.target.email.value.trim().toLowerCase();
  const password = event.target.password.value;
  const msg = document.querySelector("#login-message");

  let account = null;

  if (email === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password) {
    account = DEMO_ACCOUNT;
  } else {
    account = JSON.parse(localStorage.getItem(`user:${email}`) || "null");
  }

  if (!account || (email !== DEMO_ACCOUNT.email && account.password !== password)) {
    msg.textContent = "Incorrect email or password.";
    msg.className = "auth-message error";
    return;
  }

  track("User Logged In", { email_domain: email.split("@")[1] });
  setUser(account);
  closeAuth();
  showToast(`Welcome back, ${account.name.split(" ")[0]}!`);
  event.target.reset();
  msg.textContent = "Demo: demo@shopsmart.com / Demo123!";
  msg.className = "auth-message";
});

// Demo login works in every device, browser, and incognito tab.
document.querySelector("#demo-login").addEventListener("click", () => {
  const msg = document.querySelector("#login-message");
  msg.textContent = "Demo credentials used for testing.";
  msg.className = "auth-message info";
  track("User Logged In", { email_domain: DEMO_ACCOUNT.email.split("@")[1], login_method: "demo" });
  setTimeout(() => {
    setUser(DEMO_ACCOUNT);
    closeAuth();
    showToast(`Welcome, ${DEMO_ACCOUNT.name.split(" ")[0]}!`);
  }, 300);
});

document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
document.querySelector("#open-checkout").addEventListener("click", openCheckout);
overlay.addEventListener("click", closeCart);
document.querySelector("#close-product").addEventListener("click", () => document.querySelector("#product-modal").close());
document.querySelector("#close-checkout").addEventListener("click", () => document.querySelector("#checkout-modal").close());
document.querySelector("#header-search").addEventListener("click", () => { document.querySelector("#products").scrollIntoView(); document.querySelector("#product-search").focus(); });
document.querySelector("#hero-best-sellers").addEventListener("click", () => { activeCategory = "all"; renderProducts(); document.querySelector("#products").scrollIntoView(); track("Best Sellers Clicked"); });
document.querySelector("#mobile-menu").addEventListener("click", () => document.querySelector("#main-nav").classList.toggle("open"));

document.querySelector("#product-search").addEventListener("input", () => { renderProducts(); track("Product Search", { search_term: document.querySelector("#product-search").value }); });
document.querySelector("#category-filter").addEventListener("change", (event) => { activeCategory = event.target.value; document.querySelectorAll(".chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.category === activeCategory)); renderProducts(); track("Category Filtered", { category: activeCategory }); });
document.querySelectorAll(".chip").forEach((chip) => chip.addEventListener("click", () => { activeCategory = chip.dataset.category; document.querySelectorAll(".chip").forEach((item) => item.classList.toggle("active", item === chip)); document.querySelector("#category-filter").value = activeCategory; renderProducts(); track("Category Filtered", { category: activeCategory }); }));

document.querySelector("#signup-form").addEventListener("submit", (event) => { event.preventDefault(); const email = event.target.email.value; document.querySelector("#signup-message").textContent = "You're in! Your welcome offer is READY10."; event.target.reset(); track("Newsletter Signup", { email_domain: email.split("@")[1] }); });

document.querySelector("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const payment = new FormData(event.currentTarget).get("payment");
  const orderValue = getCartSubtotal();

  const purchasedItemCount = cart.length;
  const orderId = `ORD-${Date.now()}`;
  const productNames = cart.map((item) => item.name);
  const productCategories = [...new Set(cart.map((item) => item.category))];

  amplitude.track("Purchase Completed", {
    order_id: orderId,
    purchase_amount: orderValue,
    currency: "INR",
    payment_method: payment,
    product_count: purchasedItemCount,
    product_names: productNames,
    product_categories: productCategories
  });

  document.querySelector("#checkout-modal").close();

  cart = [];
  updateCart();

  showToast("Order placed successfully! Thank you for shopping.");

  event.currentTarget.reset();
});

renderProducts();
updateCart();
