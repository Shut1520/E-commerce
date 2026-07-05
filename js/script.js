// ─── MOBILE MENU ───
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
  }
});

// ─── CART STATE ───
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  badges.forEach(b => b.textContent = count);
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(name, price, variant, img) {
  const existing = cart.find(item => item.name === name && item.variant === variant);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, variant, img, qty: 1 });
  }
  saveCart();
  alert(`${name} ajouté au panier !`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function updateQty(index, delta) {
  const item = cart[index];
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  renderCart();
}

function renderCart() {
  const container = document.querySelector('.cart-items');
  const summary = document.querySelector('.cart-summary-details');
  const empty = document.querySelector('.cart-empty');

  if (!container) return;

  if (cart.length === 0) {
    if (empty) empty.style.display = 'block';
    if (container) container.innerHTML = '';
    if (summary) summary.innerHTML = '';
    return;
  }

  if (empty) empty.style.display = 'none';

  container.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-img">${item.img || '📦'}</div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p class="variant">${item.variant || ''}</p>
        <p class="cart-item-price">${item.price.toFixed(2)} €</p>
        <div class="cart-item-actions">
          <button class="qty-btn" onclick="updateQty(${i}, -1)">−</button>
          <span class="qty">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${i}, 1)">+</button>
          <button class="remove-btn" onclick="removeFromCart(${i})">Supprimer</button>
        </div>
      </div>
      <div style="font-weight:600;white-space:nowrap">${(item.price * item.qty).toFixed(2)} €</div>
    </div>
  `).join('');

  if (summary) {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal >= 50 ? 0 : 4.90;
    summary.innerHTML = `
      <div class="summary-row"><span>Sous-total</span><span>${subtotal.toFixed(2)} €</span></div>
      <div class="summary-row"><span>Livraison</span><span>${shipping === 0 ? 'Gratuite' : shipping.toFixed(2) + ' €'}</span></div>
      <div class="summary-row total"><span>Total</span><span>${(subtotal + shipping).toFixed(2)} €</span></div>
    `;
  }
}

updateCartBadge();

// ─── VARIANT SELECTORS ───
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.variant-btn');
  if (btn) {
    btn.parentElement.querySelectorAll('.variant-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  const swatch = e.target.closest('.color-swatch');
  if (swatch) {
    swatch.parentElement.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
    swatch.classList.add('active');
  }
});

// ─── QUANTITY ───
document.addEventListener('click', (e) => {
  const qtyGroup = e.target.closest('.quantity-selector');
  if (!qtyGroup) return;
  const input = qtyGroup.querySelector('input');
  let val = parseInt(input.value) || 1;

  if (e.target.textContent === '−') {
    val = Math.max(1, val - 1);
  } else if (e.target.textContent === '+') {
    val = Math.min(99, val + 1);
  }
  input.value = val;
});

// ─── AUTH TABS ───
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.auth-tab');
  if (!tab) return;

  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');

  document.querySelectorAll('.auth-form').forEach(f => f.style.display = 'none');
  const target = document.getElementById(tab.dataset.target);
  if (target) target.style.display = 'block';
});

// ─── PAYMENT METHOD ───
document.addEventListener('click', (e) => {
  const method = e.target.closest('.payment-method');
  if (!method) return;
  document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
  method.classList.add('active');
});

// ─── ADMIN MENU TOGGLE ───
document.addEventListener('click', (e) => {
  const adminToggle = e.target.closest('.admin-menu-toggle');
  if (adminToggle) {
    document.querySelector('.admin-sidebar').classList.toggle('open');
  }
});
