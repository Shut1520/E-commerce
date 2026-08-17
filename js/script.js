const API_BASE = '/api';

// ─── API HELPERS ───
async function api(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
}

// ─── AUTH ───
async function login(email, password) {
  const data = await api('/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password })
  });
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data.user;
}

async function register(nom, prenom, email, password) {
  const data = await api('/auth/register', {
    method: 'POST', body: JSON.stringify({ nom, prenom, email, password })
  });
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data.user;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/connexion.html';
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function isLoggedIn() {
  return !!localStorage.getItem('token');
}

// ─── CART ───
let cartItems = [];

async function fetchCart() {
  if (!isLoggedIn()) { cartItems = []; renderCart(); return; }
  try {
    cartItems = await api('/panier');
  } catch { cartItems = []; }
  renderCart();
  updateCartBadge();
}

async function addToCart(productId, quantite = 1, taille = '', couleur = '') {
  if (!isLoggedIn()) { window.location.href = '/connexion.html'; return; }
  await api('/panier', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, quantite, taille, couleur })
  });
  await fetchCart();
}

async function removeFromCart(itemId) {
  await api(`/panier/${itemId}`, { method: 'DELETE' });
  await fetchCart();
}

async function updateQty(itemId, delta) {
  const item = cartItems.find(i => i.id === itemId);
  if (!item) return;
  const newQty = Math.max(1, item.quantite + delta);
  await api(`/panier/${itemId}`, {
    method: 'PUT', body: JSON.stringify({ quantite: newQty })
  });
  await fetchCart();
}

function updateCartBadge() {
  const count = cartItems.reduce((s, i) => s + i.quantite, 0);
  document.querySelectorAll('.cart-badge').forEach(b => b.textContent = count);
}

function renderCart() {
  const container = document.querySelector('.cart-items');
  const summary = document.querySelector('.cart-summary-details');
  const empty = document.querySelector('.cart-empty');

  if (!container) return;

  if (cartItems.length === 0) {
    if (empty) empty.style.display = 'block';
    if (container) container.innerHTML = '';
    if (summary) summary.innerHTML = '';
    if (document.querySelector('.cart-layout')) {
      document.querySelector('.cart-layout').style.display = 'none';
    }
    return;
  }

  if (empty) empty.style.display = 'none';
  if (document.querySelector('.cart-layout')) {
    document.querySelector('.cart-layout').style.display = 'grid';
  }

  container.innerHTML = cartItems.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.image_url || '📦'}</div>
      <div class="cart-item-info">
        <h4>${item.nom}</h4>
        <p class="variant">${[item.taille, item.couleur].filter(Boolean).join(' / ')}</p>
        <p class="cart-item-price">${item.prix.toFixed(2)} €</p>
        <div class="cart-item-actions">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
          <span class="qty">${item.quantite}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
          <button class="remove-btn" onclick="removeFromCart(${item.id})">Supprimer</button>
        </div>
      </div>
      <div style="font-weight:600;white-space:nowrap">${(item.prix * item.quantite).toFixed(2)} €</div>
    </div>
  `).join('');

  if (summary) {
    const subtotal = cartItems.reduce((s, i) => s + i.prix * i.quantite, 0);
    const shipping = subtotal >= 50 ? 0 : 4.90;
    summary.innerHTML = `
      <div class="summary-row"><span>Sous-total</span><span>${subtotal.toFixed(2)} €</span></div>
      <div class="summary-row"><span>Livraison</span><span>${shipping === 0 ? 'Gratuite' : shipping.toFixed(2) + ' €'}</span></div>
      <div class="summary-row total"><span>Total</span><span>${(subtotal + shipping).toFixed(2)} €</span></div>
    `;
  }
}

// ─── PRODUCTS ───
async function loadCatalogue() {
  const grid = document.querySelector('.product-grid');
  if (!grid) return;

  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (cat) {
    document.querySelectorAll('.filter-option input').forEach(cb => cb.checked = false);
    const labels = document.querySelectorAll('.filter-option');
    labels.forEach(l => {
      if (l.textContent.toLowerCase().includes(cat)) l.querySelector('input').checked = true;
    });
  }

  try {
    let url = '/produits';
    const search = params.get('search');
    const sort = params.get('sort');
    if (search) url += `?search=${search}`;
    if (sort) url += `${search ? '&' : '?'}sort=${sort}`;
    const produits = await api(url);

    grid.innerHTML = produits.map(p => `
      <div class="product-card" onclick="location.href='/produit.html?id=${p.id}'">
        <div class="product-img">${p.image_url || '📦'}</div>
        <div class="product-info">
          <p class="category-tag">${p.categorie}</p>
          <h3>${p.nom}</h3>
          <p class="price">${p.prix.toFixed(2)} €</p>
        </div>
      </div>
    `).join('');

    const count = document.querySelector('.result-count');
    if (count) count.textContent = `${produits.length} résultats`;
  } catch (e) {
    console.error('Erreur chargement catalogue:', e);
  }
}

async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return;

  try {
    const p = await api(`/produits/${id}`);

    document.title = `${p.nom} - StyleShop`;

    const breadcrumb = document.querySelector('.breadcrumb');
    if (breadcrumb) {
      const last = breadcrumb.querySelector('span:last-child');
      if (last) last.textContent = p.nom;
    }

    const img = document.querySelector('.product-gallery .main-img');
    if (img) img.textContent = p.image_url || '📦';

    document.querySelector('.product-info-detail h1').textContent = p.nom;
    document.querySelector('.price-large').textContent = `${p.prix.toFixed(2)} €`;
    document.querySelector('.product-description').textContent = p.description;

    const addBtn = document.querySelector('.product-actions .btn-primary');
    if (addBtn) {
      addBtn.onclick = () => addToCart(p.id, getSelectedQty(), getSelectedTaille(), getSelectedCouleur());
    }
    const buyBtn = document.querySelector('.product-actions .btn-secondary');
    if (buyBtn) {
      buyBtn.onclick = async () => {
        await addToCart(p.id, getSelectedQty(), getSelectedTaille(), getSelectedCouleur());
        window.location.href = '/panier.html';
      };
    }
  } catch (e) {
    console.error('Erreur chargement produit:', e);
  }
}

function getSelectedTaille() {
  const active = document.querySelector('.variant-btn.active');
  return active ? active.textContent : '';
}

function getSelectedCouleur() {
  const active = document.querySelector('.color-swatch.active');
  return active ? active.style.backgroundColor : '';
}

function getSelectedQty() {
  const input = document.querySelector('.quantity-selector input');
  return input ? parseInt(input.value) || 1 : 1;
}

// ─── ORDERS ───
async function loadOrders() {
  const tbody = document.querySelector('.order-history tbody');
  if (!tbody) return;

  try {
    const orders = await api('/commandes');
    tbody.innerHTML = orders.map(o => {
      const statusClass = o.statut === 'livree' ? 'status-delivered'
        : o.statut === 'annulee' ? 'status-cancelled'
        : 'status-pending';
      const statusLabel = o.statut === 'en_attente' ? 'En attente'
        : o.statut === 'preparation' ? 'En préparation'
        : o.statut === 'expediee' ? 'Expédiée'
        : o.statut === 'livree' ? 'Livrée'
        : 'Annulée';
      return `
        <tr>
          <td>#${o.id}</td>
          <td>${new Date(o.date_creation).toLocaleDateString()}</td>
          <td>${o.total.toFixed(2)} €</td>
          <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
        </tr>
      `;
    }).join('');
  } catch (e) {
    console.error('Erreur chargement commandes:', e);
  }
}

async function loadAdminStats() {
  if (!document.querySelector('.kpi-grid')) return;
  try {
    const stats = await api('/commandes/admin/stats');
    const kpis = document.querySelectorAll('.kpi-card .kpi-value');
    if (kpis[0]) kpis[0].textContent = stats.total_ventes;
    if (kpis[1]) kpis[1].textContent = stats.total_commandes;
    if (kpis[2]) kpis[2].textContent = stats.total_clients;
    if (kpis[3]) kpis[3].textContent = stats.total_produits;

    const table = document.querySelector('.admin-table tbody');
    if (table && stats.commandes_recentes) {
      table.innerHTML = stats.commandes_recentes.map(o => {
        const statusClass = o.statut === 'livree' ? 'status-delivered'
          : o.statut === 'annulee' ? 'status-cancelled'
          : 'status-pending';
        const statusLabel = o.statut === 'en_attente' ? 'En attente'
          : o.statut === 'preparation' ? 'En préparation'
          : o.statut === 'expediee' ? 'Expédiée'
          : o.statut === 'livree' ? 'Livrée'
          : 'Annulée';
        return `
          <tr>
            <td>#${o.id}</td>
            <td>${o.utilisateur ? `${o.utilisateur.nom} ${o.utilisateur.prenom}` : ''}</td>
            <td>${new Date(o.date_creation).toLocaleDateString()}</td>
            <td>${o.total.toFixed(2)} €</td>
            <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
          </tr>
        `;
      }).join('');
    }
  } catch (e) {
    console.error('Erreur chargement stats:', e);
  }
}

// ─── AUTH FORMS ───
async function handleLogin(e) {
  e.preventDefault();
  const form = e.target.closest('.auth-form') || e.target;
  const email = form.querySelector('input[type="email"]').value;
  const password = form.querySelector('input[type="password"]').value;
  try {
    await login(email, password);
    window.location.href = '/compte.html';
  } catch (err) {
    alert(err.message);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const form = e.target.closest('.auth-form') || e.target;
  const inputs = form.querySelectorAll('input');
  const prenom = inputs[0].value;
  const nom = inputs[1].value;
  const email = inputs[2].value;
  const password = inputs[3].value;
  const confirm = inputs[4].value;

  if (password !== confirm) { alert('Les mots de passe ne correspondent pas'); return; }
  try {
    await register(nom, prenom, email, password);
    window.location.href = '/compte.html';
  } catch (err) {
    alert(err.message);
  }
}

// ─── MOBILE MENU ───
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
  }

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) {
    loginForm.querySelector('.btn-primary')?.addEventListener('click', handleLogin);
  }
  if (registerForm) {
    registerForm.querySelector('.btn-primary')?.addEventListener('click', handleRegister);
  }

  if (document.querySelector('.cart-items')) fetchCart();
  if (document.querySelector('.product-grid')) loadCatalogue();
  if (document.querySelector('.product-info-detail')) loadProduct();
  if (document.querySelector('.order-history tbody')) loadOrders();
  if (document.querySelector('.kpi-grid')) loadAdminStats();
});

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
  if (e.target.textContent === '−') val = Math.max(1, val - 1);
  else if (e.target.textContent === '+') val = Math.min(99, val + 1);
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
    document.querySelector('.admin-sidebar')?.classList.toggle('open');
  }
});

// ─── PASSE COMMANDE ───
document.addEventListener('click', async (e) => {
  const payBtn = e.target.closest('.checkout-layout .btn-primary');
  if (!payBtn || !payBtn.textContent.includes('Payer')) return;

  try {
    const data = await api('/commandes', { method: 'POST' });
    window.location.href = '/confirmation.html';
  } catch (err) {
    alert(err.message);
  }
});

// ─── ADMIN: CHANGER STATUT COMMANDE ───
document.addEventListener('change', async (e) => {
  const select = e.target.closest('.admin-table select');
  if (!select) return;

  const row = select.closest('tr');
  const idCell = row?.querySelector('td:first-child');
  if (!idCell) return;
  const orderId = idCell.textContent.replace('#', '');

  try {
    await api(`/commandes/${orderId}/statut`, {
      method: 'PUT', body: JSON.stringify({ statut: select.value })
    });
  } catch (err) {
    alert(err.message);
  }
});
