/* ==========================================================================
   Keyframe Outlet — app.js
   Renders the storefront from window.CATALOG and wires every action to
   window.Prank. Nothing is sent, stored or logged anywhere.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const RICK_URL = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0&playsinline=1';
  const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const reducedMotion = () => motionQuery.matches;

  const catalog = window.CATALOG || {};
  const categories = Array.isArray(catalog.categories) ? catalog.categories : [];
  const products = (Array.isArray(catalog.products) ? catalog.products : []).filter((p) => p && p.id != null);
  const byId = new Map(products.map((p) => [String(p.id), p]));
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ESC[ch]);
  const norm = (v) => String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const safeColor = (c, fallback) => (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c.trim()) ? c.trim() : fallback);

  const fmtInt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const fmtDec = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtNum = new Intl.NumberFormat('es-ES');
  const fmtRating = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function price(v) {
    const n = Math.round(num(v) * 100) / 100;
    return (Number.isInteger(n) ? fmtInt : fmtDec).format(n);
  }
  function discount(p) {
    const old = num(p.oldPrice);
    const now = num(p.price);
    if (old <= 0 || now >= old) return 0;
    if (now <= 0) return 100;
    return Math.min(99, Math.max(1, Math.round((1 - now / old) * 100)));
  }
  // Computed "-N%" only when the catalog badge is not already a percentage.
  const offBadge = (p) => {
    const d = discount(p);
    return d && !(p.badge && /%/.test(String(p.badge))) ? d : 0;
  };
  // Joke items that used to be free: show "Gratis" as the old price.
  const oldPriceText = (p) => (num(p.oldPrice) <= 0 ? 'Gratis' : price(p.oldPrice));
  const ctaMode = (p) => (p && p.cta === 'buy' ? 'buy' : 'download');
  const ctaLabel = (p) => (ctaMode(p) === 'buy' ? 'Comprar' : 'Descargar');
  const stockText = (p) => {
    const n = Math.max(1, Math.round(num(p.stock)) || 1);
    return n === 1 ? '¡Queda 1 unidad!' : 'Quedan ' + n + ' unidades';
  };
  const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';

  function coverHTML(p) {
    // Optional own image per product: see js/custom-covers.js
    const custom = window.CUSTOM_COVERS && window.CUSTOM_COVERS[p.id];
    if (typeof custom === 'string' && /^img\/[\w.\-]+\.(jpe?g|png|webp|avif)$/i.test(custom)) {
      return '<span class="cover"><img src="' + custom + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></span>';
    }
    let svg = '';
    try {
      svg = window.Covers?.svg?.(p) || '';
    } catch (err) {
      svg = '';
    }
    if (typeof svg === 'string' && svg.indexOf('<svg') !== -1) return '<span class="cover">' + svg + '</span>';
    const c = Array.isArray(p.colors) ? p.colors : [];
    return (
      '<span class="cover cover--fallback" style="--c1:' + safeColor(c[0], '#ff3d6e') + ';--c2:' + safeColor(c[1], '#5865ff') + ';--c3:' + safeColor(c[2], '#0b0c10') + '">' +
      esc(p.name) + '</span>'
    );
  }

  /* ---------- Prank bridge ---------- */
  const PRANK_LAYERS = '.pk-overlay, .pk-rr, .ko-rr-fallback';
  const prankOpen = () => !!document.querySelector(PRANK_LAYERS);
  function fallbackRickroll() {
    // Only used if js/prank.js failed to load: minimal fullscreen overlay with the official embed.
    if (!document.body || $('.ko-rr-fallback')) return;
    const prev = document.activeElement;
    const box = document.createElement('div');
    box.className = 'ko-rr-fallback';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Has sido rickrolleado');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#000';
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;padding:10px 16px;background:#14161d;color:#f2f3f7;font-weight:700';
    const msg = document.createElement('span');
    msg.textContent = 'Has sido rickrolleado. Nada era real.';
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'btn btn--ghost';
    back.textContent = 'Volver a la tienda';
    const frame = document.createElement('iframe');
    frame.src = RICK_URL;
    frame.title = 'Vídeo del rickroll';
    frame.setAttribute('allow', 'autoplay; encrypted-media; fullscreen');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); shut(); } };
    function shut() {
      document.removeEventListener('keydown', onKey, true);
      frame.src = 'about:blank';
      box.remove();
      if (prev && document.contains(prev) && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
    }
    back.addEventListener('click', shut);
    document.addEventListener('keydown', onKey, true);
    bar.append(msg, back);
    box.append(bar, frame);
    document.body.appendChild(box);
    back.focus({ preventScroll: true });
  }
  function closeDialogs() {
    // Handing over to a prank layer: the dialog "close" handler must not pull focus back.
    lastTrigger = null;
    $$('dialog[open]').forEach((d) => {
      if (d.id === 'quickview' || d.id === 'cart-drawer') d.close();
    });
  }
  function startPrank(product, mode) {
    closeDialogs();
    if (typeof window.Prank?.start === 'function') window.Prank.start(product || null, mode);
    else fallbackRickroll();
  }
  function rickroll(reason) {
    closeDialogs();
    if (typeof window.Prank?.rickroll === 'function') window.Prank.rickroll(reason);
    else fallbackRickroll();
  }
  function openWheel() {
    closeDialogs();
    if (typeof window.Prank?.openWheel === 'function') window.Prank.openWheel();
    else fallbackRickroll();
  }

  function announce(msg) {
    const el = $('#sr-status');
    if (!el) return;
    el.textContent = '';
    window.setTimeout(() => { el.textContent = msg; }, 40);
  }

  /* ---------- State ---------- */
  const state = { category: 'all', query: '', sort: 'featured' };
  const cart = new Map(); // id -> qty (memory only)

  /* ---------- Category nav + chips ---------- */
  function categoryButtons(cls, withCount) {
    const counts = new Map();
    products.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
    const all = [{ id: 'all', name: 'Todo', emoji: '' }].concat(categories);
    return all
      .map((c) => {
        const n = c.id === 'all' ? products.length : counts.get(c.id) || 0;
        const pressed = state.category === c.id ? 'true' : 'false';
        return (
          '<button type="button" class="' + cls + '" data-cat="' + esc(c.id) + '" aria-pressed="' + pressed + '">' +
          (withCount && c.emoji ? '<span aria-hidden="true">' + esc(c.emoji) + '</span>' : '') +
          '<span>' + esc(c.name) + '</span>' +
          (withCount ? '<span class="chip__n">' + n + '</span>' : '') +
          '</button>'
        );
      })
      .join('');
  }
  function renderCategories() {
    const chips = $('#category-chips');
    const nav = $('#category-nav');
    const foot = $('#footer-cats');
    if (chips) chips.innerHTML = categoryButtons('chip', true);
    if (nav) nav.innerHTML = categoryButtons('cat-nav__link', false);
    if (foot) {
      foot.innerHTML = categories
        .map((c) => '<li><button type="button" class="footer__link" data-cat="' + esc(c.id) + '" data-scroll>' + esc(c.name) + '</button></li>')
        .join('');
    }
  }
  function setCategory(id, scroll) {
    state.category = id === 'all' || catName.has(id) ? id : 'all';
    $$('[data-cat][aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === state.category ? 'true' : 'false'));
    renderGrid();
    if (scroll) scrollToCatalog();
  }
  function scrollToCatalog() {
    $('#catalogo')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- Grid ---------- */
  function filtered() {
    const q = norm(state.query).trim();
    const terms = q ? q.split(/\s+/) : [];
    let list = products.filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (!terms.length) return true;
      const hay = norm([p.name, p.subtitle, p.description, catName.get(p.category), p.badge].join(' '));
      return terms.every((t) => hay.indexOf(t) !== -1);
    });
    const sorters = {
      discount: (a, b) => discount(b) - discount(a) || num(a.price) - num(b.price),
      'price-asc': (a, b) => num(a.price) - num(b.price),
      rating: (a, b) => num(b.rating) - num(a.rating) || num(b.reviews) - num(a.reviews)
    };
    if (sorters[state.sort]) list = list.slice().sort(sorters[state.sort]);
    else list = list.slice().sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return list;
  }

  function cardHTML(p, i) {
    const off = offBadge(p);
    const rating = Math.min(5, Math.max(0, num(p.rating) || 5));
    const c1 = safeColor(Array.isArray(p.colors) ? p.colors[0] : '', '#ff3d6e');
    const free = num(p.price) <= 0;
    return (
      '<article class="card" data-id="' + esc(p.id) + '" style="--i:' + i + ';--c1:' + c1 + '">' +
        '<button type="button" class="card__media" data-action="view" aria-label="Ver detalles de ' + esc(p.name) + '">' +
          coverHTML(p) +
          (p.badge ? '<span class="badge badge--hot">' + esc(p.badge) + '</span>' : '') +
          (off ? '<span class="badge badge--off">-' + off + '%</span>' : '') +
          '<span class="card__peek" aria-hidden="true">Vista rápida</span>' +
        '</button>' +
        '<div class="card__body">' +
          '<p class="card__cat">' + esc(catName.get(p.category) || 'Oferta') + '</p>' +
          '<h3 class="card__title">' + esc(p.name) + '</h3>' +
          (p.subtitle ? '<p class="card__sub">' + esc(p.subtitle) + '</p>' : '') +
          '<p class="rating"><span class="stars" style="--rating:' + rating + '" aria-hidden="true"></span>' +
            '<span class="sr-only">Valoración ' + fmtRating.format(rating) + ' de 5.</span>' +
            '<span class="rating__num" aria-hidden="true">' + fmtRating.format(rating) + '</span>' +
            '<span>(' + fmtNum.format(Math.round(num(p.reviews))) + ')</span></p>' +
          '<p class="price">' +
            '<s class="price__old"><span class="sr-only">Antes </span>' + oldPriceText(p) + '</s>' +
            '<strong class="price__new' + (free ? ' is-free' : '') + '"><span class="sr-only">Ahora </span>' + price(p.price) + '</strong>' +
          '</p>' +
          '<p class="stock"><span class="stock__dot" aria-hidden="true"></span>' + stockText(p) + '</p>' +
          '<div class="card__actions">' +
            '<button type="button" class="btn btn--primary btn--sm" data-action="cta" aria-label="' + ctaLabel(p) + ' ' + esc(p.name) + '">' + ctaLabel(p) + '</button>' +
            '<button type="button" class="btn btn--icon" data-action="add" aria-label="Añadir ' + esc(p.name) + ' al carrito">' + icon('i-cart-plus') + '</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderGrid() {
    const grid = $('#product-grid');
    if (!grid) return;
    const list = filtered();
    grid.innerHTML = list.map(cardHTML).join('');
    const empty = $('#empty-state');
    if (empty) empty.hidden = list.length > 0;
    const emptyText = $('#empty-text');
    if (emptyText && !products.length) emptyText.textContent = 'El catálogo se ha ido a por tabaco. Vuelve en un rato.';
    const count = $('#results-count');
    if (count) count.textContent = list.length === 1 ? '1 chollo' : list.length + ' chollos';
    bindTilt(grid);
  }

  function bindTilt(grid) {
    if (reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.card', grid).forEach((card) => {
      let raf = 0;
      card.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          card.classList.add('is-tilting');
          card.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        });
      });
      card.addEventListener('pointerleave', () => {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Hero ---------- */
  function featuredProduct() {
    return (
      products.find((p) => /zbrush/i.test(String(p.id) + ' ' + p.name)) ||
      products.find((p) => p.featured && p.category === 'software') ||
      products.find((p) => p.featured) ||
      products[0] ||
      null
    );
  }
  function renderHero() {
    const box = $('#hero-deal');
    const p = featuredProduct();
    const label = $('#hero-cta-label');
    if (!box) return;
    if (!p) {
      box.hidden = true;
      if (label) label.textContent = 'Ver la sorpresa';
      return;
    }
    if (label) label.textContent = ctaLabel(p) + ' ' + p.name + ' por ' + price(p.price);
    const d = offBadge(p);
    box.innerHTML =
      '<article class="deal" data-id="' + esc(p.id) + '">' +
        '<span class="deal__tag">Oferta del siglo</span>' +
        '<div class="deal__cover">' + coverHTML(p) + '</div>' +
        '<div>' +
          '<p class="deal__kicker">Destacado' + (d ? ' · -' + d + '%' : '') + '</p>' +
          '<h2 class="deal__name">' + esc(p.name) + '</h2>' +
          (p.subtitle ? '<p class="deal__sub">' + esc(p.subtitle) + '</p>' : '') +
          '<p class="deal__price">' +
            '<strong class="deal__new"><span class="sr-only">Ahora </span>' + price(p.price) + '</strong>' +
            '<s class="deal__old"><span class="sr-only">Antes </span>' + oldPriceText(p) + '</s>' +
          '</p>' +
        '</div>' +
        '<div class="deal__meta">' +
          '<span class="viewers">' + icon('i-eye') + '<span><b data-viewers="347">347</b> personas viendo esto</span></span>' +
          '<span class="stock"><span class="stock__dot" aria-hidden="true"></span>' + stockText(p) + '</span>' +
        '</div>' +
        '<div class="deal__actions">' +
          '<button type="button" class="btn btn--primary" data-hero-cta>' + icon(ctaMode(p) === 'buy' ? 'i-cart' : 'i-download') + ctaLabel(p) + ' ahora</button>' +
          '<button type="button" class="btn btn--ghost" data-hero-view>Detalles</button>' +
        '</div>' +
      '</article>';
  }

  /* ---------- Portfolio promo ---------- */
  function portfolioProduct() {
    return (
      products.find((p) => p.motif === 'portfolio') ||
      products.find((p) => p.category === 'servicios' && /portfolio/i.test(p.name)) || {
        id: 'te-hacemos-tu-portfolio',
        name: 'Te hacemos tu portfolio',
        category: 'servicios',
        subtitle: 'Servicio premium, precio de chicle',
        description: 'Un portfolio de animación hecho por expertos internacionales (mi primo).',
        oldPrice: 200,
        price: 0.5,
        badge: '-99,75%',
        rating: 5,
        reviews: 4812,
        stock: 3,
        cta: 'buy',
        motif: 'portfolio',
        colors: ['#ffd23f', '#ff3d6e', '#14161d'],
        featured: true
      }
    );
  }

  /* ---------- Quick view ---------- */
  let lastTrigger = null;
  function openDialog(dialog, trigger) {
    if (!dialog || dialog.open) return;
    if (prankOpen()) return; // never open a top-layer dialog over a prank layer
    lastTrigger = trigger || document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.documentElement.classList.add('has-dialog');
  }
  function setupDialog(dialog) {
    if (!dialog) return;
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!$('dialog[open]')) document.documentElement.classList.remove('has-dialog');
      if (!prankOpen() && lastTrigger && document.contains(lastTrigger) && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    });
  }

  function openQuickView(p, trigger) {
    const dialog = $('#quickview');
    const box = $('#quickview-content');
    if (!dialog || !box || !p) return;
    const d = offBadge(p);
    const rating = Math.min(5, Math.max(0, num(p.rating) || 5));
    const stock = Math.max(1, Math.round(num(p.stock)) || 1);
    const c1 = safeColor(Array.isArray(p.colors) ? p.colors[0] : '', '#ff3d6e');
    const viewers = 40 + (hash(String(p.id)) % 380);
    const free = num(p.price) <= 0;
    box.dataset.id = String(p.id);
    box.innerHTML =
      '<div class="quick__media" style="--c1:' + c1 + '">' +
        '<div class="quick__cover">' +
          coverHTML(p) +
          (p.badge ? '<span class="badge badge--hot">' + esc(p.badge) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="quick__info">' +
        '<p class="card__cat">' + esc(catName.get(p.category) || 'Oferta') + '</p>' +
        '<h2 class="quick__title" id="quickview-title">' + esc(p.name) + '</h2>' +
        (p.subtitle ? '<p class="quick__sub">' + esc(p.subtitle) + '</p>' : '') +
        '<p class="rating"><span class="stars" style="--rating:' + rating + '" aria-hidden="true"></span>' +
          '<span class="sr-only">Valoración ' + fmtRating.format(rating) + ' de 5.</span>' +
          '<span class="rating__num" aria-hidden="true">' + fmtRating.format(rating) + '</span>' +
          '<span>(' + fmtNum.format(Math.round(num(p.reviews))) + ' opiniones)</span></p>' +
        (p.description ? '<p class="quick__desc">' + esc(p.description) + '</p>' : '') +
        '<p class="quick__price">' +
          '<strong class="quick__new' + (free ? ' is-free' : '') + '"><span class="sr-only">Ahora </span>' + price(p.price) + '</strong>' +
          '<s class="quick__old"><span class="sr-only">Antes </span>' + oldPriceText(p) + '</s>' +
          (d ? '<span class="pill">-' + d + '%</span>' : '') +
        '</p>' +
        '<div class="urgency">' +
          '<div class="urgency__row"><span class="stock"><span class="stock__dot" aria-hidden="true"></span>' + stockText(p) + '</span>' +
            '<span>Acaba en <span class="urgency__clock" data-countdown>' + countdownText() + '</span></span></div>' +
          '<div class="meter" aria-hidden="true"><span class="meter__fill" style="--fill:' + (100 - stock * 6) + '%"></span></div>' +
          '<div class="urgency__row"><span class="viewers">' + icon('i-eye') + '<span><b data-viewers="' + viewers + '">' + viewers + '</b> personas viendo esto</span></span></div>' +
        '</div>' +
        '<div class="quick__actions">' +
          '<button type="button" class="btn btn--primary btn--lg" data-action="cta">' + icon(ctaMode(p) === 'buy' ? 'i-cart' : 'i-download') + ctaLabel(p) + ' por ' + price(p.price) + '</button>' +
          '<button type="button" class="btn btn--ghost btn--lg" data-action="add">Añadir al carrito</button>' +
        '</div>' +
        '<p class="quick__note">' + icon('i-shield') + 'Pago en 1 clic. Ni tarjeta hace falta. 100% legit.</p>' +
      '</div>';
    openDialog(dialog, trigger);
    dialog.scrollTop = 0;
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* ---------- Cart ---------- */
  function cartCount() {
    let n = 0;
    cart.forEach((q) => { n += q; });
    return n;
  }
  function cartTotals() {
    let total = 0;
    let oldTotal = 0;
    cart.forEach((qty, id) => {
      const p = byId.get(id);
      if (!p) return;
      total += num(p.price) * qty;
      // Items that "went up" from free never reduce the saving.
      oldTotal += Math.max(num(p.oldPrice), num(p.price)) * qty;
    });
    return { total: Math.round(total * 100) / 100, oldTotal: Math.round(oldTotal * 100) / 100 };
  }
  function cartProduct() {
    // Synthetic product for the checkout prank, built from the in-memory cart.
    const n = cartCount();
    const t = cartTotals();
    const items = [];
    cart.forEach((qty, id) => { const p = byId.get(id); if (p) items.push({ p: p, qty: qty }); });
    if (!n || !items.length) return null;
    if (items.length === 1) {
      const it = items[0];
      return Object.assign({}, it.p, {
        subtitle: it.qty > 1 ? it.qty + ' unidades' : it.p.subtitle,
        price: t.total,
        oldPrice: t.oldTotal,
        cta: 'buy'
      });
    }
    const names = items.slice(0, 2).map((it) => it.p.name).join(', ');
    return {
      id: 'carrito',
      name: 'Tu carrito (' + n + ' artículos)',
      subtitle: names + (items.length > 2 ? ' y ' + (items.length - 2) + ' más' : ''),
      price: t.total,
      oldPrice: t.oldTotal,
      motif: 'generic',
      colors: ['#ff3d6e', '#ffd23f', '#14161d'],
      cta: 'buy'
    };
  }
  function addToCart(p) {
    if (!p) return;
    const id = String(p.id);
    if (!byId.has(id)) byId.set(id, p);
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart(true);
    announce(p.name + ' añadido al carrito. ' + cartCount() + ' en total.');
  }
  function renderCart(bump) {
    const n = cartCount();
    const badge = $('#cart-count');
    const btn = $('#cart-button');
    if (badge) {
      badge.textContent = String(n);
      if (bump) {
        badge.classList.remove('is-bump');
        void badge.offsetWidth;
        badge.classList.add('is-bump');
      }
    }
    if (btn) btn.setAttribute('aria-label', 'Abrir carrito, ' + n + (n === 1 ? ' artículo' : ' artículos'));

    const box = $('#cart-items');
    if (!box) return;
    const totals = cartTotals();
    const total = totals.total;
    const oldTotal = totals.oldTotal;
    if (!n) {
      box.innerHTML = '<div class="cart-empty"><strong>Tu carrito está vacío</strong>Con estos precios, vaciarlo debería ser delito.</div>';
    } else {
      let html = '<ul>';
      cart.forEach((qty, id) => {
        const p = byId.get(id);
        if (!p) return;
        html +=
          '<li class="cart-item" data-id="' + esc(id) + '">' +
            coverHTML(p) +
            '<div>' +
              '<p class="cart-item__name">' + esc(p.name) + '</p>' +
              '<p class="cart-item__price"><b>' + price(p.price) + '</b> · <s>' + oldPriceText(p) + '</s></p>' +
              '<div class="qty">' +
                '<button type="button" data-qty="-1" aria-label="Quitar una unidad de ' + esc(p.name) + '">−</button>' +
                '<span aria-label="Cantidad">' + qty + '</span>' +
                '<button type="button" data-qty="1" aria-label="Añadir una unidad de ' + esc(p.name) + '">+</button>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="cart-item__remove" data-remove aria-label="Eliminar ' + esc(p.name) + ' del carrito">' + icon('i-trash') + '</button>' +
          '</li>';
      });
      box.innerHTML = html + '</ul>';
    }
    const set = (id, text) => { const el = $(id); if (el) el.textContent = text; };
    set('#cart-old-total', price(oldTotal));
    set('#cart-savings', price(Math.max(0, oldTotal - total)));
    set('#cart-total', price(total));
  }

  /* ---------- Countdown that resets forever ---------- */
  const PERIOD = 15 * 60 * 1000;
  function countdownText() {
    const left = PERIOD - (Date.now() % PERIOD);
    const s = Math.max(0, Math.ceil(left / 1000) - 1);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return mm + ':' + ss;
  }
  function tickCountdown() {
    const text = countdownText();
    $$('[data-countdown]').forEach((el) => { if (el.textContent !== text) el.textContent = text; });
  }

  /* ---------- "N personas viendo esto" jitter ---------- */
  function jitterViewers() {
    $$('[data-viewers]').forEach((el) => {
      const base = parseInt(el.dataset.viewers, 10) || 100;
      const current = parseInt(el.textContent, 10) || base;
      const delta = Math.round((Math.random() - 0.45) * 9);
      const next = Math.min(base + 60, Math.max(Math.max(7, base - 40), current + delta));
      el.textContent = String(next);
    });
  }

  /* ---------- Fake live-activity toasts ---------- */
  const PLACES = ['Cuenca', 'Albacete', 'Móstoles', 'Teruel', 'Lugo', 'Badalona', 'Getafe', 'Cádiz', 'Logroño', 'Ponferrada', 'Murcia', 'Vigo', 'Alcorcón', 'Zamora', 'Gijón', 'Elche', 'Triana', 'Vallecas'];
  const TIMES = ['hace 3 segundos', 'hace 12 segundos', 'ahora mismito', 'hace 1 minuto', 'hace 27 segundos', 'hace nada'];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let toastTimer = 0;
  function showToast() {
    const stack = $('#toast-stack');
    if (!stack || document.hidden || $('dialog[open]')) return;
    const p = products.length ? pick(products) : portfolioProduct();
    const verb = ctaMode(p) === 'buy' ? 'comprar' : 'descargar';
    const c = Array.isArray(p.colors) ? p.colors : [];
    const el = document.createElement('div');
    el.className = 'toast';
    el.style.setProperty('--t1', safeColor(c[0], '#ff3d6e'));
    el.style.setProperty('--t2', safeColor(c[1], '#5865ff'));
    el.innerHTML =
      '<span class="toast__dot">' + icon(verb === 'comprar' ? 'i-cart' : 'i-download') + '</span>' +
      '<span class="toast__text">Alguien de <b>' + esc(pick(PLACES)) + '</b> acaba de ' + verb + ' <b>' + esc(p.name) + '</b>' +
      '<span class="toast__time">' + pick(TIMES) + ' · verificado</span></span>';
    stack.replaceChildren(el);
    window.setTimeout(() => {
      el.classList.add('is-leaving');
      window.setTimeout(() => el.remove(), 400);
    }, 4600);
  }
  function scheduleToasts() {
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function loop() {
      showToast();
      toastTimer = window.setTimeout(loop, 6500 + Math.random() * 3500);
    }, 3500);
  }

  /* ---------- Reveal on scroll ---------- */
  function setupReveal() {
    const items = $$('.reveal');
    if (reducedMotion() || !('IntersectionObserver' in window) || !items.length) return;
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    items.forEach((el) => io.observe(el));
    // Safety net: never leave content hidden.
    window.setTimeout(() => items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add('is-visible');
    }), 1200);
  }

  /* ---------- Events ---------- */
  function productFrom(el) {
    const host = el.closest('[data-id]');
    return host ? byId.get(host.dataset.id) || null : null;
  }

  function bindEvents() {
    // Category buttons (chips, header nav, footer)
    document.addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        setCategory(catBtn.dataset.cat, catBtn.hasAttribute('data-scroll') || !!catBtn.closest('#category-nav'));
        return;
      }
      if (e.target.closest('[data-wheel]')) { openWheel(); return; }
      const rick = e.target.closest('[data-rick]');
      if (rick) { rickroll(rick.dataset.rick || 'footer'); return; }
      if (e.target.closest('[data-hero-cta]')) {
        const p = featuredProduct();
        startPrank(p, p ? ctaMode(p) : 'download');
        return;
      }
      const heroView = e.target.closest('[data-hero-view]');
      if (heroView) openQuickView(featuredProduct(), heroView);
    });

    // Product grid
    $('#product-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const p = productFrom(btn);
      if (!p) return;
      const action = btn.dataset.action;
      if (action === 'view') openQuickView(p, btn);
      else if (action === 'cta') startPrank(p, ctaMode(p));
      else if (action === 'add') addToCart(p);
    });

    // Quick view
    $('#quickview-content')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const p = byId.get($('#quickview-content').dataset.id);
      if (!p) return;
      if (btn.dataset.action === 'cta') startPrank(p, ctaMode(p));
      else if (btn.dataset.action === 'add') {
        addToCart(p);
        btn.textContent = 'Añadido ✓';
        window.setTimeout(() => { if (document.contains(btn)) btn.textContent = 'Añadir al carrito'; }, 1400);
      }
    });

    // Search
    const search = $('#search-input');
    let searchTimer = 0;
    const catalogInView = () => {
      const r = $('#catalogo')?.getBoundingClientRect();
      return !r || (r.top < window.innerHeight - 200 && r.bottom > 200);
    };
    const applySearch = () => {
      window.clearTimeout(searchTimer);
      searchTimer = 0;
      if (!search || state.query === search.value) return;
      state.query = search.value;
      renderGrid();
    };
    $('#search-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      applySearch();
      scrollToCatalog();
    });
    search?.addEventListener('input', () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        applySearch();
        // Focus stays in the input; the results scroll into view under the sticky header.
        if (search.value.trim() && !catalogInView()) scrollToCatalog();
      }, 200);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && search && !/^(input|textarea|select)$/i.test(document.activeElement?.tagName || '') && !$('dialog[open]') && !prankOpen()) {
        e.preventDefault();
        search.focus();
      }
    });

    // Sort
    $('#sort-select')?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderGrid();
    });

    // Empty-state reset
    $('#empty-reset')?.addEventListener('click', () => {
      window.clearTimeout(searchTimer);
      state.query = '';
      if (search) search.value = '';
      setCategory('all', false);
    });

    // Portfolio promo
    $('#portfolio-cta')?.addEventListener('click', () => startPrank(portfolioProduct(), 'buy'));

    // Cart
    $('#cart-button')?.addEventListener('click', (e) => openDialog($('#cart-drawer'), e.currentTarget));
    $('#cart-items')?.addEventListener('click', (e) => {
      const row = e.target.closest('.cart-item');
      if (!row) return;
      const id = row.dataset.id;
      const qtyBtn = e.target.closest('[data-qty]');
      if (qtyBtn) {
        const next = (cart.get(id) || 0) + Number(qtyBtn.dataset.qty);
        if (next <= 0) cart.delete(id);
        else cart.set(id, next);
        renderCart(false);
        const again = $('.cart-item[data-id="' + (window.CSS?.escape ? CSS.escape(id) : id) + '"] [data-qty="' + qtyBtn.dataset.qty + '"]');
        (again || $('#cart-checkout'))?.focus();
      } else if (e.target.closest('[data-remove]')) {
        cart.delete(id);
        renderCart(false);
        $('#cart-checkout')?.focus();
      }
    });
    $('#cart-checkout')?.addEventListener('click', () => {
      const p = cartProduct();
      if (!p) { announce('Tu carrito está vacío. Añade algún chollo primero.'); return; }
      startPrank(p, 'buy');
    });

    // Newsletter: nothing is read, sent or stored.
    $('#newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      e.currentTarget.reset();
      rickroll('newsletter');
    });

    // Header shadow on scroll
    const header = $('#site-header');
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearTimeout(toastTimer);
      else scheduleToasts();
    });
  }

  /* ---------- Init ---------- */
  function init() {
    renderCategories();
    renderHero();
    renderGrid();
    renderCart(false);
    setupDialog($('#quickview'));
    setupDialog($('#cart-drawer'));
    bindEvents();
    setupReveal();
    tickCountdown();
    window.setInterval(tickCountdown, 1000);
    window.setInterval(jitterViewers, 2400);
    scheduleToasts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
