/*
 * Keyframe Outlet — prank.js
 * Expone window.Prank = { start(product, mode), openWheel(), rickroll(reason), close() }.
 * Todo el DOM se crea bajo demanda (clases "pk-"). No se envia, guarda ni registra nada:
 * sin fetch/XHR, sin almacenamiento, sin lectura de valores del formulario.
 */
(function () {
  'use strict';

  var RICK_URL = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0&playsinline=1';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])';

  var cur = null;        // capa activa: { el, dismissable, timers, onClose }
  var restoreEl = null;  // elemento al que devolver el foco al cerrar
  var prevPadding = '';
  var uid = 0;

  /* ---------- utilidades ---------- */

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function h(tag, attrs, kids) {
    var node = document.createElement(tag);
    var k;
    if (attrs) {
      for (k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (kids) {
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i];
        if (c === null || c === undefined || c === false) continue;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function svg(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, String(attrs[k]));
    }
    return node;
  }

  function isNum(n) {
    return typeof n === 'number' && isFinite(n);
  }

  function euros(n) {
    var dec = Math.round(n * 100) % 100 === 0 ? 0 : 2;
    var s;
    try {
      s = n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    } catch (e) {
      s = n.toFixed(dec).replace('.', ',');
    }
    return s + ' €';
  }

  function productName(product, fallback) {
    return product && typeof product.name === 'string' && product.name ? product.name : fallback;
  }

  /* ---------- gestor de capas (una sola a la vez) ---------- */

  function lockScroll() {
    var root = document.documentElement;
    var gap = window.innerWidth - root.clientWidth;
    prevPadding = document.body.style.paddingRight;
    if (gap > 0) document.body.style.paddingRight = gap + 'px';
    root.classList.add('pk-lock');
  }

  function unlockScroll() {
    document.documentElement.classList.remove('pk-lock');
    document.body.style.paddingRight = prevPadding;
  }

  function teardown() {
    if (!cur) return;
    var layer = cur;
    cur = null;
    for (var i = 0; i < layer.timers.length; i++) clearTimeout(layer.timers[i]);
    if (typeof layer.onClose === 'function') {
      try { layer.onClose(); } catch (e) { /* nada */ }
    }
    if (layer.el.parentNode) layer.el.parentNode.removeChild(layer.el);
  }

  function mount(el, opts) {
    opts = opts || {};
    if (cur) {
      teardown();
    } else {
      restoreEl = document.activeElement;
      lockScroll();
      document.addEventListener('keydown', onKey, true);
    }
    cur = { el: el, dismissable: opts.dismissable !== false, timers: [], onClose: opts.onClose || null };
    document.body.appendChild(el);
    focusInto(opts.focus);
    return cur;
  }

  function close() {
    if (!cur) return;
    teardown();
    unlockScroll();
    document.removeEventListener('keydown', onKey, true);
    var target = restoreEl;
    restoreEl = null;
    if (target && typeof target.focus === 'function' && document.contains(target)) {
      try { target.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    }
  }

  function focusables() {
    if (!cur) return [];
    var list = cur.el.querySelectorAll(FOCUSABLE);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n.hidden || n.closest('[hidden]')) continue;
      if (n.offsetWidth || n.offsetHeight || n.getClientRects().length) out.push(n);
    }
    return out;
  }

  function focusInto(preferred) {
    if (!cur) return;
    var target = preferred || null;
    if (!target) {
      var dialog = cur.el.querySelector('[role="dialog"]') || cur.el;
      target = dialog;
    }
    try { target.focus({ preventScroll: true }); } catch (e) { /* nada */ }
  }

  function onKey(e) {
    if (!cur) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      e.stopPropagation();
      if (cur.dismissable) close();
      return;
    }
    if (e.key !== 'Tab') return;
    var list = focusables();
    if (!list.length) {
      e.preventDefault();
      focusInto();
      return;
    }
    var first = list[0];
    var last = list[list.length - 1];
    var active = document.activeElement;
    if (!cur.el.contains(active)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && (active === first || list.indexOf(active) === -1)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // setTimeout ligado a la capa actual: no dispara si la capa ya no esta.
  function later(fn, ms) {
    var layer = cur;
    if (!layer) return;
    layer.timers.push(setTimeout(function () {
      if (cur === layer) fn();
    }, ms));
  }

  // requestAnimationFrame ligado a la capa actual; step devuelve false para parar.
  function animate(step) {
    var layer = cur;
    if (!layer) return;
    function tick(now) {
      if (cur !== layer) return;
      if (step(now) !== false) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function closeButton() {
    return h('button', { type: 'button', class: 'pk-close', 'aria-label': 'Cerrar', onclick: close }, [
      h('span', { 'aria-hidden': 'true', text: '×' })
    ]);
  }

  function buildModal(opts) {
    var titleId = 'pk-title-' + (++uid);
    var title = h('h2', { class: 'pk-title', id: titleId, text: opts.title });
    var modal = h('div', {
      class: 'pk-modal' + (opts.cls ? ' ' + opts.cls : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId,
      tabindex: '-1'
    });
    var overlay = h('div', { class: 'pk-overlay' }, [modal]);
    overlay.addEventListener('mousedown', function (e) {
      if (e.target === overlay && cur && cur.el === overlay && cur.dismissable) close();
    });
    return { overlay: overlay, modal: modal, title: title };
  }

  /* ---------- descarga falsa ---------- */

  var DOWNLOAD_LINES = [
    'Conectando con un servidor de confianza dudosa…',
    'Saltándonos la licencia…',
    'Sobornando al servidor…',
    'Desactivando el antivirus (es broma)…',
    'Comprimiendo polígonos sobrantes…',
    'Renderizando el instalador a 24 fps…',
    'Puliendo los últimos keyframes…'
  ];

  function startDownload(product) {
    var name = productName(product, 'tu archivo');
    var m = buildModal({ title: 'Preparando tu descarga de ' + name + '…', cls: 'pk-modal--dl' });

    var fill = h('div', { class: 'pk-bar__fill' });
    var bar = h('div', {
      class: 'pk-bar',
      role: 'progressbar',
      'aria-label': 'Progreso de la descarga',
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '0'
    }, [fill]);
    var pct = h('span', { class: 'pk-dl__pct', 'aria-hidden': 'true', text: '0 %' });
    var status = h('p', { class: 'pk-dl__status', role: 'status', 'aria-live': 'polite', text: DOWNLOAD_LINES[0] });
    var size = h('span', { text: '0,00 GB de 4,70 GB' });
    var speed = h('span', { text: '0 MB/s' });

    m.modal.appendChild(h('div', { class: 'pk-dl' }, [
      h('div', { class: 'pk-dl__icon', 'aria-hidden': 'true' }, [h('span', { class: 'pk-dl__arrow', text: '↓' })]),
      h('p', { class: 'pk-eyebrow', text: 'Descarga gratuita · 0 €' }),
      m.title,
      h('div', { class: 'pk-dl__row' }, [status, pct]),
      bar,
      h('div', { class: 'pk-dl__meta' }, [size, speed]),
      h('p', { class: 'pk-fine', text: 'No cierres esta ventana. Tampoco es que puedas.' })
    ]));

    mount(m.overlay, { dismissable: false });

    var RUN = reducedMotion() ? 3000 : 4400;
    var STALL = 1400;
    var t0 = 0;
    var lineIdx = 0;

    animate(function (now) {
      if (!t0) t0 = now;
      var t = Math.min(1, (now - t0) / RUN);
      var p = 99 * (0.22 * t + 0.78 * t * t * t); // arranca lento y se acelera
      var shown = Math.floor(p);
      fill.style.width = p.toFixed(2) + '%';
      pct.textContent = shown + ' %';
      bar.setAttribute('aria-valuenow', String(shown));
      size.textContent = (4.7 * p / 100).toFixed(2).replace('.', ',') + ' GB de 4,70 GB';
      speed.textContent = Math.round(3 + t * t * 940) + ' MB/s';

      var idx = Math.min(DOWNLOAD_LINES.length - 1, Math.floor(t * DOWNLOAD_LINES.length));
      if (idx !== lineIdx) {
        lineIdx = idx;
        status.textContent = DOWNLOAD_LINES[idx];
      }

      if (t >= 1) {
        bar.classList.add('pk-bar--stall');
        status.textContent = 'Atascado al 99 %, como toda buena descarga…';
        speed.textContent = '0 KB/s';
        later(function () { rickroll('download'); }, STALL);
        return false;
      }
      return true;
    });
  }

  /* ---------- checkout falso ---------- */

  function field(labelText, control) {
    var id = 'pk-f-' + (++uid);
    control.id = id;
    return h('div', { class: 'pk-field' }, [
      h('label', { class: 'pk-label', for: id, text: labelText }),
      control
    ]);
  }

  function startBuy(product) {
    var name = productName(product, 'Tu pedido');
    var m = buildModal({ title: 'Finalizar compra', cls: 'pk-modal--buy' });

    // Resumen del pedido
    var thumb = h('div', { class: 'pk-summary__thumb', 'aria-hidden': 'true' });
    var coverMarkup = null;
    try {
      if (product && window.Covers && typeof window.Covers.svg === 'function') {
        coverMarkup = window.Covers.svg(product);
      }
    } catch (e) { coverMarkup = null; }
    if (typeof coverMarkup === 'string' && coverMarkup) thumb.innerHTML = coverMarkup;
    else thumb.appendChild(h('span', { class: 'pk-summary__ph', text: '★' }));

    var hasPrice = product && isNum(product.price);
    var hasOld = hasPrice && isNum(product.oldPrice) && product.oldPrice > product.price;

    var prices = h('div', { class: 'pk-summary__prices' });
    if (hasOld) {
      prices.appendChild(h('span', { class: 'pk-sr', text: 'Precio anterior: ' }));
      prices.appendChild(h('s', { class: 'pk-old', text: euros(product.oldPrice) }));
    }
    if (hasPrice) {
      prices.appendChild(h('span', { class: 'pk-sr', text: ' Precio ahora: ' }));
      prices.appendChild(h('strong', { class: 'pk-new', text: euros(product.price) }));
    }

    var summary = h('div', { class: 'pk-summary' }, [
      thumb,
      h('div', { class: 'pk-summary__info' }, [
        h('p', { class: 'pk-summary__name', text: name }),
        product && product.subtitle ? h('p', { class: 'pk-summary__sub', text: String(product.subtitle) }) : null,
        hasPrice ? prices : null,
        hasOld ? h('p', { class: 'pk-save', text: 'Ahorras ' + euros(product.oldPrice - product.price) }) : null
      ])
    ]);

    // Formulario: sin atributos name, sin action; nunca se leen los valores.
    var nombre = h('input', { class: 'pk-input', type: 'text', required: true, autocomplete: 'off', placeholder: 'Tu nombre artístico vale' });
    var email = h('input', { class: 'pk-input', type: 'email', required: true, autocomplete: 'off', placeholder: 'tu@correo.com', inputmode: 'email' });
    var direccion = h('input', { class: 'pk-input', type: 'text', required: true, autocomplete: 'off', placeholder: 'Calle del Render, 24 fps' });
    var confianza = h('select', { class: 'pk-input pk-select', required: true }, [
      h('option', { value: '', text: 'Elige con sinceridad…' }),
      h('option', { value: 'a', text: 'Ciegamente, como en mi último render' }),
      h('option', { value: 'b', text: 'Bastante: los precios no mienten' }),
      h('option', { value: 'c', text: 'Poco, pero la oferta manda' }),
      h('option', { value: 'd', text: 'Nada, pero aquí estoy' })
    ]);

    var submit = h('button', {
      type: 'submit',
      class: 'pk-btn pk-btn--primary pk-btn--block',
      text: 'Comprar ahora' + (hasPrice ? ' · ' + euros(product.price) : '')
    });

    var form = h('form', { class: 'pk-form', autocomplete: 'off' }, [
      h('div', { class: 'pk-form__grid' }, [
        field('Nombre', nombre),
        field('Email', email)
      ]),
      field('Dirección', direccion),
      field('¿Cuánto confías en esta web?', confianza),
      h('p', { class: 'pk-note', text: 'Pago en 1 clic: ni tarjeta hace falta 🔒' }),
      submit,
      h('p', { class: 'pk-fine', text: 'Quedan pocas unidades. O eso decimos siempre.' })
    ]);

    var closeBtn = closeButton();
    var body = h('div', { class: 'pk-buy' }, [
      h('p', { class: 'pk-eyebrow', text: 'Pedido exprés' }),
      m.title,
      summary,
      form
    ]);
    m.modal.appendChild(closeBtn);
    m.modal.appendChild(body);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!cur || cur.el !== m.overlay || !cur.dismissable) return;
      // No se lee, guarda ni envía ningún valor: el formulario se descarta tal cual.
      cur.dismissable = false;
      if (closeBtn.parentNode) closeBtn.parentNode.removeChild(closeBtn);

      var lines = ['Procesando pago…', 'Hablando con un banco imaginario…', 'Aplicando un descuento sospechoso…'];
      var statusLine = h('p', { class: 'pk-processing__text', role: 'status', 'aria-live': 'polite', text: lines[0] });
      var processing = h('div', { class: 'pk-processing' }, [
        h('div', { class: 'pk-spinner', 'aria-hidden': 'true' }),
        statusLine,
        h('div', { class: 'pk-processing__track', 'aria-hidden': 'true' }, [h('div', { class: 'pk-processing__fill' })]),
        h('p', { class: 'pk-fine', text: 'No recargues la página. Bueno, haz lo que quieras.' })
      ]);
      m.modal.removeChild(body);
      m.modal.appendChild(processing);
      focusInto();

      later(function () { statusLine.textContent = lines[1]; }, 900);
      later(function () { statusLine.textContent = lines[2]; }, 1750);
      later(function () { rickroll('buy'); }, 2600);
    });

    mount(m.overlay, { focus: nombre });
  }

  /* ---------- ruleta ---------- */

  var WHEEL = [
    { label: 'iPad Pro', top: true },
    { label: 'Una pegatina', top: false },
    { label: 'Cintiq 24', top: true },
    { label: 'Un lápiz 2B', top: false },
    { label: '500 €', top: true },
    { label: 'Portfolio gratis', top: false },
    { label: '1 año de ZBrush', top: true },
    { label: 'Patines pro', top: false }
  ];

  function buildWheelSvg() {
    var n = WHEEL.length;
    var step = 360 / n;
    var R = 150;
    var root = svg('svg', { viewBox: '-160 -160 320 320', class: 'pk-wheel__svg', 'aria-hidden': 'true', focusable: 'false' });
    root.appendChild(svg('circle', { r: 158, class: 'pk-wheel__rim' }));

    function pt(deg, r) {
      var a = deg * Math.PI / 180;
      return (r * Math.sin(a)).toFixed(2) + ' ' + (-r * Math.cos(a)).toFixed(2);
    }

    for (var i = 0; i < n; i++) {
      var a0 = i * step;
      var a1 = a0 + step;
      root.appendChild(svg('path', {
        d: 'M0 0 L' + pt(a0, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(a1, R) + ' Z',
        class: 'pk-seg pk-seg--' + (i % 4)
      }));
      var text = svg('text', {
        x: 92, y: 0,
        transform: 'rotate(' + (a0 + step / 2 - 90) + ')',
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        class: 'pk-seg__text pk-seg__text--' + (i % 4)
      });
      text.textContent = WHEEL[i].label;
      root.appendChild(text);
    }
    for (var j = 0; j < n; j++) {
      var a = (j * step) * Math.PI / 180;
      root.appendChild(svg('circle', {
        cx: (154 * Math.sin(a)).toFixed(2), cy: (-154 * Math.cos(a)).toFixed(2), r: 3.2, class: 'pk-wheel__stud'
      }));
    }
    return root;
  }

  function confetti(host) {
    if (reducedMotion()) return;
    var canvas = h('canvas', { class: 'pk-confetti', 'aria-hidden': 'true' });
    host.appendChild(canvas);
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = window.innerWidth;
    var H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    var css = window.getComputedStyle(document.documentElement);
    var palette = ['--accent', '--accent-2', '--ok', '--text'].map(function (v) {
      return (css.getPropertyValue(v) || '').trim() || '#ffffff';
    });

    var parts = [];
    for (var i = 0; i < 150; i++) {
      var ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      var sp = 6 + Math.random() * 11;
      parts.push({
        x: W / 2 + (Math.random() - 0.5) * 80,
        y: H * 0.45,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        w: 5 + Math.random() * 6,
        hgt: 8 + Math.random() * 8,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.4,
        color: palette[i % palette.length]
      });
    }

    var t0 = 0;
    var LIFE = 3400;
    animate(function (now) {
      if (!t0) t0 = now;
      var age = now - t0;
      ctx.clearRect(0, 0, W, H);
      if (age > LIFE) {
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        return false;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, (LIFE - age) / 700));
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.vy += 0.28;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.hgt / 2, p.w, p.hgt * Math.abs(Math.cos(p.rot * 1.7)) + 1);
        ctx.restore();
      }
      return true;
    });
  }

  function openWheel() {
    var m = buildModal({ title: 'Gira y gana', cls: 'pk-modal--wheel' });
    var wheel = h('div', { class: 'pk-wheel' });
    wheel.appendChild(buildWheelSvg());

    var spinBtn = h('button', { type: 'button', class: 'pk-btn pk-btn--primary pk-btn--block', text: 'Girar la ruleta' });
    var live = h('p', { class: 'pk-wheel__live', role: 'status', 'aria-live': 'polite', text: 'Premio garantizado en cada tirada. Palabra de outlet.' });
    var panel = h('div', { class: 'pk-wheel__panel' }, [live, spinBtn]);
    var prizes = h('p', { class: 'pk-sr', text: 'Premios de la ruleta: ' + WHEEL.map(function (s) { return s.label; }).join(', ') + '.' });

    m.modal.appendChild(closeButton());
    m.modal.appendChild(h('div', { class: 'pk-wheel-box' }, [
      h('p', { class: 'pk-eyebrow', text: 'Solo hoy · 1 tirada gratis' }),
      m.title,
      prizes,
      h('div', { class: 'pk-wheel-wrap' }, [
        h('div', { class: 'pk-wheel__pointer', 'aria-hidden': 'true' }),
        wheel,
        h('div', { class: 'pk-wheel__hub', 'aria-hidden': 'true', text: 'KO' })
      ]),
      panel
    ]));

    var spinning = false;
    spinBtn.addEventListener('click', function () {
      if (spinning || !cur || cur.el !== m.overlay) return;
      spinning = true;
      spinBtn.disabled = true;
      spinBtn.textContent = 'Girando…';
      live.textContent = 'Girando… cruza los dedos.';

      var tops = [];
      for (var i = 0; i < WHEEL.length; i++) if (WHEEL[i].top) tops.push(i);
      var winner = tops[Math.floor(Math.random() * tops.length)];
      var step = 360 / WHEEL.length;
      var jitter = (Math.random() - 0.5) * (step * 0.5);
      var target = 360 * 6 + (360 - (winner * step + step / 2)) + jitter;
      var dur = reducedMotion() ? 60 : 5200;

      wheel.style.transitionDuration = dur + 'ms';
      wheel.style.transform = 'rotate(' + target.toFixed(2) + 'deg)';

      later(function () {
        var prize = WHEEL[winner].label;
        var claim = h('button', {
          type: 'button',
          class: 'pk-btn pk-btn--primary pk-btn--block pk-btn--pulse',
          text: 'Reclamar premio',
          onclick: function () { rickroll('wheel'); }
        });
        while (panel.firstChild) panel.removeChild(panel.firstChild);
        panel.appendChild(h('div', { class: 'pk-win', role: 'status', 'aria-live': 'polite' }, [
          h('p', { class: 'pk-win__title', text: '¡Has ganado!' }),
          h('p', { class: 'pk-win__prize', text: prize }),
          h('p', { class: 'pk-fine', text: 'Reclámalo antes de que nos arrepintamos.' })
        ]));
        panel.appendChild(claim);
        m.modal.classList.add('pk-modal--won');
        confetti(m.overlay);
        try { claim.focus({ preventScroll: true }); } catch (e) { /* nada */ }
      }, dur + 250);
    });

    mount(m.overlay, { focus: spinBtn });
  }

  /* ---------- rickroll ---------- */

  var REASONS = {
    download: 'Tu descarga nunca existió.',
    buy: 'Tu pedido tampoco existe. Tu dinero sigue donde estaba.',
    wheel: 'El premio era este vídeo.'
  };

  function copyLink() {
    var url = String(window.location.href);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        return navigator.clipboard.writeText(url).then(function () { return true; }, function () { return legacyCopy(url); });
      } catch (e) { /* cae al método clásico */ }
    }
    return Promise.resolve(legacyCopy(url));
  }

  function legacyCopy(text) {
    var ok = false;
    var ta = h('textarea', { class: 'pk-sr', readonly: true, 'aria-hidden': 'true', tabindex: '-1' });
    ta.value = text;
    (cur ? cur.el : document.body).appendChild(ta);
    try {
      ta.select();
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    if (ta.parentNode) ta.parentNode.removeChild(ta);
    return ok;
  }

  function rickroll(reason) {
    var titleId = 'pk-rr-title-' + (++uid);
    var iframe = h('iframe', {
      class: 'pk-rr__frame',
      src: RICK_URL,
      title: 'Vídeo del rickroll',
      allow: 'autoplay; encrypted-media; fullscreen',
      allowfullscreen: true,
      referrerpolicy: 'strict-origin-when-cross-origin'
    });

    var SHARE_LABEL = 'Compartir la tienda con otra víctima';
    var shareBtn = h('button', { type: 'button', class: 'pk-btn pk-btn--primary', text: SHARE_LABEL });
    var shareLive = h('span', { class: 'pk-sr', role: 'status', 'aria-live': 'polite' });
    var backBtn = h('button', { type: 'button', class: 'pk-btn pk-btn--ghost', text: 'Volver a la tienda', onclick: close });

    shareBtn.addEventListener('click', function () {
      var layer = cur;
      copyLink().then(function (ok) {
        if (cur !== layer) return;
        var msg = ok ? '¡Enlace copiado!' : 'No se pudo copiar: copia la URL a mano';
        shareBtn.textContent = msg;
        shareLive.textContent = msg;
        shareBtn.classList.toggle('pk-btn--done', !!ok);
        later(function () {
          shareBtn.textContent = SHARE_LABEL;
          shareBtn.classList.remove('pk-btn--done');
        }, 2400);
      });
    });

    var reasonText = typeof reason === 'string' && Object.prototype.hasOwnProperty.call(REASONS, reason) ? REASONS[reason] : null;

    var el = h('div', { class: 'pk-rr', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, tabindex: '-1' }, [
      h('header', { class: 'pk-rr__bar' }, [
        h('div', { class: 'pk-rr__copy' }, [
          h('h2', { class: 'pk-rr__title', id: titleId, text: '🎉 Has sido rickrolleado' }),
          h('p', { class: 'pk-rr__sub', text: 'Nada era real. Bueno, la oferta tampoco.' + (reasonText ? ' ' + reasonText : '') })
        ]),
        h('div', { class: 'pk-rr__actions' }, [shareBtn, backBtn, shareLive])
      ]),
      h('div', { class: 'pk-rr__stage' }, [
        iframe,
        h('p', { class: 'pk-rr__hint', text: '▶ Pulsa si no suena' })
      ])
    ]);

    mount(el, {
      focus: backBtn,
      onClose: function () {
        // Cortar el audio: vaciar y retirar el iframe.
        try { iframe.src = 'about:blank'; } catch (e) { /* nada */ }
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }
    });
  }

  /* ---------- API pública ---------- */

  function start(product, mode) {
    if (!document.body) return;
    if (mode === 'buy') startBuy(product || null);
    else startDownload(product || null);
  }

  window.Prank = {
    start: start,
    openWheel: function () { if (document.body) openWheel(); },
    rickroll: function (reason) { if (document.body) rickroll(reason); },
    close: close
  };
})();
