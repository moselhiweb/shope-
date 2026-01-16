// ===== DATA =====
let products = [
  { id: 1, title: "Minimal Red Hoodie", desc: "Soft cotton hoodie with subtle red accents for daily wear.", price: 45, category: "clothing", emoji: "🧥", tag: "Clothing" },
  { id: 2, title: "Calm Fit T‑Shirt", desc: "Relaxed fit t‑shirt in off‑white with red logo.", price: 22, category: "clothing", emoji: "👕", tag: "Clothing" },
  { id: 3, title: "Wireless Headphones", desc: "High-quality wireless headphones with noise cancellation.", price: 120, category: "electronics", emoji: "🎧", tag: "Electronics" },
  { id: 4, title: "Smartphone Stand", desc: "Adjustable stand for smartphones and tablets.", price: 15, category: "electronics", emoji: "📱", tag: "Electronics" },
  { id: 5, title: "Cozy Throw Blanket", desc: "Soft and warm blanket perfect for home relaxation.", price: 35, category: "home", emoji: "🛋️", tag: "Home" },
  { id: 6, title: "Aromatic Candle", desc: "Scented candle with calming lavender fragrance.", price: 18, category: "home", emoji: "🕯️", tag: "Home" },
  { id: 7, title: "Natural Face Cream", desc: "Moisturizing cream made with natural ingredients.", price: 28, category: "care", emoji: "🧴", tag: "Care" },
  { id: 8, title: "Herbal Shampoo", desc: "Gentle shampoo for all hair types.", price: 12, category: "care", emoji: "🧴", tag: "Care" },
  { id: 9, title: "Leather Wallet", desc: "Slim and stylish wallet with multiple card slots.", price: 40, category: "accessories", emoji: "👛", tag: "Accessories" },
  { id: 10, title: "Sunglasses", desc: "UV-protective sunglasses with polarized lenses.", price: 55, category: "accessories", emoji: "🕶️", tag: "Accessories" },
  { id: 11, title: "Running Shoes", desc: "Comfortable running shoes with advanced cushioning.", price: 80, category: "clothing", emoji: "👟", tag: "Clothing" },
  { id: 12, title: "Bluetooth Speaker", desc: "Portable speaker with excellent sound quality.", price: 65, category: "electronics", emoji: "🔊", tag: "Electronics" },
  { id: 13, title: "Decorative Pillow", desc: "Soft pillow to enhance your home decor.", price: 25, category: "home", emoji: "🛋️", tag: "Home" },
  { id: 14, title: "Essential Oil Diffuser", desc: "Ultrasonic diffuser for aromatherapy.", price: 30, category: "care", emoji: "🌿", tag: "Care" },
  { id: 15, title: "Watch", desc: "Elegant wristwatch with leather strap.", price: 90, category: "accessories", emoji: "⌚", tag: "Accessories" }
];
let token = null;
let currentUser = null;

// ===== STATE =====
let activeCategory = "all";
let searchQuery = "";
let cart = new Map();

// Load cart from localStorage
const savedCart = localStorage.getItem('cart');
if (savedCart) {
  const cartArray = JSON.parse(savedCart);
  cartArray.forEach(([id, item]) => {
    cart.set(String(id), item);
  });
}

// ===== CART LOGIC =====
function addToCart(productId) {
  const id = String(productId);
  const product = products.find(p => String(p.id) === id);
  if (!product) return;
  const current = cart.get(id) || { product, qty: 0 };
  current.qty += 1;
  cart.set(id, current);
  saveCart();
  renderCart();
}

function changeQuantity(productId, delta) {
  const id = String(productId);
  const current = cart.get(id);
  if (!current) return;
  const nextQty = current.qty + delta;
  if (nextQty <= 0) {
    cart.delete(id);
  } else {
    current.qty = nextQty;
    cart.set(id, current);
  }
  saveCart();
  renderCart();
}

function removeItem(productId) {
  const id = String(productId);
  cart.delete(id);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify([...cart]));
}

// ===== DOM =====
const productsGrid = document.getElementById("productsGrid");
const resultsCount = document.getElementById("resultsCount");
const cartList = document.getElementById("cartList");
const cartCount = document.getElementById("cartCount");
const categoriesEl = document.getElementById("categories");
const searchInput = document.getElementById("searchInput");
const summarySubtotal = document.getElementById("summarySubtotal");
const summaryDelivery = document.getElementById("summaryDelivery");
const summaryDiscount = document.getElementById("summaryDiscount");
const summaryTotal = document.getElementById("summaryTotal");

// Modals
const productModal = document.getElementById('productModal');
const closeBtns = document.querySelectorAll('.close');

// ===== FILTER PRODUCTS =====
function getFilteredProducts() {
  return products.filter((p) => {
    const matchCategory =
      activeCategory === "all" || p.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      p.title.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.tag.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });
}

// ===== RENDER PRODUCTS =====
function renderProducts() {
  const filtered = getFilteredProducts();
  productsGrid.innerHTML = "";

  filtered.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.style.cursor = "pointer";

    const addBtn = document.createElement("button");
    addBtn.className = "add-btn";
    addBtn.dataset.id = p.id;
    addBtn.innerHTML = `<span>＋</span><span>Add</span>`;
    addBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = addBtn.dataset.id;
      addToCart(id);
      addBtn.blur();
      // Visual feedback
      addBtn.textContent = "Added!";
      setTimeout(() => {
        addBtn.innerHTML = `<span>＋</span><span>Add</span>`;
      }, 1000);
    });

    card.innerHTML = `
      <div class="product-tag">
        <span>●</span>
        <span>${p.tag}</span>
      </div>
      <div class="product-image">
        <div class="product-blob"></div>
        <div class="product-icon">${p.emoji}</div>
      </div>
      <div class="product-info">
        <div class="product-title">${p.title}</div>
        <div class="product-desc">${p.desc}</div>
      </div>
      <div class="product-bottom">
        <div class="price-group">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <span class="product-unit">per item</span>
        </div>
      </div>
    `;

    card.querySelector('.product-bottom').appendChild(addBtn);

    card.addEventListener("click", (e) => {
      if (!e.target.classList.contains("add-btn")) {
        showProductDetails(p);
      }
    });

    productsGrid.appendChild(card);
  });

  resultsCount.textContent =
    filtered.length === 1
      ? "1 product"
      : `${filtered.length} products`;
}

// ===== CART LOGIC =====
function addToCart(productId) {
  const id = String(productId);
  const product = products.find(p => String(p.id) === id);
  if (!product) return;
  const current = cart.get(id) || { product, qty: 0 };
  current.qty += 1;
  cart.set(id, current);
  saveCart();
  renderCart();
}

function changeQuantity(productId, delta) {
  const id = String(productId);
  const current = cart.get(id);
  if (!current) return;
  const nextQty = current.qty + delta;
  if (nextQty <= 0) {
    cart.delete(id);
  } else {
    current.qty = nextQty;
    cart.set(id, current);
  }
  saveCart();
  renderCart();
}

function removeItem(productId) {
  const id = String(productId);
  cart.delete(id);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify([...cart]));
}

function renderCart() {
  cartList.innerHTML = "";

  if (cart.size === 0) {
    const p = document.createElement("p");
    p.className = "cart-empty";
    p.textContent = "Your cart is empty. Add some products from the left.";
    cartList.appendChild(p);
  } else {
    cart.forEach(({ product, qty }) => {
      const item = document.createElement("div");
      item.className = "cart-item";

      const total = product.price * qty;

      item.innerHTML = `
        <div class="cart-dot">${product.emoji}</div>
        <div class="cart-info">
          <div class="cart-title-line">
            <span class="cart-title">${product.title}</span>
            <span class="cart-price">$${total.toFixed(2)}</span>
          </div>
          <div class="cart-sub">
            $${product.price.toFixed(2)} x ${qty}
          </div>
          <div class="cart-controls">
            <button class="qty-btn" data-id="${product.id}" data-delta="-1">−</button>
            <span>${qty}</span>
            <button class="qty-btn" data-id="${product.id}" data-delta="1">+</button>
            <button class="cart-remove" data-id="${product.id}">Remove</button>
          </div>
        </div>
      `;

      cartList.appendChild(item);
    });

    cartList.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const delta = Number(btn.dataset.delta);
        changeQuantity(id, delta);
      });
    });

    cartList.querySelectorAll(".cart-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        removeItem(id);
      });
    });
  }

  updateSummary();
  updateCartCount();
}

function updateCartCount() {
  let items = 0;
  cart.forEach(({ qty }) => (items += qty));
  cartCount.textContent = items === 1 ? "1 item" : `${items} items`;
}

function updateSummary() {
  let subtotal = 0;
  cart.forEach(({ product, qty }) => {
    subtotal += product.price * qty;
  });

  const delivery = cart.size === 0 ? 0 : 4;
  const discount = subtotal >= 150 ? subtotal * 0.1 : 0; // 10% discount if subtotal >= $150
  const total = subtotal + delivery - discount;

  summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
  summaryDelivery.textContent = `$${delivery.toFixed(2)}`;
  summaryDiscount.textContent = `-$${discount.toFixed(2)}`;
  summaryTotal.textContent = `$${total.toFixed(2)}`;
}

function showProductDetails(product) {
  const details = document.getElementById('productDetails');
  details.innerHTML = `
    <div class="product-detail">
      <div class="product-detail-image">
        <div class="product-blob large"></div>
        <div class="product-icon large">${product.emoji}</div>
      </div>
      <div class="product-detail-info">
        <h2>${product.title}</h2>
        <p class="product-detail-desc">${product.desc}</p>
        <div class="product-detail-price">$${product.price.toFixed(2)}</div>
        <button class="add-btn large" data-id="${product.id}">
          <span>＋</span>
          <span>Add to Cart</span>
        </button>
      </div>
    </div>
  `;
  productModal.style.display = 'flex';

  // Add event listener for the add button in modal
  details.querySelector('.add-btn').addEventListener('click', () => {
    addToCart(product.id);
    productModal.style.display = 'none';
  });
}

// ===== EVENTS: CATEGORY & SEARCH =====
categoriesEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("pill")) {
    document
      .querySelectorAll(".pill")
      .forEach((p) => p.classList.remove("active"));
    e.target.classList.add("active");
    activeCategory = e.target.dataset.category;
    renderProducts();
  }
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  renderProducts();
});

// ===== CHECKOUT =====
document.querySelector('.checkout-btn').addEventListener('click', () => {
  if (cart.size === 0) {
    alert('Your cart is empty!');
  } else {
    alert('Checkout successful! (Demo only)');
    cart.clear();
    renderCart();
  }
});

// ===== MODAL EVENTS =====
closeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    productModal.style.display = 'none';
  });
});

// ===== THEME TOGGLE =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.body.classList.add('dark-mode');
  themeIcon.textContent = '☀️';
} else {
  themeIcon.textContent = '🌙';
}

// Theme toggle function
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-mode');
  themeIcon.textContent = isDark ? '☀️' : '🌙';

  // Save theme preference
  localStorage.setItem('theme', isDark ? 'dark' : 'light');

  // Add smooth transition effect
  document.body.style.transition = 'background 0.3s ease, color 0.3s ease';
  setTimeout(() => {
    document.body.style.transition = '';
  }, 300);
}

// Event listener for theme toggle
themeToggle.addEventListener('click', toggleTheme);

// ===== INIT =====
renderProducts();
renderCart();
