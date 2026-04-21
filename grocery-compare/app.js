(() => {
  const STORES = [
    { key: 'aldi',    label: 'Aldi',       cls: 'aldi' },
    { key: 'coles',   label: 'Coles',      cls: 'coles' },
    { key: 'woolies', label: 'Woolworths', cls: 'woolies' },
  ];

  // ── State ──────────────────────────────────────────────────────────
  let query    = '';
  let category = 'all';
  let sortBy   = 'name';

  // ── DOM refs ───────────────────────────────────────────────────────
  const searchInput    = document.getElementById('searchInput');
  const clearBtn       = document.getElementById('clearBtn');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortFilter     = document.getElementById('sortFilter');
  const resultsEl      = document.getElementById('results');
  const summaryEl      = document.getElementById('summary');
  const noResultsEl    = document.getElementById('noResults');
  const noResultsTerm  = document.getElementById('noResultsTerm');

  // ── Bootstrap ──────────────────────────────────────────────────────
  function init() {
    populateCategories();
    searchInput.addEventListener('input', onSearchInput);
    clearBtn.addEventListener('click', onClear);
    categoryFilter.addEventListener('change', () => { category = categoryFilter.value; render(); });
    sortFilter.addEventListener('change', () => { sortBy = sortFilter.value; render(); });
    render();
  }

  function populateCategories() {
    const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      categoryFilter.appendChild(opt);
    });
  }

  // ── Event handlers ─────────────────────────────────────────────────
  function onSearchInput() {
    query = searchInput.value.trim().toLowerCase();
    clearBtn.style.display = query ? 'flex' : 'none';
    render();
  }

  function onClear() {
    searchInput.value = '';
    query = '';
    clearBtn.style.display = 'none';
    searchInput.focus();
    render();
  }

  // ── Data helpers ───────────────────────────────────────────────────
  function minPrice(product) {
    return Math.min(...STORES.map(s => product[s.key]).filter(v => v !== null));
  }

  function maxPrice(product) {
    return Math.max(...STORES.map(s => product[s.key]).filter(v => v !== null));
  }

  function savings(product) {
    return maxPrice(product) - minPrice(product);
  }

  function filteredProducts() {
    let list = PRODUCTS;
    if (category !== 'all') list = list.filter(p => p.category === category);
    if (query) list = list.filter(p => p.name.toLowerCase().includes(query));

    list = [...list].sort((a, b) => {
      if (sortBy === 'min-price') return minPrice(a) - minPrice(b);
      if (sortBy === 'savings')   return savings(b) - savings(a);
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  // ── Rendering ──────────────────────────────────────────────────────
  function fmt(val) {
    return val === null ? '—' : `$${val.toFixed(2)}`;
  }

  function renderSummary(products) {
    if (products.length === 0) { summaryEl.innerHTML = ''; return; }

    const totalSavings = products.reduce((acc, p) => acc + savings(p), 0);
    const aldiWins     = products.filter(p => {
      const prices = STORES.map(s => p[s.key]).filter(v => v !== null);
      return p.aldi !== null && p.aldi === Math.min(...prices);
    }).length;
    const colesWins   = products.filter(p => {
      const prices = STORES.map(s => p[s.key]).filter(v => v !== null);
      return p.coles !== null && p.coles === Math.min(...prices);
    }).length;
    const wooliesWins = products.filter(p => {
      const prices = STORES.map(s => p[s.key]).filter(v => v !== null);
      return p.woolies !== null && p.woolies === Math.min(...prices);
    }).length;

    summaryEl.innerHTML = `
      <div class="stat-card">
        <span class="stat-number">${products.length}</span>
        <span class="stat-label">Products shown</span>
      </div>
      <div class="stat-card aldi-bg">
        <span class="stat-number">${aldiWins}</span>
        <span class="stat-label">Aldi cheapest</span>
      </div>
      <div class="stat-card coles-bg">
        <span class="stat-number">${colesWins}</span>
        <span class="stat-label">Coles cheapest</span>
      </div>
      <div class="stat-card woolies-bg">
        <span class="stat-number">${wooliesWins}</span>
        <span class="stat-label">Woolworths cheapest</span>
      </div>
      <div class="stat-card savings-bg">
        <span class="stat-number">$${totalSavings.toFixed(2)}</span>
        <span class="stat-label">Total potential savings</span>
      </div>
    `;
  }

  function renderCard(product) {
    const prices = STORES.map(s => product[s.key]).filter(v => v !== null);
    const min    = Math.min(...prices);
    const max    = Math.max(...prices);
    const saved  = (max - min).toFixed(2);

    const storeColumns = STORES.map(store => {
      const price = product[store.key];
      const isBest = price !== null && price === min;
      const isNA   = price === null;
      return `
        <div class="store-col ${isBest ? 'best-price' : ''} ${isNA ? 'na' : ''}">
          <span class="store-name-sm badge ${store.cls}">${store.label}</span>
          <span class="price-val">${fmt(price)}</span>
          ${isBest ? '<span class="best-tag">Lowest</span>' : ''}
        </div>`;
    }).join('');

    return `
      <article class="product-card" data-id="${product.id}">
        <div class="product-header">
          <div>
            <span class="category-tag">${product.category}</span>
            <h3 class="product-name">${product.name}</h3>
            <span class="product-unit">${product.unit}</span>
          </div>
          ${+saved > 0 ? `<div class="savings-badge">Save $${saved}</div>` : ''}
        </div>
        <div class="store-prices">
          ${storeColumns}
        </div>
      </article>`;
  }

  function render() {
    const products = filteredProducts();

    renderSummary(products);

    if (products.length === 0) {
      resultsEl.innerHTML = '';
      noResultsEl.classList.remove('hidden');
      noResultsTerm.textContent = searchInput.value;
      return;
    }

    noResultsEl.classList.add('hidden');
    resultsEl.innerHTML = products.map(renderCard).join('');
  }

  init();
})();
