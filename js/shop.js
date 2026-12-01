/**
 * shop.js — Supplements store and cart management
 */

const SUPPLEMENTS = [
  { id:1, name:'Whey Protein',          desc:'100% Pure Whey — 2kg, Chocolate flavour',          price:3200, icon:'🥛' },
  { id:2, name:'Creatine Monohydrate',  desc:'Unflavoured 500g — boosts strength & recovery',    price:1800, icon:'⚡' },
  { id:3, name:'Pre-Workout',           desc:'High-stim formula — 300g, 30 servings',            price:2400, icon:'🔥' },
  { id:4, name:'BCAA Complex',          desc:'6:1:1 ratio, tropical flavour — 250g',             price:1500, icon:'💪' },
  { id:5, name:'Multivitamin',          desc:'Complete daily vitamins & minerals — 60 capsules', price:900,  icon:'🌿' },
  { id:6, name:'Fish Oil (Omega-3)',     desc:'EPA/DHA — 90 softgels',                            price:750,  icon:'🐟' },
  { id:7, name:'Mass Gainer',           desc:'High-calorie formula — 3kg, Vanilla',              price:4200, icon:'🏋️' },
  { id:8, name:'L-Glutamine',           desc:'Recovery & gut health — 400g powder',              price:1600, icon:'✨' },
  { id:9, name:'Casein Protein',        desc:'Slow-release protein — 2kg, Cookies & Cream',     price:3600, icon:'🌙' },
  { id:10,name:'ZMA Recovery',          desc:'Zinc, Magnesium & B6 — 90 capsules',               price:1100, icon:'💊' },
];

/* ---- Cart helpers (sessionStorage) ---- */
function getCart() {
  const raw = sessionStorage.getItem('iforge_cart');
  if (!raw) return [];
  try { return JSON.parse(raw); } catch(e) { return []; }
}

function saveCartData(cartArr) {
  sessionStorage.setItem('iforge_cart', JSON.stringify(cartArr));
}

function clearCart() {
  sessionStorage.removeItem('iforge_cart');
}

/* ---- Add item ---- */
function addToCart(id) {
  const supp = SUPPLEMENTS.find(s => s.id === id);
  if (!supp) return;
  const cart = getCart();
  const existing = cart.find(x => x.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: supp.id, name: supp.name, icon: supp.icon, price: supp.price, qty: 1 });
  }
  saveCartData(cart);
  renderCartPanel();
  updateCartBadge();

  // Brief button feedback
  const btn = document.querySelector(`[data-supp-id="${id}"]`);
  if (btn) {
    btn.textContent = 'Added ✓';
    btn.style.background = '#4ade80';
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.style.background = '';
    }, 1000);
  }
}

/* ---- Remove item ---- */
function removeFromCart(id) {
  const cart = getCart().filter(x => x.id !== id);
  saveCartData(cart);
  renderCartPanel();
  updateCartBadge();
}

/* ---- Qty change ---- */
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    saveCartData(cart.filter(x => x.id !== id));
  } else {
    saveCartData(cart);
  }
  renderCartPanel();
  updateCartBadge();
}

/* ---- Update badge on tab ---- */
function updateCartBadge() {
  const cart  = getCart();
  const total = cart.reduce((a, x) => a + x.qty, 0);
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  if (total > 0) {
    badge.style.display = 'inline';
    badge.textContent   = total;
  } else {
    badge.style.display = 'none';
  }
}

/* ---- Render supplement cards ---- */
function loadShop() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;
  grid.innerHTML = SUPPLEMENTS.map(s => `
    <div class="supp-card">
      <div class="supp-icon">${s.icon}</div>
      <div class="supp-name">${s.name}</div>
      <div class="supp-desc">${s.desc}</div>
      <div class="supp-price">৳${s.price.toLocaleString()}</div>
      <button class="supp-buy-btn" data-supp-id="${s.id}" onclick="addToCart(${s.id})">Add to Cart</button>
    </div>
  `).join('');
  renderCartPanel();
  updateCartBadge();
}

/* ---- Render cart panel ---- */
function renderCartPanel() {
  const cart       = getCart();
  const panel      = document.getElementById('cart-panel');
  const cartItems  = document.getElementById('cart-items');
  const cartTotal  = document.getElementById('cart-total-val');
  if (!panel) return;

  if (cart.length === 0) {
    panel.style.display = 'none';
    return;
  }

  panel.style.display = 'block';
  const total = cart.reduce((a, x) => a + x.price * x.qty, 0);

  cartItems.innerHTML = cart.map(x => `
    <div class="cart-item">
      <div class="cart-item-info">
        <span>${x.icon}</span>
        <span>${escHtml(x.name)}</span>
      </div>
      <div class="cart-item-right">
        <button class="action-btn" onclick="changeQty(${x.id},-1)" style="padding:3px 8px;font-size:16px">−</button>
        <span style="font-size:14px;min-width:20px;text-align:center">${x.qty}</span>
        <button class="action-btn" onclick="changeQty(${x.id},1)"  style="padding:3px 8px;font-size:16px">+</button>
        <span class="cart-item-price">৳${(x.price * x.qty).toLocaleString()}</span>
        <button class="cart-remove-btn" onclick="removeFromCart(${x.id})" title="Remove">×</button>
      </div>
    </div>
  `).join('');

  cartTotal.textContent = total.toLocaleString();
}

/* ---- Checkout ---- */
function checkout() {
  const cart = getCart();
  if (!cart.length) return;
  const total = cart.reduce((a, x) => a + x.price * x.qty, 0);

  showModal(`
    <h3>ORDER CONFIRMED 🎉</h3>
    <p style="color:var(--muted);font-size:14px;margin-bottom:16px">
      Your order has been placed successfully!
    </p>
    ${cart.map(x => `
      <div style="display:flex;justify-content:space-between;padding:7px 0;
                  border-bottom:1px solid var(--border);font-size:14px">
        <span>${x.icon} ${escHtml(x.name)} ×${x.qty}</span>
        <span>৳${(x.price * x.qty).toLocaleString()}</span>
      </div>
    `).join('')}
    <div style="text-align:right;margin-top:14px;font-size:20px;font-weight:700">
      Total: ৳${total.toLocaleString()}
    </div>
    <p style="font-size:12px;color:var(--muted);margin-top:8px">
      Your supplements will be delivered to the gym reception within 2–3 business days.
    </p>
    <div class="modal-btns">
      <button class="form-btn" onclick="closeModal();clearCart();loadShop();"
        style="padding:10px 28px;width:auto">Done</button>
    </div>
  `);
}
