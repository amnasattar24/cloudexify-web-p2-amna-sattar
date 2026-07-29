(function () {
  "use strict";

  // ---------- State ----------
  let cart = JSON.parse(localStorage.getItem("vault_cart") || "[]");
  // stockByProduct mirrors current stock levels so they persist across renders
  let stockByProduct = {};
  PRODUCTS.forEach(p => { stockByProduct[p.id] = p.stock; });

  // ---------- DOM refs ----------
  const grid = document.getElementById("productGrid");
  const emptyState = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const priceRange = document.getElementById("priceRange");
  const priceValue = document.getElementById("priceValue");
  const clearFilters = document.getElementById("clearFilters");

  const cartCount = document.getElementById("cartCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartBody = document.getElementById("cartBody");
  const cartTotal = document.getElementById("cartTotal");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutForm = document.getElementById("checkoutForm");

  const productModal = new bootstrap.Modal(document.getElementById("productModal"));
  const modalTitle = document.getElementById("modalTitle");
  const modalImg = document.getElementById("modalImg");
  const modalCat = document.getElementById("modalCat");
  const modalRating = document.getElementById("modalRating");
  const modalDesc = document.getElementById("modalDesc");
  const modalPrice = document.getElementById("modalPrice");
  const modalStock = document.getElementById("modalStock");
  const modalAddBtn = document.getElementById("modalAddBtn");

  let modalProductId = null;

  // ---------- Helpers ----------
  const fmt = n => "$" + n.toFixed(2);
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function saveCart() { localStorage.setItem("vault_cart", JSON.stringify(cart)); }

  function showToast(msg) {
    const wrap = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast align-items-center text-white border-0";
    el.style.background = "var(--primary)";
    el.setAttribute("role", "alert");
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${escapeHtml(msg)}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    wrap.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 2200 });
    t.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  }

  // ---------- Category dropdown ----------
  function buildCategoryOptions() {
    const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
    cats.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c; opt.textContent = c;
      categoryFilter.appendChild(opt);
    });
  }

  // ---------- Stock helpers ----------
  function stockClass(id) {
    const s = stockByProduct[id];
    if (s <= 0) return "stock-out";
    if (s <= 5) return "stock-low";
    return "stock-ok";
  }
  function stockColor(id) {
    const s = stockByProduct[id];
    if (s <= 0) return "var(--danger)";
    if (s <= 5) return "var(--warning)";
    return "var(--success)";
  }

  // ---------- Rendering ----------
  function getFiltered() {
    const term = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const maxPrice = parseInt(priceRange.value, 10);
    return PRODUCTS.filter(p => {
      const nameOk = p.name.toLowerCase().includes(term);
      const catOk = cat === "all" || p.category === cat;
      const priceOk = p.price <= maxPrice;
      return nameOk && catOk && priceOk;
    });
  }

  function renderProducts() {
    const list = getFiltered();
    grid.innerHTML = "";
    resultCount.textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;

    if (list.length === 0) {
      emptyState.classList.remove("d-none");
      return;
    }
    emptyState.classList.add("d-none");

    list.forEach(p => {
      const stock = stockByProduct[p.id];
      const soldOut = stock <= 0;
      const initial = PRODUCTS.find(x => x.id === p.id).stock;
      const pct = Math.max(0, Math.min(100, (stock / initial) * 100));

      const col = document.createElement("div");
      col.className = "col-sm-6 col-lg-4";
      col.innerHTML = `
        <article class="product-card">
          <div class="product-thumb" data-action="view" data-id="${p.id}">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />
          </div>
          <div class="product-body">
            <span class="product-cat">${escapeHtml(p.category)}</span>
            <h3 class="product-name">${escapeHtml(p.name)}</h3>
            <div class="product-rating">
              <i class="bi bi-star-fill"></i> ${p.rating.toFixed(1)}
              <span class="muted"> / 5</span>
            </div>
            <div class="d-flex justify-content-between align-items-center">
              <span class="product-price">${fmt(p.price)}</span>
              <span class="stock-text ${stockClass(p.id)}">${soldOut ? "Sold Out" : `Only ${stock} left`}</span>
            </div>
            <div class="stock-bar"><span style="width:${pct}%; background:${stockColor(p.id)};"></span></div>
            <button class="btn-add mt-2" data-action="add" data-id="${p.id}" ${soldOut ? "disabled" : ""}>
              ${soldOut ? "Sold Out" : "Add to Cart"}
            </button>
          </div>
        </article>`;
      grid.appendChild(col);
    });
  }

  // ---------- Cart ----------
  function cartCountTotal() {
    return cart.reduce((n, i) => n + i.qty, 0);
  }
  function cartPriceTotal() {
    return cart.reduce((n, i) => n + i.price * i.qty, 0);
  }

  function updateCartBadge() {
    cartCount.textContent = cartCountTotal();
  }

  function renderCart() {
    if (cart.length === 0) {
      cartBody.innerHTML = `<div class="empty-state"><i class="bi bi-bage" style="font-size:1.75rem;"></i><p class="mt-2">Your cart is empty.</p></div>`;
    } else {
      cartBody.innerHTML = cart.map(i => `
        <div class="cart-item">
          <img src="${i.image}" alt="${escapeHtml(i.name)}" />
          <div class="flex-grow-1">
            <p class="ci-name">${escapeHtml(i.name)}</p>
            <p class="ci-meta">${fmt(i.price)} · indie build</p>
            <div class="d-flex align-items-center gap-2 mt-1">
              <button class="qty-btn" data-action="dec" data-id="${i.id}">−</button>
              <span class="fw-semibold">${i.qty}</span>
              <button class="qty-btn" data-action="inc" data-id="${i.id}">+</button>
              <button class="btn-remove ms-auto" data-action="remove" data-id="${i.id}"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        </div>`).join("");
    }
    cartTotal.textContent = fmt(cartPriceTotal());
    updateCartBadge();
  }

  function addToCart(id) {
    if (stockByProduct[id] <= 0) return;
    stockByProduct[id] -= 1;
    const p = PRODUCTS.find(x => x.id === id);
    const existing = cart.find(i => i.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id: p.id, name: p.name, price: p.price, image: p.image, qty: 1 });
    saveCart();
    renderProducts();
    renderCart();
    showToast(`${p.name} added to cart`);
  }

  function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    if (delta > 0) {
      if (stockByProduct[id] <= 0) { showToast("No stock left."); return; }
      stockByProduct[id] -= 1;
      item.qty += 1;
    } else {
      item.qty -= 1;
      stockByProduct[id] += 1;
      if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    }
    saveCart();
    renderProducts();
    renderCart();
  }

  function removeItem(id) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    stockByProduct[id] += item.qty;
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderProducts();
    renderCart();
  }

  // ---------- Cart drawer ----------
  function openCart() { cartDrawer.classList.add("open"); cartOverlay.classList.add("open"); }
  function closeCart() { cartDrawer.classList.remove("open"); cartOverlay.classList.remove("open"); }

  // ---------- Product modal ----------
  function openProductModal(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    modalProductId = id;
    const stock = stockByProduct[p.id];
    const soldOut = stock <= 0;
    modalTitle.textContent = p.name;
    modalImg.src = p.image;
    modalImg.alt = p.name;
    modalCat.textContent = p.category;
    modalRating.innerHTML = `<i class="bi bi-star-fill"></i> ${p.rating.toFixed(1)} <span class="muted">/ 5</span>`;
    modalDesc.textContent = p.description;
    modalPrice.textContent = fmt(p.price);
    modalStock.textContent = soldOut ? "Sold Out" : `Only ${stock} left`;
    modalStock.className = "stock-text " + stockClass(p.id);
    modalAddBtn.textContent = soldOut ? "Sold Out" : "Add to Cart";
    modalAddBtn.disabled = soldOut;
    productModal.show();
  }

  // ---------- Countdown ----------
  function tickCountdown() {
    const target = DROP_LAUNCH_DATE;
    const now = Date.now();
    let diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000); diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
    const mins = Math.floor(diff / 60000); diff -= mins * 60000;
    const secs = Math.floor(diff / 1000);
    document.getElementById("cdDays").textContent = String(days).padStart(2, "0");
    document.getElementById("cdHours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cdMins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cdSecs").textContent = String(secs).padStart(2, "0");
  }

  // ---------- Event delegation ----------
  grid.addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = parseInt(btn.dataset.id, 10);
    const action = btn.dataset.action;
    if (action === "add") addToCart(id);
    else if (action === "view") openProductModal(id);
  });

  cartBody.addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const id = parseInt(btn.dataset.id, 10);
    const action = btn.dataset.action;
    if (action === "inc") changeQty(id, 1);
    else if (action === "dec") changeQty(id, -1);
    else if (action === "remove") removeItem(id);
  });

  modalAddBtn.addEventListener("click", () => {
    if (modalProductId != null) {
      addToCart(modalProductId);
      const stock = stockByProduct[modalProductId];
      if (stock <= 0) {
        modalAddBtn.textContent = "Sold Out";
        modalAddBtn.disabled = true;
        modalStock.textContent = "Sold Out";
        modalStock.className = "stock-text stock-out";
      } else {
        modalStock.textContent = `Only ${stock} left`;
      }
    }
  });

  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) { showToast("Your cart is empty."); return; }
    closeCart();
    document.getElementById("checkout").scrollIntoView({ behavior: "smooth" });
  });

  // Filters
  searchInput.addEventListener("input", renderProducts);
  categoryFilter.addEventListener("change", renderProducts);
  priceRange.addEventListener("input", () => { priceValue.textContent = "$" + priceRange.value; renderProducts(); });
  clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "all";
    priceRange.value = 300;
    priceValue.textContent = "$300";
    renderProducts();
  });

  // Checkout form (Bootstrap native validation)
  checkoutForm.addEventListener("submit", e => {
    e.preventDefault();
    if (!checkoutForm.checkValidity()) {
      checkoutForm.classList.add("was-validated");
      return;
    }
    // Valid submission: clear cart
    cart.forEach(i => { /* stock already deducted at add-time */ });
    cart = [];
    saveCart();
    renderCart();
    checkoutForm.reset();
    checkoutForm.classList.remove("was-validated");
    showToast("Order placed! Confirmation sent to your email.");
  });

  // ---------- Init ----------
  buildCategoryOptions();
  renderProducts();
  renderCart();
  tickCountdown();
  setInterval(tickCountdown, 1000);
})();