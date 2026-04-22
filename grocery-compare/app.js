(() => {
  const STORES = [
    { key: 'aldi',    label: 'Aldi',       cls: 'aldi' },
    { key: 'coles',   label: 'Coles',      cls: 'coles' },
    { key: 'woolies', label: 'Woolworths', cls: 'woolies' },
  ];

  const LS_KEY = 'groceryList_v1';

  // ── State ──────────────────────────────────────────────────────────
  let query    = '';
  let category = 'all';
  let sortBy   = 'name';
  let list     = loadList();   // { [id]: qty }
  let drawerOpen = false;

  // ── DOM refs ───────────────────────────────────────────────────────
  const searchInput    = document.getElementById('searchInput');
  const clearBtn       = document.getElementById('clearBtn');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortFilter     = document.getElementById('sortFilter');
  const resultsEl      = document.getElementById('results');
  const summaryEl      = document.getElementById('summary');
  const noResultsEl    = document.getElementById('noResults');
  const noResultsTerm  = document.getElementById('noResultsTerm');
  const listBar        = document.getElementById('listBar');
  const listBarBtn     = document.getElementById('listBarBtn');
  const listBarLabel   = document.getElementById('listBarLabel');
  const listBarArrow   = document.getElementById('listBarArrow');
  const listOverlay    = document.getElementById('listOverlay');
  const listDrawer     = document.getElementById('listDrawer');
  const drawerClose    = document.getElementById('drawerClose');
  const clearListBtn   = document.getElementById('clearListBtn');
  const drawerBody     = document.getElementById('drawerBody');
  const drawerFooter   = document.getElementById('drawerFooter');

  // ── LocalStorage helpers ───────────────────────────────────────────
  function loadList() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
    catch { return {}; }
  }
  function saveList() {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }
  function listCount() {
    return Object.values(list).reduce((a, b) => a + b, 0);
  }
  function listItems() {
    return Object.entries(list)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ product: PRODUCTS.find(p => p.id === +id), qty }))
      .filter(({ product }) => !!product);
  }

  // ── Bootstrap ──────────────────────────────────────────────────────
  function init() {
    populateCategories();
    searchInput.addEventListener('input', onSearchInput);
    clearBtn.addEventListener('click', onClear);
    categoryFilter.addEventListener('change', () => { category = categoryFilter.value; render(); });
    sortFilter.addEventListener('change', () => { sortBy = sortFilter.value; render(); });
    listBarBtn.addEventListener('click', toggleDrawer);
    listOverlay.addEventListener('click', closeDrawer);
    drawerClose.addEventListener('click', closeDrawer);
    clearListBtn.addEventListener('click', () => { list = {}; saveList(); renderList(); render(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
    render();
    renderListBar();
  }

  function populateCategories() {
    const cats = [...new Set(PRODUCTS.map(p => p.category))].sort();
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c; opt.textContent = c;
      categoryFilter.appendChild(opt);
    });
  }

  // ── Search / filter handlers ───────────────────────────────────────
  function onSearchInput() {
    query = searchInput.value.trim().toLowerCase();
    clearBtn.style.display = query ? 'flex' : 'none';
    render();
  }
  function onClear() {
    searchInput.value = ''; query = '';
    clearBtn.style.display = 'none';
    searchInput.focus(); render();
  }

  // ── Price helpers ──────────────────────────────────────────────────
  function prices(p) { return STORES.map(s => p[s.key]).filter(v => v !== null); }
  function minPrice(p) { return Math.min(...prices(p)); }
  function maxPrice(p) { return Math.max(...prices(p)); }
  function savings(p)  { return maxPrice(p) - minPrice(p); }
  function fmt(val)    { return val === null ? '—' : `$${val.toFixed(2)}`; }

  // ── Filtered + sorted product list ────────────────────────────────
  function filteredProducts() {
    let items = PRODUCTS;
    if (category !== 'all') items = items.filter(p => p.category === category);
    if (query) items = items.filter(p => p.name.toLowerCase().includes(query));
    return [...items].sort((a, b) => {
      if (sortBy === 'min-price') return minPrice(a) - minPrice(b);
      if (sortBy === 'savings')   return savings(b) - savings(a);
      return a.name.localeCompare(b.name);
    });
  }

  // ── Summary bar ────────────────────────────────────────────────────
  function renderSummary(products) {
    if (!products.length) { summaryEl.innerHTML = ''; return; }
    const wins = { aldi: 0, coles: 0, woolies: 0 };
    products.forEach(p => {
      const mn = minPrice(p);
      STORES.forEach(s => { if (p[s.key] === mn) wins[s.key]++; });
    });
    const totalSaved = products.reduce((a, p) => a + savings(p), 0);
    summaryEl.innerHTML = `
      <div class="stat-card">
        <span class="stat-number">${products.length}</span>
        <span class="stat-label">Products shown</span>
      </div>
      <div class="stat-card aldi-bg">
        <span class="stat-number">${wins.aldi}</span>
        <span class="stat-label">Aldi cheapest</span>
      </div>
      <div class="stat-card coles-bg">
        <span class="stat-number">${wins.coles}</span>
        <span class="stat-label">Coles cheapest</span>
      </div>
      <div class="stat-card woolies-bg">
        <span class="stat-number">${wins.woolies}</span>
        <span class="stat-label">Woolworths cheapest</span>
      </div>
      <div class="stat-card savings-bg">
        <span class="stat-number">$${totalSaved.toFixed(2)}</span>
        <span class="stat-label">Total potential savings</span>
      </div>`;
  }

  // ── Product card ───────────────────────────────────────────────────
  function renderCard(p) {
    const mn    = minPrice(p);
    const mx    = maxPrice(p);
    const saved = (mx - mn).toFixed(2);
    const qty   = list[p.id] || 0;
    const inList = qty > 0;

    const storeCols = STORES.map(s => {
      const price  = p[s.key];
      const isBest = price !== null && price === mn;
      return `
        <div class="store-col ${isBest ? 'best-price' : ''} ${price === null ? 'na' : ''}">
          <span class="store-name-sm badge ${s.cls}">${s.label}</span>
          <span class="price-val">${fmt(price)}</span>
          ${isBest ? '<span class="best-tag">Lowest</span>' : ''}
        </div>`;
    }).join('');

    const listControl = inList
      ? `<div class="qty-control" data-id="${p.id}">
           <button class="qty-btn" data-action="dec">−</button>
           <span class="qty-num">${qty}</span>
           <button class="qty-btn" data-action="inc">+</button>
         </div>`
      : `<button class="add-btn" data-id="${p.id}">+ Add</button>`;

    return `
      <article class="product-card ${inList ? 'in-list' : ''}" data-id="${p.id}">
        <div class="product-header">
          <div>
            <span class="category-tag">${p.category}</span>
            <h3 class="product-name">${p.name}</h3>
            <span class="product-unit">${p.unit}</span>
          </div>
          <div class="card-actions">
            ${+saved > 0 ? `<div class="savings-badge">Save $${saved}</div>` : ''}
            ${listControl}
          </div>
        </div>
        <div class="store-prices">${storeCols}</div>
      </article>`;
  }

  function render() {
    const products = filteredProducts();
    renderSummary(products);
    if (!products.length) {
      resultsEl.innerHTML = '';
      noResultsEl.classList.remove('hidden');
      noResultsTerm.textContent = searchInput.value;
      return;
    }
    noResultsEl.classList.add('hidden');
    resultsEl.innerHTML = products.map(renderCard).join('');
    attachCardListeners();
  }

  // ── Card event delegation ──────────────────────────────────────────
  function attachCardListeners() {
    resultsEl.addEventListener('click', onCardClick, { once: true });
  }
  function onCardClick(e) {
    const addBtn = e.target.closest('.add-btn');
    const qtyBtn = e.target.closest('.qty-btn');
    if (addBtn) {
      const id = +addBtn.dataset.id;
      list[id] = 1;
      saveList(); renderListBar(); renderList(); render();
    } else if (qtyBtn) {
      const control = qtyBtn.closest('.qty-control');
      const id = +control.dataset.id;
      const delta = qtyBtn.dataset.action === 'inc' ? 1 : -1;
      list[id] = Math.max(0, (list[id] || 0) + delta);
      if (list[id] === 0) delete list[id];
      saveList(); renderListBar(); renderList(); render();
    } else {
      // re-attach for next click (once:true consumed)
      attachCardListeners();
    }
  }

  // ── List bar (sticky bottom) ───────────────────────────────────────
  function renderListBar() {
    const count = listCount();
    if (count === 0) {
      listBar.classList.add('hidden');
      if (drawerOpen) closeDrawer();
    } else {
      listBar.classList.remove('hidden');
      listBarLabel.textContent = `My List (${count} item${count !== 1 ? 's' : ''})`;
    }
  }

  // ── Drawer ─────────────────────────────────────────────────────────
  function toggleDrawer() {
    drawerOpen ? closeDrawer() : openDrawer();
  }
  function openDrawer() {
    drawerOpen = true;
    listDrawer.classList.remove('hidden');
    listOverlay.classList.remove('hidden');
    listBarArrow.textContent = '▼';
    renderList();
  }
  function closeDrawer() {
    drawerOpen = false;
    listDrawer.classList.add('hidden');
    listOverlay.classList.add('hidden');
    listBarArrow.textContent = '▲';
  }

  // ── Drawer contents ────────────────────────────────────────────────
  function renderList() {
    const items = listItems();
    if (!items.length) {
      drawerBody.innerHTML = '<p class="drawer-empty">Your list is empty. Tap "+ Add" on any product.</p>';
      drawerFooter.innerHTML = '';
      return;
    }

    // Item rows
    drawerBody.innerHTML = items.map(({ product: p, qty }) => {
      const mn = minPrice(p);
      const storePills = STORES.map(s => {
        const price = p[s.key];
        const isBest = price !== null && price === mn;
        const lineTotal = price !== null ? `$${(price * qty).toFixed(2)}` : '—';
        return `<span class="drawer-store ${isBest ? 'best-price' : ''} ${price === null ? 'na' : ''}">
          <span class="badge ${s.cls}">${s.label}</span>
          <span>${fmt(price)}${qty > 1 ? ` × ${qty} = ${lineTotal}` : ''}</span>
        </span>`;
      }).join('');

      return `
        <div class="drawer-item" data-id="${p.id}">
          <div class="drawer-item-top">
            <div>
              <span class="drawer-item-name">${p.name}</span>
              <span class="drawer-item-unit">${p.unit}</span>
            </div>
            <div class="qty-control" data-id="${p.id}">
              <button class="qty-btn" data-action="dec">−</button>
              <span class="qty-num">${qty}</span>
              <button class="qty-btn" data-action="inc">+</button>
            </div>
          </div>
          <div class="drawer-store-row">${storePills}</div>
        </div>`;
    }).join('');

    // Per-store totals
    const totals = {};
    STORES.forEach(s => {
      totals[s.key] = items.reduce((acc, { product: p, qty }) => {
        return p[s.key] !== null ? acc + p[s.key] * qty : acc;
      }, 0);
    });

    const sorted = [...STORES].sort((a, b) => totals[a.key] - totals[b.key]);
    const cheapest = sorted[0];
    const priciest = sorted[sorted.length - 1];
    const saving   = (totals[priciest.key] - totals[cheapest.key]).toFixed(2);

    const totalRows = sorted.map((s, i) => `
      <div class="total-row ${i === 0 ? 'best-total' : ''}">
        <span class="badge ${s.cls}">${s.label}</span>
        <span class="total-amount">$${totals[s.key].toFixed(2)}</span>
        ${i === 0 ? '<span class="cheapest-tag">Cheapest</span>' : ''}
      </div>`).join('');

    drawerFooter.innerHTML = `
      <div class="totals-block">
        <h4>Basket totals</h4>
        ${totalRows}
      </div>
      ${+saving > 0 ? `
      <div class="saving-callout">
        Shop at <strong>${cheapest.label}</strong> and save
        <strong>$${saving}</strong> vs ${priciest.label}
      </div>` : ''}`;

    // Attach drawer qty listeners
    drawerBody.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const control = btn.closest('.qty-control');
        const id      = +control.dataset.id;
        const delta   = btn.dataset.action === 'inc' ? 1 : -1;
        list[id] = Math.max(0, (list[id] || 0) + delta);
        if (list[id] === 0) delete list[id];
        saveList(); renderListBar(); renderList(); render();
      });
    });
  }

  init();
})();
