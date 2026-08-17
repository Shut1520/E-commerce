const API_BASE = '/api';

// ─── HELPERS ───
function escHtml(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

// ─── API HELPERS ───
async function api(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${url}`, { ...options, headers, credentials: 'same-origin' });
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
  api('/auth/logout', { method: 'POST' }).catch(() => {});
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
      <div class="cart-item-img">${item.image_url ? `<img src="${escHtml(item.image_url)}" alt="${escHtml(item.nom)}">` : '<i data-lucide="package"></i>'}</div>
      <div class="cart-item-info">
        <h4>${escHtml(item.nom)}</h4>
        <p class="variant">${escHtml([item.taille, item.couleur].filter(Boolean).join(' / '))}</p>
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

  if (typeof lucide !== 'undefined') lucide.createIcons();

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

  const urlParams = new URLSearchParams(window.location.search);
  const cat = urlParams.get('cat');
  const categories = urlParams.get('categories');
  const search = urlParams.get('search');
  const sort = urlParams.get('sort');
  const prixMax = urlParams.get('prix_max');
  const taille = urlParams.get('taille');

  const activeCats = categories ? categories.split(',') : (cat ? [cat] : []);

  if (activeCats.length > 0) {
    document.querySelectorAll('.filter-option input').forEach(cb => cb.checked = false);
    document.querySelectorAll('.filter-option').forEach(l => {
      const text = l.textContent.toLowerCase().trim();
      if (activeCats.some(c => text.includes(c))) {
        const cb = l.querySelector('input');
        if (cb) cb.checked = true;
      }
    });
  }
  if (taille) {
    document.querySelectorAll('.filter-option').forEach(l => {
      const text = l.textContent.trim();
      if (text === taille) {
        const cb = l.querySelector('input');
        if (cb) cb.checked = true;
      }
    });
  }
  if (prixMax) {
    const slider = document.querySelector('.price-range input[type="range"]');
    if (slider) {
      slider.value = prixMax;
      const display = slider.closest('.filter-group')?.querySelector('.price-range-value');
      if (display) display.textContent = `${prixMax} €`;
    }
  }
  if (search) {
    const searchInput = document.querySelector('.catalogue-header .input, .sort-select')?.closest('.catalogue-header')?.querySelector('input');
    if (searchInput) searchInput.value = search;
  }
  if (sort) {
    const sortMap = { 'prix_croissant': 'Prix croissant', 'prix_decroissant': 'Prix décroissant', 'nouveautes': 'Nouveautés' };
    const sortSelect = document.querySelector('.sort-select');
    if (sortSelect && sortMap[sort]) sortSelect.value = sortMap[sort];
  }

  try {
    let url = '/produits';
    const queryParts = [];
    if (search) queryParts.push(`search=${encodeURIComponent(search)}`);
    if (sort) queryParts.push(`sort=${sort}`);
    if (categories) queryParts.push(`categories=${encodeURIComponent(categories)}`);
    else if (cat) queryParts.push(`categorie=${cat}`);
    if (taille) queryParts.push(`taille=${encodeURIComponent(taille)}`);
    if (prixMax) queryParts.push(`prix_max=${prixMax}`);
    if (queryParts.length) url += '?' + queryParts.join('&');
    const produits = await api(url);

    grid.innerHTML = produits.map(p => `
      <div class="product-card" onclick="location.href='/produit.html?id=${p.id}'">
        <div class="product-img">${p.image_url ? `<img src="${escHtml(p.image_url)}" alt="${escHtml(p.nom)}">` : '<i data-lucide="package"></i>'}</div>
        <div class="product-info">
          <p class="category-tag">${escHtml(p.categorie)}</p>
          <h3>${escHtml(p.nom)}</h3>
          <p class="price">${p.prix.toFixed(2)} €</p>
        </div>
      </div>
    `).join('');

    const count = document.querySelector('.result-count');
    if (count) count.textContent = `${produits.length} résultats`;

    renderActiveFilters();
    grid.style.opacity = '1';
    if (typeof lucide !== 'undefined') lucide.createIcons();
  } catch (e) {
    console.error('Erreur chargement catalogue:', e);
  }
}

function renderActiveFilters() {
  const container = document.querySelector('.active-filters');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const chips = [];

  const categories = params.get('categories');
  const cat = params.get('cat');
  if (categories) {
    categories.split(',').forEach(c => {
      const label = c.charAt(0).toUpperCase() + c.slice(1);
      chips.push({ label, param: 'categories', value: c });
    });
  } else if (cat) {
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    chips.push({ label, param: 'cat', value: cat });
  }

  const taille = params.get('taille');
  if (taille) chips.push({ label: `Taille ${taille}`, param: 'taille', value: taille });

  const prixMax = params.get('prix_max');
  if (prixMax) chips.push({ label: `Prix ≤ ${prixMax} €`, param: 'prix_max', value: prixMax });

  const search = params.get('search');
  if (search) chips.push({ label: `"${search}"`, param: 'search', value: search });

  container.innerHTML = chips.map(c => {
    const url = new URL(window.location.href);
    if (c.param === 'categories') {
      const cats = (url.searchParams.get('categories') || '').split(',').filter(v => v !== c.value);
      if (cats.length > 0) url.searchParams.set('categories', cats.join(','));
      else url.searchParams.delete('categories');
    } else {
      url.searchParams.delete(c.param);
    }
    return `<span class="active-filter-chip">${escHtml(c.label)}<button onclick="window.location.href='${url.pathname}${url.search}'">&times;</button></span>`;
  }).join('');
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
    if (img) img.innerHTML = p.image_url ? `<img src="${escHtml(p.image_url)}" alt="${escHtml(p.nom)}">` : '<i data-lucide="package"></i>';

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
    if (typeof lucide !== 'undefined') lucide.createIcons();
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
  if (!active) return '';
  const colorMap = {
    'rgb(255, 255, 255)': 'Blanc',
    'rgb(0, 0, 0)': 'Noir',
    'rgb(37, 99, 235)': 'Bleu',
    'rgb(239, 68, 68)': 'Rouge',
    'rgb(255, 255, 255)': 'Blanc',
    'rgb(16, 185, 129)': 'Vert',
    'rgb(245, 158, 11)': 'Doré',
    'rgb(139, 92, 246)': 'Violet',
  };
  return colorMap[active.style.backgroundColor] || active.style.backgroundColor;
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
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-muted-gray);padding:24px">Aucune commande</td></tr>';
      return;
    }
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

// ─── CHECKOUT (load real cart) ───
async function loadCheckout() {
  if (!isLoggedIn()) { window.location.href = '/connexion.html'; return; }

  const items = await api('/panier').catch(() => []);
  if (items.length === 0) { window.location.href = '/panier.html'; return; }

  const container = document.querySelector('.order-summary-card');
  if (!container) return;

  const itemsHtml = items.map(item => `
    <div class="order-item">
      <div class="order-item-img">${item.image_url ? `<img src="${escHtml(item.image_url)}" alt="${escHtml(item.nom)}">` : '<i data-lucide="package"></i>'}</div>
      <div class="order-item-info">
        <h4>${escHtml(item.nom)}</h4>
        <p>${escHtml([item.taille, item.couleur].filter(Boolean).join(' / '))} × ${item.quantite}</p>
      </div>
      <div class="order-item-price">${(item.prix * item.quantite).toFixed(2)} €</div>
    </div>
  `).join('');

  const subtotal = items.reduce((s, i) => s + i.prix * i.quantite, 0);
  const shipping = subtotal >= 50 ? 0 : 4.90;
  const total = subtotal + shipping;

  const summaryHtml = `
    <h2 style="font-size:1rem;margin-bottom:16px">Récapitulatif</h2>
    ${itemsHtml}
    <div style="border-top:1px solid var(--color-faint-border);padding-top:var(--spacing-16);margin-top:var(--spacing-16)">
      <div class="summary-row"><span>Sous-total</span><span>${subtotal.toFixed(2)} €</span></div>
      <div class="summary-row"><span>Livraison</span><span>${shipping === 0 ? 'Gratuite' : shipping.toFixed(2) + ' €'}</span></div>
      <div class="summary-row total"><span>Total</span><span>${total.toFixed(2)} €</span></div>
    </div>
    <button class="btn btn-primary btn-block btn-lg" style="margin-top:20px">Payer ${total.toFixed(2)} €</button>
  `;

  container.innerHTML = summaryHtml;
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// ─── CONFIRMATION (show real order ID) ───
function loadConfirmation() {
  const orderId = localStorage.getItem('lastOrderId');
  const el = document.getElementById('order-number');
  if (el && orderId) {
    el.textContent = `#${orderId}`;
    localStorage.removeItem('lastOrderId');
  }
}

// ─── ACCOUNT ───
async function loadAccount() {
  if (!isLoggedIn()) { window.location.href = '/connexion.html'; return; }

  try {
    const user = await api('/auth/me');
    const nameEl = document.querySelector('.info-card h3');
    const emailEl = document.querySelector('.info-card p:last-of-type');
    if (nameEl) nameEl.textContent = `${user.prenom} ${user.nom}`;
    if (emailEl) emailEl.textContent = user.email;

    if (user.role === 'admin') {
      const dashLink = document.getElementById('dashboard-link');
      if (dashLink) dashLink.href = '/admin/produits.html';
    }

    document.querySelector('.account-sidebar nav a.active')?.classList.remove('active');
    document.querySelector('.account-sidebar nav a')?.classList.add('active');
  } catch { window.location.href = '/connexion.html'; return; }

  try {
    const orders = await api('/commandes');
    const tbody = document.querySelector('.order-history tbody');
    if (!tbody) return;
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-muted-gray);padding:24px">Aucune commande</td></tr>';
      return;
    }
    tbody.innerHTML = orders.map(o => {
      const statusClass = o.statut === 'livree' ? 'status-delivered'
        : o.statut === 'annulee' ? 'status-cancelled' : 'status-pending';
      const statusLabel = o.statut === 'en_attente' ? 'En attente'
        : o.statut === 'preparation' ? 'En préparation'
        : o.statut === 'expediee' ? 'Expédiée'
        : o.statut === 'livree' ? 'Livrée' : 'Annulée';
      return `<tr>
        <td>#${o.id}</td>
        <td>${new Date(o.date_creation).toLocaleDateString()}</td>
        <td>${o.total.toFixed(2)} €</td>
        <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
      </tr>`;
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
            <td>${o.utilisateur ? `${escHtml(o.utilisateur.nom)} ${escHtml(o.utilisateur.prenom)}` : ''}</td>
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
  if (typeof lucide !== 'undefined') lucide.createIcons();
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

  const searchBtn = document.querySelector('.search-bar button');
  const searchInput = document.querySelector('.search-bar input');
  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      const q = searchInput.value.trim();
      if (q) window.location.href = `/catalogue.html?search=${encodeURIComponent(q)}`;
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = searchInput.value.trim();
        if (q) window.location.href = `/catalogue.html?search=${encodeURIComponent(q)}`;
      }
    });
  }

  if (document.querySelector('.cart-items')) fetchCart();
  if (document.querySelector('.cart-badge') && isLoggedIn()) {
    api('/panier').then(items => {
      cartItems = items;
      updateCartBadge();
    }).catch(() => {});
  }
  if (document.querySelector('.product-grid')) loadCatalogue();
  if (document.querySelector('.product-info-detail')) loadProduct();
  if (document.querySelector('.order-history tbody')) loadOrders();
  if (document.querySelector('.kpi-grid')) loadAdminStats();
  if (document.querySelector('.checkout-layout')) loadCheckout();
  if (document.querySelector('.confirmation-page')) loadConfirmation();
  if (document.querySelector('.account-page')) loadAccount();
  if (document.querySelector('.admin-table') && document.querySelector('.admin-main') && !document.title.includes('Commandes') && !document.title.includes('Utilisateurs')) loadAdminProducts();
  if (document.querySelector('.admin-table') && document.querySelector('.admin-main') && document.title.includes('Commandes')) loadAdminOrders();
  if (document.querySelector('.admin-table') && document.querySelector('.admin-main') && document.title.includes('Utilisateurs')) loadAdminUsers();
});

// ─── CATALOGUE FILTERS & SORT ───
document.addEventListener('change', (e) => {
  const sortSelect = e.target.closest('.sort-select');
  if (sortSelect) {
    const map = { 'Prix croissant': 'prix_croissant', 'Prix décroissant': 'prix_decroissant', 'Nouveautés': 'nouveautes' };
    const sortVal = map[sortSelect.value] || '';
    const url = new URL(window.location.href);
    if (sortVal) url.searchParams.set('sort', sortVal);
    else url.searchParams.delete('sort');
    window.location.href = url.toString();
  }
});

document.addEventListener('click', (e) => {
  const applyBtn = e.target.closest('.filter-section .btn');
  if (applyBtn && applyBtn.textContent.includes('Appliquer')) {
    const checked = Array.from(document.querySelectorAll('.filter-group input[type="checkbox"]:checked'))
      .map(cb => cb.parentElement.textContent.trim().toLowerCase())
      .filter(t => ['vêtements', 'chaussures', 'accessoires'].includes(t));
    const checkedTailles = Array.from(document.querySelectorAll('.filter-group input[type="checkbox"]:checked'))
      .map(cb => cb.parentElement.textContent.trim().trim())
      .filter(t => ['XS', 'S', 'M', 'L', 'XL'].includes(t));
    const prixMax = document.querySelector('.price-range input')?.value || 200;
    const url = new URL('/catalogue.html', window.location.origin);
    if (checked.length > 0) url.searchParams.set('categories', checked.join(','));
    if (checkedTailles.length > 0) url.searchParams.set('taille', checkedTailles[0]);
    if (parseInt(prixMax) < 200) url.searchParams.set('prix_max', prixMax);
    const search = new URLSearchParams(window.location.search).get('search');
    if (search) url.searchParams.set('search', search);
    const sort = new URLSearchParams(window.location.search).get('sort');
    if (sort) url.searchParams.set('sort', sort);
    window.location.href = url.toString();
  }
});

// ─── COUPON (placeholder) ───
document.addEventListener('click', (e) => {
  const couponBtn = e.target.closest('.coupon .btn');
  if (couponBtn) {
    const input = couponBtn.previousElementSibling;
    const code = input?.value?.trim();
    if (!code) { alert('Veuillez entrer un code promo'); return; }
    alert('Code promo non disponible pour le moment');
    input.value = '';
  }
});

// ─── PRICE SLIDER LIVE VALUE ───
document.addEventListener('input', (e) => {
  const slider = e.target.closest('.price-range input[type="range"]');
  if (slider) {
    const display = slider.closest('.filter-group')?.querySelector('.price-range-value');
    if (display) display.textContent = `${slider.value} €`;
  }
});

// ─── RESET FILTERS ───
document.addEventListener('click', (e) => {
  const resetBtn = e.target.closest('.reset-filters');
  if (resetBtn) {
    window.location.href = '/catalogue.html';
  }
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
  e.preventDefault();

  payBtn.disabled = true;
  payBtn.textContent = 'Commande en cours...';

  try {
    const data = await api('/commandes', { method: 'POST' });
    localStorage.setItem('lastOrderId', data.id);
    window.location.href = '/confirmation.html';
  } catch (err) {
    payBtn.disabled = false;
    payBtn.textContent = 'Payer';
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

// ─── ADMIN PRODUCTS ───
let editingProductId = null;

async function loadAdminProducts() {
  const tbody = document.querySelector('.admin-table tbody');
  if (!tbody) return;

  try {
    const produits = await api('/produits');
    tbody.innerHTML = produits.map(p => `
      <tr>
        <td><img src="${escHtml(p.image_url || '')}" alt="${escHtml(p.nom)}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;background:var(--color-canvas-mist)"></td>
        <td><strong>${escHtml(p.nom)}</strong></td>
        <td>${p.prix.toFixed(2)} €</td>
        <td>${p.stock}</td>
        <td>${escHtml(p.categorie)}</td>
        <td>
          <div class="admin-actions">
            <button class="btn btn-ghost btn-sm" onclick="adminEditProduct(${p.id})"><i data-lucide="pencil"></i></button>
            <button class="btn btn-ghost btn-sm" style="color:var(--color-error)" onclick="adminDeleteProduct(${p.id})"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      </tr>
    `).join('');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  } catch (e) {
    console.error('Erreur chargement produits admin:', e);
  }
}

function adminEditProduct(id) {
  api(`/produits/${id}`).then(p => {
    editingProductId = id;
    const form = document.querySelector('.admin-main .card:last-child');
    if (!form) return;
    const inputs = form.querySelectorAll('.input, textarea, select');
    if (inputs[0]) inputs[0].value = p.nom;
    if (inputs[1]) inputs[1].value = p.prix;
    if (inputs[2]) inputs[2].value = p.stock;
    const catMap = { 'vetements': 'Vêtements', 'chaussures': 'Chaussures', 'accessoires': 'Accessoires' };
    if (inputs[3]) inputs[3].value = catMap[p.categorie] || p.categorie;
    if (inputs[4]) inputs[4].value = p.description || '';
    form.scrollIntoView({ behavior: 'smooth' });
  });
}

async function adminDeleteProduct(id) {
  if (!confirm('Supprimer ce produit ?')) return;
  try {
    await api(`/produits/${id}`, { method: 'DELETE' });
    loadAdminProducts();
  } catch (err) { alert(err.message); }
}

function adminSaveProduct() {
  const form = document.querySelector('.admin-main .card:last-child');
  if (!form) return;
  const inputs = form.querySelectorAll('.input, textarea, select');
  const nom = inputs[0]?.value.trim();
  const prix = parseFloat(inputs[1]?.value);
  const stock = parseInt(inputs[2]?.value) || 0;
  const catMap = { 'Vêtements': 'vetements', 'Chaussures': 'chaussures', 'Accessoires': 'accessoires' };
  const categorie = catMap[inputs[3]?.value] || 'vetements';
  const description = inputs[4]?.value || '';

  if (!nom || isNaN(prix)) { alert('Nom et prix requis'); return; }

  const body = JSON.stringify({ nom, prix, stock, categorie, description });

  if (editingProductId) {
    api(`/produits/${editingProductId}`, { method: 'PUT', body }).then(() => {
      editingProductId = null;
      adminResetForm();
      loadAdminProducts();
    }).catch(err => alert(err.message));
  } else {
    api('/produits', { method: 'POST', body }).then(() => {
      adminResetForm();
      loadAdminProducts();
    }).catch(err => alert(err.message));
  }
}

function adminResetForm() {
  editingProductId = null;
  const form = document.querySelector('.admin-main .card:last-child');
  if (!form) return;
  form.querySelectorAll('.input, textarea').forEach(i => i.value = '');
  form.querySelectorAll('select').forEach(s => s.selectedIndex = 0);
}

// ─── ADMIN ORDERS ───
async function loadAdminOrders() {
  const tbody = document.querySelector('.admin-table tbody');
  if (!tbody) return;

  try {
    const orders = await api('/commandes');
    tbody.innerHTML = orders.map(o => {
      const statusLabel = o.statut === 'en_attente' ? 'En attente'
        : o.statut === 'preparation' ? 'En préparation'
        : o.statut === 'expediee' ? 'Expédiée'
        : o.statut === 'livree' ? 'Livrée' : 'Annulée';
      const clientName = o.utilisateur ? escHtml(`${o.utilisateur.prenom} ${o.utilisateur.nom}`) : '—';
      const itemCount = o.articles ? o.articles.length : 0;
      return `
        <tr>
          <td>#${o.id}</td>
          <td>${clientName}</td>
          <td>${new Date(o.date_creation).toLocaleDateString()}</td>
          <td>${o.total.toFixed(2)} €</td>
          <td>${itemCount}</td>
          <td>
            <select class="input" style="width:auto;padding:4px 24px 4px 8px;height:32px;font-size:0.8rem" data-order-id="${o.id}">
              <option value="en_attente" ${o.statut==='en_attente'?'selected':''}>En attente</option>
              <option value="preparation" ${o.statut==='preparation'?'selected':''}>En préparation</option>
              <option value="expediee" ${o.statut==='expediee'?'selected':''}>Expédiée</option>
              <option value="livree" ${o.statut==='livree'?'selected':''}>Livrée</option>
              <option value="annulee" ${o.statut==='annulee'?'selected':''}>Annulée</option>
            </select>
          </td>
          <td>
            <div class="admin-actions">
              <button class="btn btn-ghost btn-sm" onclick="adminViewOrder(${o.id})"><i data-lucide="eye"></i></button>
              <button class="btn btn-ghost btn-sm" style="color:var(--color-error)" onclick="adminCancelOrder(${o.id})"><i data-lucide="x"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  } catch (e) {
    console.error('Erreur chargement commandes admin:', e);
  }
}

async function adminViewOrder(id) {
  try {
    const o = await api(`/commandes/${id}`);
    const client = o.utilisateur ? `${escHtml(o.utilisateur.prenom)} ${escHtml(o.utilisateur.nom)}` : '—';
    const items = o.articles.map(a => `  - ${escHtml(a.nom)} × ${a.quantite} : ${a.total.toFixed(2)} €`).join('\n');
    alert(
      `Commande #${o.id}\n` +
      `Client: ${client}\n` +
      `Date: ${new Date(o.date_creation).toLocaleDateString()}\n` +
      `Statut: ${o.statut}\n` +
      `Articles:\n${items}\n` +
      `Total: ${o.total.toFixed(2)} €`
    );
  } catch (err) { alert(err.message); }
}

async function adminCancelOrder(id) {
  if (!confirm('Annuler cette commande ?')) return;
  try {
    await api(`/commandes/${id}/statut`, {
      method: 'PUT', body: JSON.stringify({ statut: 'annulee' })
    });
    loadAdminOrders();
  } catch (err) { alert(err.message); }
}

// ─── ADMIN USERS ───
let allUsers = [];

async function loadAdminUsers() {
  const tbody = document.querySelector('.admin-table tbody');
  if (!tbody) return;

  try {
    allUsers = await api('/auth/users');
    renderAdminUsers(allUsers);
  } catch (e) {
    console.error('Erreur chargement utilisateurs:', e);
  }
}

function renderAdminUsers(users) {
  const tbody = document.querySelector('.admin-table tbody');
  if (!tbody) return;

  if (users.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--color-muted-gray);padding:24px">Aucun utilisateur</td></tr>';
    return;
  }

  tbody.innerHTML = users.map(u => {
    const roleBadge = u.role === 'admin'
      ? '<span class="status-badge status-pending">Admin</span>'
      : '<span class="status-badge status-delivered">Client</span>';
    return `
      <tr>
        <td><strong>${escHtml(u.nom)}</strong></td>
        <td>${escHtml(u.prenom)}</td>
        <td>${escHtml(u.email)}</td>
        <td>${roleBadge}</td>
        <td>${new Date(u.date_inscription).toLocaleDateString()}</td>
      </tr>
    `;
  }).join('');

  const count = document.getElementById('user-count');
  if (count) count.textContent = `${users.length} utilisateur(s)`;
}

document.addEventListener('DOMContentLoaded', () => {
  const userSearch = document.getElementById('user-search');
  if (userSearch) {
    userSearch.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      if (!q) { renderAdminUsers(allUsers); return; }
      const filtered = allUsers.filter(u =>
        u.nom.toLowerCase().includes(q) ||
        u.prenom.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
      renderAdminUsers(filtered);
    });
  }
});
