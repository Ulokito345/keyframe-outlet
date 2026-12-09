/* Keyframe Outlet — portadas generativas.
   window.Covers.svg(product) devuelve un <svg> en línea (viewBox 0 0 300 400).
   Arte abstracto y original: nada de logos, personajes ni material oficial. */
(function (root) {
  'use strict';

  var W = 300;
  var H = 400;
  var DARK = '#0b0c10';
  var counter = 0;

  var DEFAULT_COLORS = {
    clay: ['#ff7a59', '#7b2ff7', '#ffd23f'],
    frames: ['#2b5cff', '#12c2e9', '#ffd23f'],
    palette: ['#ff3d6e', '#7b2ff7', '#2ee59d'],
    house: ['#19b5a5', '#2f6bff', '#ffd23f'],
    west: ['#ff7a3d', '#b3123f', '#ffd23f'],
    blade: ['#1f3b73', '#0f8fa8', '#e9edf5'],
    wheel: ['#ff3d6e', '#5a2bff', '#2ee59d'],
    tablet: ['#3a3f58', '#6c5ce7', '#2ee59d'],
    portfolio: ['#ff3d6e', '#ff9f1c', '#ffd23f'],
    book: ['#f4a261', '#264653', '#e9c46a'],
    generic: ['#ff3d6e', '#3a2bff', '#ffd23f']
  };

  var CATEGORY_LABELS = {
    software: 'SOFTWARE',
    libros: 'LIBROS',
    sims: 'PACKS',
    juegos: 'JUEGOS',
    patinaje: 'PATINAJE',
    servicios: 'SERVICIOS',
    hardware: 'HARDWARE'
  };

  /* ---------- utilidades ---------- */

  function esc(value) {
    return String(value == null ? '' : value)
      // caracteres de control no válidos en XML
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seed) {
    var a = seed >>> 0;
    function next() {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    next.range = function (min, max) { return min + (max - min) * next(); };
    next.int = function (min, max) { return Math.floor(next.range(min, max + 1)); };
    next.pick = function (arr) { return arr[Math.floor(next() * arr.length)]; };
    next.sign = function () { return next() < 0.5 ? -1 : 1; };
    return next;
  }

  function n(v) {
    return String(Math.round(v * 10) / 10);
  }

  function parseHex(hex) {
    if (typeof hex !== 'string') return null;
    var m = hex.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(m)) {
      m = m[0] + m[0] + m[1] + m[1] + m[2] + m[2];
    }
    if (!/^[0-9a-fA-F]{6}$/.test(m)) return null;
    return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
  }

  function toHex(rgb) {
    var out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.max(0, Math.min(255, Math.round(rgb[i])));
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }

  function mix(a, b, t) {
    var x = parseHex(a) || [0, 0, 0];
    var y = parseHex(b) || [0, 0, 0];
    return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
  }

  function hueOf(hex) {
    var c = parseHex(hex) || [255, 0, 0];
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (d === 0) return 0;
    var h;
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    return h < 0 ? h + 360 : h;
  }

  function poly(points, attrs) {
    var s = '';
    for (var i = 0; i < points.length; i++) {
      s += (i ? ' ' : '') + n(points[i][0]) + ',' + n(points[i][1]);
    }
    return '<polygon points="' + s + '" ' + attrs + '/>';
  }

  // Curva cerrada suave (Catmull-Rom -> Bézier) alrededor de un centro.
  function blobPath(r, cx, cy, radius, count, wobble) {
    var pts = [];
    var offset = r.range(0, Math.PI * 2);
    for (var i = 0; i < count; i++) {
      var ang = offset + (i / count) * Math.PI * 2;
      var rad = radius * (1 - wobble / 2 + r() * wobble);
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    var d = 'M' + n(pts[0][0]) + ' ' + n(pts[0][1]);
    for (var j = 0; j < count; j++) {
      var p0 = pts[(j - 1 + count) % count];
      var p1 = pts[j];
      var p2 = pts[(j + 1) % count];
      var p3 = pts[(j + 2) % count];
      d += 'C' + n(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + n(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        n(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + n(p2[1] - (p3[1] - p1[1]) / 6) + ' ' +
        n(p2[0]) + ' ' + n(p2[1]);
    }
    return d + 'Z';
  }

  function sparkle(x, y, size, fill, opacity) {
    var k = size * 0.22;
    return '<path d="M' + n(x) + ' ' + n(y - size) +
      'L' + n(x + k) + ' ' + n(y - k) + 'L' + n(x + size) + ' ' + n(y) +
      'L' + n(x + k) + ' ' + n(y + k) + 'L' + n(x) + ' ' + n(y + size) +
      'L' + n(x - k) + ' ' + n(y + k) + 'L' + n(x - size) + ' ' + n(y) +
      'L' + n(x - k) + ' ' + n(y - k) + 'Z" fill="' + fill + '" fill-opacity="' + opacity + '"/>';
  }

  function diamond(x, y, size, attrs) {
    return poly([[x, y - size], [x + size, y], [x, y + size], [x - size, y]], attrs);
  }

  /* ---------- motivos ---------- */
  // Cada motivo devuelve { defs, body }. Zona útil del arte: y 40–250 aprox.

  var MOTIFS = {};

  MOTIFS.clay = function (r, c, id) {
    var cx = 150 + r.range(-14, 14);
    var cy = 142 + r.range(-8, 8);
    var rad = r.range(62, 74);
    var defs = '<radialGradient id="' + id + 'sp" cx="35%" cy="30%" r="80%">' +
      '<stop offset="0" stop-color="' + mix(c[2], '#ffffff', 0.55) + '"/>' +
      '<stop offset="0.55" stop-color="' + c[2] + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[1], DARK, 0.45) + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'bl" cx="30%" cy="25%" r="85%">' +
      '<stop offset="0" stop-color="' + mix(c[0], '#ffffff', 0.45) + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[0], DARK, 0.5) + '"/></radialGradient>';
    var body = '';
    var blobs = r.int(2, 4);
    for (var i = 0; i < blobs; i++) {
      var ang = r.range(0, Math.PI * 2);
      var dist = r.range(70, 105);
      body += '<path d="' + blobPath(r, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.8,
        r.range(26, 46), r.int(5, 7), 0.5) + '" fill="url(#' + id + 'bl)" fill-opacity="' + n(r.range(0.55, 0.9)) + '"/>';
    }
    body += '<ellipse cx="' + n(cx) + '" cy="' + n(cy + rad + 16) + '" rx="' + n(rad * 0.8) + '" ry="9" fill="#000" fill-opacity="0.3"/>';
    body += '<path d="' + blobPath(r, cx, cy, rad * 1.04, 9, 0.14) + '" fill="url(#' + id + 'sp)"/>';
    body += '<g transform="rotate(' + n(r.range(-28, 28)) + ' ' + n(cx) + ' ' + n(cy) +
      ')" fill="none" stroke="#fff" stroke-width="0.9" stroke-opacity="0.45">';
    var lats = r.int(4, 6);
    for (var a = 1; a <= lats; a++) {
      var t = (a / (lats + 1)) * Math.PI - Math.PI / 2;
      var rx = Math.cos(t) * rad * 0.94;
      body += '<ellipse cx="' + n(cx) + '" cy="' + n(cy + Math.sin(t) * rad * 0.94) + '" rx="' + n(rx) + '" ry="' + n(rx * 0.28) + '"/>';
    }
    var longs = r.int(3, 5);
    for (var b = 0; b < longs; b++) {
      var lr = Math.abs(Math.cos((b / longs) * Math.PI)) * rad * 0.94;
      body += '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(Math.max(lr, 1)) + '" ry="' + n(rad * 0.94) + '"/>';
    }
    body += '</g>';
    // puntos de "pincel de esculpido"
    for (var k = 0; k < 7; k++) {
      var pa = r.range(0, Math.PI * 2);
      var pd = rad + r.range(8, 30);
      body += '<circle cx="' + n(cx + Math.cos(pa) * pd) + '" cy="' + n(cy + Math.sin(pa) * pd) + '" r="' + n(r.range(1.2, 3.4)) +
        '" fill="#fff" fill-opacity="' + n(r.range(0.3, 0.8)) + '"/>';
    }
    return { defs: defs, body: body };
  };

  MOTIFS.frames = function (r, c, id) {
    var defs = '<linearGradient id="' + id + 'fr" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + mix(c[1], '#ffffff', 0.25) + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[0], DARK, 0.3) + '"/></linearGradient>';
    var body = '';
    // tira de película
    var rot = r.range(-14, -5) * (r() < 0.25 ? -1 : 1);
    var sy = 52;
    var shift = r.range(0, 60);
    body += '<g transform="rotate(' + n(rot) + ' 150 90)">';
    body += '<rect x="-60" y="' + sy + '" width="420" height="78" fill="#07080b" fill-opacity="0.88"/>';
    for (var x = -60 - shift; x < 360; x += 15) {
      body += '<rect x="' + n(x) + '" y="' + (sy + 5) + '" width="8" height="6" rx="1.5" fill="#fff" fill-opacity="0.6"/>' +
        '<rect x="' + n(x) + '" y="' + (sy + 67) + '" width="8" height="6" rx="1.5" fill="#fff" fill-opacity="0.6"/>';
    }
    var fi = 0;
    for (var fx = -52 - shift; fx < 360; fx += 72) {
      var by = sy + 26 + Math.abs(Math.sin(fi * 0.9 + shift)) * 26;
      body += '<rect x="' + n(fx) + '" y="' + (sy + 16) + '" width="64" height="46" rx="3" fill="url(#' + id + 'fr)"/>' +
        '<circle cx="' + n(fx + 14 + (fi % 5) * 9) + '" cy="' + n(by) + '" r="6" fill="' + c[2] + '"/>';
      fi++;
    }
    body += '</g>';
    // rebote en papel cebolla
    var floor = 206;
    var bx = 28;
    var heights = [r.range(52, 66), r.range(32, 42), r.range(16, 24)];
    var widths = [96, 82, 66];
    var path = '';
    var balls = '';
    var total = 0;
    var steps = [5, 4, 3];
    var count = 12;
    var idx = 0;
    for (var s = 0; s < 3; s++) {
      path += 'M' + n(bx) + ' ' + floor + 'Q' + n(bx + widths[s] / 2) + ' ' + n(floor - heights[s] * 2) + ' ' + n(bx + widths[s]) + ' ' + floor;
      for (var q = 0; q < steps[s]; q++) {
        var t = (q + 0.5) / steps[s];
        var px = bx + widths[s] * t;
        var py = floor - heights[s] * 4 * t * (1 - t);
        idx++;
        balls += '<circle cx="' + n(px) + '" cy="' + n(py - 8) + '" r="8" fill="' + c[2] + '" fill-opacity="' + n(0.12 + (idx / count) * 0.88) + '"/>';
      }
      bx += widths[s];
      total += widths[s];
    }
    body += '<path d="' + path + '" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3 4" transform="translate(0 -8)"/>' + balls;
    // línea de tiempo con fotogramas clave
    var ty = 232;
    body += '<line x1="24" y1="' + ty + '" x2="276" y2="' + ty + '" stroke="#fff" stroke-opacity="0.45" stroke-width="1.2"/>';
    for (var tx = 24; tx <= 276; tx += 12) {
      var big = ((tx - 24) / 12) % 5 === 0;
      body += '<line x1="' + tx + '" y1="' + (ty - (big ? 6 : 3)) + '" x2="' + tx + '" y2="' + ty + '" stroke="#fff" stroke-opacity="0.4" stroke-width="1"/>';
    }
    var keys = r.int(4, 6);
    for (var k = 0; k < keys; k++) {
      var kx = 36 + ((k + r.range(0.1, 0.9)) / keys) * 230;
      body += diamond(kx, ty, 5.5, r() < 0.65
        ? 'fill="' + c[2] + '"'
        : 'fill="' + DARK + '" stroke="' + c[2] + '" stroke-width="1.4"');
    }
    var ph = r.range(60, 240);
    body += '<line x1="' + n(ph) + '" y1="' + (ty - 14) + '" x2="' + n(ph) + '" y2="' + (ty + 10) + '" stroke="#fff" stroke-width="1.6"/>' +
      poly([[ph - 5, ty - 19], [ph + 5, ty - 19], [ph, ty - 12]], 'fill="#fff"');
    return { defs: defs, body: body };
  };

  MOTIFS.palette = function (r, c) {
    var cx = 150 + r.range(-10, 10);
    var cy = 134 + r.range(-6, 6);
    var outer = r.range(76, 86);
    var inner = outer * r.range(0.46, 0.58);
    var segs = r.pick([10, 12, 12, 16]);
    var start = r.range(0, 360);
    var hue0 = hueOf(c[2]);
    var body = '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(outer + 10) + '" fill="#000" fill-opacity="0.28"/>';
    var gap = 0.03;
    for (var i = 0; i < segs; i++) {
      var a0 = ((start + (i / segs) * 360) * Math.PI) / 180 + gap;
      var a1 = ((start + ((i + 1) / segs) * 360) * Math.PI) / 180 - gap;
      var h = Math.round((hue0 + (i / segs) * 360) % 360);
      body += '<path d="M' + n(cx + Math.cos(a0) * outer) + ' ' + n(cy + Math.sin(a0) * outer) +
        'A' + n(outer) + ' ' + n(outer) + ' 0 0 1 ' + n(cx + Math.cos(a1) * outer) + ' ' + n(cy + Math.sin(a1) * outer) +
        'L' + n(cx + Math.cos(a1) * inner) + ' ' + n(cy + Math.sin(a1) * inner) +
        'A' + n(inner) + ' ' + n(inner) + ' 0 0 0 ' + n(cx + Math.cos(a0) * inner) + ' ' + n(cy + Math.sin(a0) * inner) +
        'Z" fill="hsl(' + h + ',82%,58%)"/>';
      // anillo interior más apagado
      var i2 = inner - 4;
      var i3 = inner * 0.62;
      body += '<path d="M' + n(cx + Math.cos(a0) * i2) + ' ' + n(cy + Math.sin(a0) * i2) +
        'A' + n(i2) + ' ' + n(i2) + ' 0 0 1 ' + n(cx + Math.cos(a1) * i2) + ' ' + n(cy + Math.sin(a1) * i2) +
        'L' + n(cx + Math.cos(a1) * i3) + ' ' + n(cy + Math.sin(a1) * i3) +
        'A' + n(i3) + ' ' + n(i3) + ' 0 0 0 ' + n(cx + Math.cos(a0) * i3) + ' ' + n(cy + Math.sin(a0) * i3) +
        'Z" fill="hsl(' + h + ',55%,78%)" fill-opacity="0.85"/>';
    }
    body += '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(inner * 0.42) + '" fill="' + c[2] + '" stroke="#fff" stroke-width="2"/>';
    // marcador de armonía
    var ma = ((start + r.int(0, segs - 1) * (360 / segs) + 180 / segs) * Math.PI) / 180;
    var mr = (outer + inner) / 2;
    body += '<circle cx="' + n(cx + Math.cos(ma) * mr) + '" cy="' + n(cy + Math.sin(ma) * mr) + '" r="7" fill="none" stroke="#fff" stroke-width="2.2"/>' +
      '<line x1="' + n(cx) + '" y1="' + n(cy) + '" x2="' + n(cx + Math.cos(ma) * (mr - 7)) + '" y2="' + n(cy + Math.sin(ma) * (mr - 7)) + '" stroke="#fff" stroke-opacity="0.7" stroke-width="1"/>';
    // muestras
    var sw = [c[0], mix(c[0], c[1], 0.5), c[1], mix(c[1], c[2], 0.5), c[2]];
    for (var s = 0; s < sw.length; s++) {
      body += '<rect x="' + (75 + s * 31) + '" y="232" width="26" height="18" rx="5" fill="' + sw[s] + '" stroke="#fff" stroke-opacity="0.55" stroke-width="1"/>';
    }
    return { defs: '', body: body };
  };

  MOTIFS.house = function (r, c) {
    var s = 21;
    var w = r.range(3.4, 4.2), d = r.range(2.8, 3.4), h = r.range(1.9, 2.5), rh = d / 2 + r.range(0, 0.5);
    var w2 = r.range(1.6, 2.3), d2 = r.range(1.6, 2.2), h2 = r.range(1.1, 1.6);
    var cx = 150 - ((w + w2 - d) * 0.866 * s) / 2;
    var cy = 132;
    function iso(x, y, z) {
      return [cx + (x - y) * 0.866 * s, cy + (x + y) * 0.5 * s - z * s];
    }
    var wall = mix(c[2], '#ffffff', 0.55);
    var wallL = mix(wall, DARK, 0.18);
    var wallR = mix(wall, DARK, 0.4);
    var roof = c[1];
    var body = '';
    // sol
    var sx = r() < 0.5 ? r.range(50, 85) : r.range(215, 250);
    var sy = r.range(62, 82);
    var sr = r.range(20, 27);
    body += '<circle cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(sr + 12) + '" fill="' + c[2] + '" fill-opacity="0.22"/>' +
      '<circle cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(sr) + '" fill="' + mix(c[2], '#ffffff', 0.25) + '"/>';
    var rays = r.int(8, 12);
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2;
      body += '<line x1="' + n(sx + Math.cos(a) * (sr + 16)) + '" y1="' + n(sy + Math.sin(a) * (sr + 16)) +
        '" x2="' + n(sx + Math.cos(a) * (sr + 24)) + '" y2="' + n(sy + Math.sin(a) * (sr + 24)) +
        '" stroke="' + c[2] + '" stroke-width="2" stroke-linecap="round" stroke-opacity="0.8"/>';
    }
    // parcela
    var m = 1.1;
    body += poly([iso(-m, -m, 0), iso(w + w2 + m, -m, 0), iso(w + w2 + m, d + m, 0), iso(-m, d + m, 0)],
      'fill="' + mix(c[0], '#ffffff', 0.2) + '" fill-opacity="0.55"');
    body += poly([iso(-m, d + m, 0), iso(w + w2 + m, d + m, 0), iso(w + w2 + m, d + m, -0.3), iso(-m, d + m, -0.3)],
      'fill="' + mix(c[0], DARK, 0.45) + '" fill-opacity="0.7"');
    body += poly([iso(w + w2 + m, -m, 0), iso(w + w2 + m, d + m, 0), iso(w + w2 + m, d + m, -0.3), iso(w + w2 + m, -m, -0.3)],
      'fill="' + mix(c[0], DARK, 0.6) + '" fill-opacity="0.7"');
    // bloque principal
    body += poly([iso(0, d, 0), iso(w, d, 0), iso(w, d, h), iso(0, d, h)], 'fill="' + wallL + '"');
    body += poly([iso(w, 0, 0), iso(w, d, 0), iso(w, d, h), iso(w, 0, h)], 'fill="' + wallR + '"');
    // tejado a dos aguas
    body += poly([iso(0, 0, h), iso(w, 0, h), iso(w, d / 2, h + rh), iso(0, d / 2, h + rh)], 'fill="' + mix(roof, DARK, 0.55) + '"');
    body += poly([iso(w, 0, h), iso(w, d, h), iso(w, d / 2, h + rh)], 'fill="' + wallR + '"');
    body += poly([iso(-0.15, d + 0.15, h - 0.1), iso(w + 0.15, d + 0.15, h - 0.1), iso(w + 0.15, d / 2, h + rh), iso(-0.15, d / 2, h + rh)], 'fill="' + roof + '"');
    // puerta y ventanas (cara izquierda, y = d)
    var dx = r.range(0.4, w - 1.6);
    body += poly([iso(dx, d, 0), iso(dx + 0.7, d, 0), iso(dx + 0.7, d, 1.25), iso(dx, d, 1.25)], 'fill="' + mix(roof, DARK, 0.35) + '"');
    var wx = dx + 1.1 < w - 0.9 ? dx + 1.1 : Math.max(0.2, dx - 1.0);
    body += poly([iso(wx, d, 0.75), iso(wx + 0.75, d, 0.75), iso(wx + 0.75, d, 1.4), iso(wx, d, 1.4)], 'fill="' + c[0] + '" stroke="#fff" stroke-width="1"');
    body += poly([iso(w, d * 0.3, 0.8), iso(w, d * 0.3 + 0.8, 0.8), iso(w, d * 0.3 + 0.8, 1.5), iso(w, d * 0.3, 1.5)], 'fill="' + mix(c[0], DARK, 0.25) + '" stroke="#fff" stroke-opacity="0.7" stroke-width="1"');
    // bloque anexo (más cercano, se pinta después)
    var x0 = w, y0 = d - d2;
    body += poly([iso(x0, d, 0), iso(x0 + w2, d, 0), iso(x0 + w2, d, h2), iso(x0, d, h2)], 'fill="' + mix(c[2], '#ffffff', 0.25) + '"');
    body += poly([iso(x0 + w2, y0, 0), iso(x0 + w2, d, 0), iso(x0 + w2, d, h2), iso(x0 + w2, y0, h2)], 'fill="' + mix(c[2], DARK, 0.3) + '"');
    body += poly([iso(x0, y0, h2), iso(x0 + w2, y0, h2), iso(x0 + w2, d, h2), iso(x0, d, h2)], 'fill="' + mix(roof, '#ffffff', 0.25) + '"');
    body += poly([iso(x0 + 0.4, d, 0.5), iso(x0 + w2 - 0.4, d, 0.5), iso(x0 + w2 - 0.4, d, h2 - 0.3), iso(x0 + 0.4, d, h2 - 0.3)], 'fill="' + c[0] + '" fill-opacity="0.85" stroke="#fff" stroke-width="1"');
    // arbolito
    var tp = iso(-0.5, d + 0.5, 0);
    body += '<rect x="' + n(tp[0] - 1.5) + '" y="' + n(tp[1] - 20) + '" width="3" height="20" fill="' + mix(roof, DARK, 0.5) + '"/>' +
      '<circle cx="' + n(tp[0]) + '" cy="' + n(tp[1] - 27) + '" r="' + n(r.range(10, 13)) + '" fill="' + mix(c[0], '#ffffff', 0.3) + '"/>';
    return { defs: '', body: body };
  };

  MOTIFS.west = function (r, c, id) {
    var sx = 150 + r.range(-45, 45);
    var sy = r.range(128, 150);
    var sr = r.range(50, 62);
    var defs = '<linearGradient id="' + id + 'sun" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + mix(c[2], '#ffffff', 0.35) + '"/>' +
      '<stop offset="1" stop-color="' + c[0] + '"/></linearGradient>' +
      '<mask id="' + id + 'sm"><rect width="' + W + '" height="' + H + '" fill="#000"/>' +
      '<circle cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(sr) + '" fill="#fff"/>';
    var bands = r.int(4, 6);
    for (var i = 0; i < bands; i++) {
      var by = sy + sr * 0.05 + i * (sr / bands) * 0.98;
      defs += '<rect x="0" y="' + n(by) + '" width="' + W + '" height="' + n(2 + i * 1.5) + '" fill="#000"/>';
    }
    defs += '</mask>';
    var body = '';
    // estrellas
    for (var s = 0; s < 14; s++) {
      body += '<circle cx="' + n(r.range(10, 290)) + '" cy="' + n(r.range(40, 120)) + '" r="' + n(r.range(0.5, 1.4)) + '" fill="#fff" fill-opacity="' + n(r.range(0.3, 0.9)) + '"/>';
    }
    body += '<circle cx="' + n(sx) + '" cy="' + n(sy) + '" r="' + n(sr + 22) + '" fill="' + c[2] + '" fill-opacity="0.16"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'sun)" mask="url(#' + id + 'sm)"/>';
    function mesas(base, minH, maxH, fill, opacity) {
      var d = 'M0 ' + H + 'L0 ' + base;
      var x = r.range(-20, 15);
      while (x < W) {
        var gapW = r.range(14, 50);
        x += gapW;
        var mh = r.range(minH, maxH);
        var mw = r.range(26, 70);
        var slope = r.range(4, 9);
        d += 'L' + n(x) + ' ' + n(base) + 'L' + n(x + slope) + ' ' + n(base - mh * 0.55) +
          'L' + n(x + slope + 3) + ' ' + n(base - mh) + 'L' + n(x + mw - 3) + ' ' + n(base - mh) +
          'L' + n(x + mw) + ' ' + n(base - mh * 0.5) + 'L' + n(x + mw + slope) + ' ' + n(base);
        x += mw + slope;
      }
      d += 'L' + W + ' ' + base + 'L' + W + ' ' + H + 'Z';
      return '<path d="' + d + '" fill="' + fill + '" fill-opacity="' + opacity + '"/>';
    }
    body += mesas(212, 22, 52, mix(c[1], c[0], 0.35), 0.9);
    body += mesas(232, 28, 70, mix(c[1], DARK, 0.5), 1);
    body += '<rect x="0" y="232" width="' + W + '" height="170" fill="' + mix(c[1], DARK, 0.68) + '"/>';
    for (var g = 0; g < 4; g++) {
      var gy = 240 + g * 7;
      var gx = r.range(10, 160);
      body += '<line x1="' + n(gx) + '" y1="' + gy + '" x2="' + n(gx + r.range(40, 120)) + '" y2="' + gy + '" stroke="' + c[2] + '" stroke-opacity="0.25" stroke-width="1"/>';
    }
    return { defs: defs, body: body };
  };

  MOTIFS.blade = function (r, c, id) {
    var defs = '<linearGradient id="' + id + 'sh" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="' + c[2] + '" stop-opacity="0.25"/></linearGradient>';
    var fx = 150 + r.range(-30, 30);
    var fy = 150 + r.range(-15, 15);
    var body = '<circle cx="' + n(fx) + '" cy="' + n(fy) + '" r="70" fill="' + c[2] + '" fill-opacity="0.12"/>';
    var shards = r.int(7, 10);
    var base = r.range(0, Math.PI * 2);
    for (var i = 0; i < shards; i++) {
      var a = base + (i / shards) * Math.PI * 2 + r.range(-0.25, 0.25);
      var near = r.range(8, 30);
      var far = r.range(70, 150);
      var wdt = r.range(0.05, 0.16);
      var p1 = [fx + Math.cos(a) * near, fy + Math.sin(a) * near];
      var p2 = [fx + Math.cos(a - wdt) * far, fy + Math.sin(a - wdt) * far];
      var p3 = [fx + Math.cos(a + wdt) * far * r.range(0.75, 1), fy + Math.sin(a + wdt) * far];
      var kind = r();
      body += poly([p1, p2, p3], kind < 0.4
        ? 'fill="url(#' + id + 'sh)" fill-opacity="' + n(r.range(0.55, 0.9)) + '"'
        : kind < 0.75
          ? 'fill="' + c[1] + '" fill-opacity="' + n(r.range(0.45, 0.8)) + '"'
          : 'fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1"');
    }
    // corte diagonal
    var sa = r.range(-0.9, -0.5);
    body += '<line x1="' + n(fx - Math.cos(sa) * 190) + '" y1="' + n(fy - Math.sin(sa) * 190) + '" x2="' + n(fx + Math.cos(sa) * 190) + '" y2="' + n(fy + Math.sin(sa) * 190) +
      '" stroke="#fff" stroke-width="1.4" stroke-opacity="0.85"/>';
    // silueta de ciudad
    function skyline(baseY, minH, maxH, fill, opacity) {
      var out = '<g fill="' + fill + '" fill-opacity="' + opacity + '">';
      var x = r.range(-12, 0);
      while (x < W) {
        var bw = r.range(12, 30);
        var bh = r.range(minH, maxH);
        var top = baseY - bh;
        out += '<rect x="' + n(x) + '" y="' + n(top) + '" width="' + n(bw + 0.6) + '" height="' + n(H - top) + '"/>';
        var k = r();
        if (k < 0.2) {
          out += poly([[x + bw * 0.2, top], [x + bw / 2, top - r.range(14, 30)], [x + bw * 0.8, top]], '');
        } else if (k < 0.36) {
          out += '<path d="M' + n(x + 2) + ' ' + n(top) + 'A' + n(bw / 2 - 2) + ' ' + n(bw / 2 - 2) + ' 0 0 1 ' + n(x + bw - 2) + ' ' + n(top) + 'Z"/>' +
            '<rect x="' + n(x + bw / 2 - 0.8) + '" y="' + n(top - bw / 2 - 8) + '" width="1.6" height="10"/>';
        } else if (k < 0.5) {
          out += '<rect x="' + n(x + bw * 0.3) + '" y="' + n(top - 9) + '" width="' + n(bw * 0.4) + '" height="9"/>';
        } else if (k < 0.62) {
          for (var t = 0; t < 3; t++) {
            out += '<rect x="' + n(x + (bw / 3) * t) + '" y="' + n(top - 4) + '" width="' + n(bw / 6) + '" height="4"/>';
          }
        }
        x += bw;
      }
      return out + '</g>';
    }
    body += skyline(236, 14, 62, mix(c[0], DARK, 0.35), 0.75);
    body += skyline(250, 8, 38, mix(c[0], DARK, 0.75), 1);
    return { defs: defs, body: body };
  };

  MOTIFS.wheel = function (r, c, id) {
    var defs = '<radialGradient id="' + id + 'wh" cx="35%" cy="30%" r="80%">' +
      '<stop offset="0" stop-color="' + mix(c[2], '#ffffff', 0.5) + '"/>' +
      '<stop offset="0.6" stop-color="' + c[2] + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[2], DARK, 0.5) + '"/></radialGradient>';
    var body = '';
    function wheel(cx, cy, rad, spin) {
      var out = '<ellipse cx="' + n(cx) + '" cy="' + n(cy + rad + 5) + '" rx="' + n(rad * 0.85) + '" ry="' + n(rad * 0.1) + '" fill="#000" fill-opacity="0.35"/>' +
        '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(rad) + '" fill="url(#' + id + 'wh)"/>' +
        '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(rad * 0.86) + '" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1"/>' +
        '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(rad * 0.56) + '" fill="' + mix(c[1], DARK, 0.7) + '"/>' +
        '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(rad * 0.42) + '" fill="' + mix(c[0], '#ffffff', 0.75) + '"/>';
      var ballsN = 7;
      for (var i = 0; i < ballsN; i++) {
        var a = spin + (i / ballsN) * Math.PI * 2;
        out += '<circle cx="' + n(cx + Math.cos(a) * rad * 0.3) + '" cy="' + n(cy + Math.sin(a) * rad * 0.3) + '" r="' + n(rad * 0.075) + '" fill="' + mix(c[1], DARK, 0.5) + '"/>';
      }
      out += '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(rad * 0.15) + '" fill="' + mix(c[1], DARK, 0.6) + '"/>' +
        '<path d="M' + n(cx - rad * 0.74) + ' ' + n(cy - rad * 0.3) + 'A' + n(rad * 0.8) + ' ' + n(rad * 0.8) + ' 0 0 1 ' + n(cx - rad * 0.2) + ' ' + n(cy - rad * 0.77) +
        '" fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="' + n(rad * 0.07) + '" stroke-linecap="round"/>';
      return out;
    }
    var flip = r() < 0.5;
    var bigR = r.range(54, 64);
    var smallR = r.range(28, 38);
    var bx = flip ? 185 + r.range(-8, 8) : 125 + r.range(-8, 8);
    var by = 235 - bigR - 8;
    var sx = flip ? 82 + r.range(-8, 8) : 222 + r.range(-8, 8);
    var sy = r.range(88, 108);
    // líneas de velocidad
    var lines = r.int(7, 10);
    for (var i = 0; i < lines; i++) {
      var ly = 60 + (i / lines) * 170 + r.range(-4, 4);
      var len = r.range(30, 110);
      var lx = r.range(8, 80);
      body += '<line x1="' + n(lx) + '" y1="' + n(ly) + '" x2="' + n(lx + len) + '" y2="' + n(ly) +
        '" stroke="' + (r() < 0.4 ? c[2] : '#ffffff') + '" stroke-opacity="' + n(r.range(0.2, 0.65)) + '" stroke-width="' + n(r.range(1.5, 4)) + '" stroke-linecap="round"/>';
    }
    body += '<line x1="14" y1="236" x2="286" y2="236" stroke="#fff" stroke-opacity="0.5" stroke-width="1.5" stroke-dasharray="26 8 4 8"/>';
    body += wheel(sx, sy, smallR, r.range(0, 6));
    body += wheel(bx, by, bigR, r.range(0, 6));
    for (var k = 0; k < 5; k++) {
      body += '<circle cx="' + n(bx - bigR - r.range(6, 50)) + '" cy="' + n(236 - r.range(2, 22)) + '" r="' + n(r.range(1, 2.6)) + '" fill="#fff" fill-opacity="0.7"/>';
    }
    return { defs: defs, body: body };
  };

  MOTIFS.tablet = function (r, c, id) {
    var defs = '<linearGradient id="' + id + 'sc" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + mix(c[1], '#ffffff', 0.2) + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[0], DARK, 0.35) + '"/></linearGradient>';
    var rot = r.range(-14, -4);
    var body = '<g transform="rotate(' + n(rot) + ' 150 150)">' +
      '<rect x="48" y="92" width="204" height="138" rx="16" fill="#000" fill-opacity="0.35" transform="translate(6 10)"/>' +
      '<rect x="48" y="92" width="204" height="138" rx="16" fill="#15171f" stroke="#fff" stroke-opacity="0.35" stroke-width="1.2"/>' +
      '<rect x="76" y="104" width="164" height="114" rx="6" fill="url(#' + id + 'sc)"/>';
    // botones laterales
    for (var b = 0; b < 4; b++) {
      body += '<rect x="56" y="' + (112 + b * 26) + '" width="12" height="16" rx="4" fill="#fff" fill-opacity="' + (b === 1 ? '0.7' : '0.22') + '"/>';
    }
    // trazo
    var px = 90, py = r.range(150, 190);
    var d = 'M' + px + ' ' + n(py);
    var endX = px, endY = py;
    var segs = r.int(3, 4);
    for (var i = 0; i < segs; i++) {
      var nx = 90 + ((i + 1) / segs) * r.range(100, 118);
      var ny = r.range(122, 200);
      d += 'S' + n((endX + nx) / 2) + ' ' + n(r.range(112, 210)) + ' ' + n(nx) + ' ' + n(ny);
      endX = nx; endY = ny;
    }
    body += '<path d="' + d + '" fill="none" stroke="' + c[2] + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="1.2" stroke-linecap="round"/>';
    // lápiz: la punta descansa en el final del trazo
    var pa = r.range(-62, -42);
    body += '<g transform="translate(' + n(endX) + ' ' + n(endY) + ') rotate(' + n(pa) + ')">' +
      poly([[0, 0], [14, -4.5], [14, 4.5]], 'fill="' + mix(c[2], '#ffffff', 0.5) + '"') +
      '<rect x="14" y="-5.5" width="128" height="11" rx="3" fill="#f2f3f7"/>' +
      '<rect x="14" y="-5.5" width="128" height="4" rx="2" fill="#fff"/>' +
      '<rect x="36" y="-5.5" width="16" height="11" fill="' + c[2] + '"/>' +
      '<rect x="132" y="-5.5" width="10" height="11" rx="3" fill="' + mix(c[1], DARK, 0.4) + '"/>' +
      '</g></g>';
    for (var k = 0; k < 4; k++) {
      body += sparkle(r.range(30, 270), r.range(50, 90), r.range(3, 7), '#fff', n(r.range(0.4, 0.9)));
    }
    return { defs: defs, body: body };
  };

  MOTIFS.portfolio = function (r, c, id) {
    var defs = '<linearGradient id="' + id + 'im" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c[2] + '"/><stop offset="1" stop-color="' + c[0] + '"/></linearGradient>';
    var body = '';
    var rots = [r.range(-20, -11), r.range(-5, 3), r.range(8, 16)];
    var offs = [[-34, 8], [0, 0], [30, 6]];
    var order = r() < 0.5 ? [0, 2, 1] : [2, 0, 1];
    for (var i = 0; i < 3; i++) {
      var k = order[i];
      var top = i === 2;
      var x = 150 + offs[k][0] - 58;
      var y = 150 + offs[k][1] - 76;
      body += '<g transform="rotate(' + n(rots[k]) + ' ' + n(x + 58) + ' ' + n(y + 76) + ')">' +
        '<rect x="' + n(x + 4) + '" y="' + n(y + 7) + '" width="116" height="152" rx="10" fill="#000" fill-opacity="0.3"/>' +
        '<rect x="' + n(x) + '" y="' + n(y) + '" width="116" height="152" rx="10" fill="' + (top ? '#f6f6fa' : mix(c[1], '#ffffff', i === 0 ? 0.55 : 0.75)) + '"/>';
      if (top) {
        body += '<rect x="' + n(x + 9) + '" y="' + n(y + 9) + '" width="98" height="74" rx="6" fill="url(#' + id + 'im)"/>' +
          '<circle cx="' + n(x + 34) + '" cy="' + n(y + 36) + '" r="10" fill="#fff" fill-opacity="0.85"/>' +
          poly([[x + 9, y + 83], [x + 46, y + 48], [x + 70, y + 70], [x + 86, y + 58], [x + 107, y + 78], [x + 107, y + 83]], 'fill="#000" fill-opacity="0.28"') +
          '<rect x="' + n(x + 9) + '" y="' + n(y + 94) + '" width="' + n(r.range(60, 90)) + '" height="8" rx="4" fill="#1c1f29"/>' +
          '<rect x="' + n(x + 9) + '" y="' + n(y + 108) + '" width="' + n(r.range(40, 75)) + '" height="5" rx="2.5" fill="#1c1f29" fill-opacity="0.35"/>' +
          '<rect x="' + n(x + 9) + '" y="' + n(y + 118) + '" width="' + n(r.range(50, 95)) + '" height="5" rx="2.5" fill="#1c1f29" fill-opacity="0.35"/>' +
          '<rect x="' + n(x + 9) + '" y="' + n(y + 131) + '" width="36" height="12" rx="6" fill="' + c[0] + '"/>';
      }
      body += '</g>';
    }
    var sparks = r.int(5, 8);
    for (var s = 0; s < sparks; s++) {
      var left = s % 2 === 0;
      body += sparkle(left ? r.range(22, 78) : r.range(222, 280), r.range(70, 240), r.range(4, 11), s % 3 === 0 ? c[2] : '#ffffff', n(r.range(0.55, 1)));
    }
    // cinta "TOP" (texto genérico, no es ninguna marca)
    body += '<g transform="translate(252 48) rotate(45)">' +
      '<rect x="-80" y="-13" width="160" height="26" fill="#ffd23f"/>' +
      '<rect x="-80" y="-10" width="160" height="1" fill="#0b0c10" fill-opacity="0.35"/>' +
      '<rect x="-80" y="9" width="160" height="1" fill="#0b0c10" fill-opacity="0.35"/>' +
      '<text x="0" y="5" text-anchor="middle" font-family="\'Space Grotesk\',\'Inter\',system-ui,sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="#0b0c10">TOP</text>' +
      '</g>';
    return { defs: defs, body: body };
  };

  MOTIFS.book = function (r, c, id) {
    var defs = '<linearGradient id="' + id + 'bk" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + mix(c[1], '#ffffff', 0.18) + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[1], DARK, 0.3) + '"/></linearGradient>' +
      '<clipPath id="' + id + 'bc"><rect x="84" y="52" width="136" height="186" rx="4"/></clipPath>';
    var rot = r.range(-9, 9);
    var body = '<g transform="rotate(' + n(rot) + ' 150 145)">' +
      '<rect x="92" y="64" width="140" height="186" rx="4" fill="#000" fill-opacity="0.35"/>' +
      // canto de páginas
      '<rect x="88" y="56" width="138" height="186" rx="3" fill="#ece7dc"/>';
    for (var p = 0; p < 4; p++) {
      body += '<line x1="' + (221 + p * 1.4) + '" y1="60" x2="' + (221 + p * 1.4) + '" y2="240" stroke="#000" stroke-opacity="0.12" stroke-width="0.6"/>';
    }
    body += '<rect x="84" y="52" width="136" height="186" rx="4" fill="url(#' + id + 'bk)"/>' +
      '<g clip-path="url(#' + id + 'bc)">';
    var style = r.int(0, 2);
    if (style === 0) {
      var y = 52 + r.range(60, 80);
      var stripes = r.int(3, 6);
      for (var i = 0; i < stripes; i++) {
        var sh = r.range(6, 20);
        body += '<rect x="84" y="' + n(y) + '" width="136" height="' + n(sh) + '" fill="' + (i % 2 ? c[0] : c[2]) + '" fill-opacity="' + n(r.range(0.7, 1)) + '"/>';
        y += sh + r.range(3, 9);
      }
      body += '<circle cx="158" cy="' + n(r.range(84, 96)) + '" r="' + n(r.range(15, 21)) + '" fill="' + c[2] + '"/>';
    } else if (style === 1) {
      var rings = r.int(4, 6);
      for (var q = rings; q >= 1; q--) {
        body += '<circle cx="158" cy="150" r="' + n(q * 15) + '" fill="' + (q % 2 ? c[2] : c[0]) + '" fill-opacity="' + (q % 2 ? '0.95' : '0.85') + '"/>';
      }
    } else {
      var cols = r.int(4, 6);
      var cw = 120 / cols;
      for (var k = 0; k < cols; k++) {
        var ch = r.range(40, 130);
        body += '<rect x="' + n(100 + k * cw + 1.5) + '" y="' + n(225 - ch) + '" width="' + n(cw - 3) + '" height="' + n(ch) + '" rx="' + n((cw - 3) / 2) + '" fill="' +
          mix(c[0], c[2], k / (cols - 1)) + '"/>';
      }
    }
    body += '</g>' +
      // lomo
      '<rect x="84" y="52" width="14" height="186" fill="#000" fill-opacity="0.28"/>' +
      '<line x1="98.5" y1="52" x2="98.5" y2="238" stroke="#fff" stroke-opacity="0.25" stroke-width="1"/>' +
      '<rect x="106" y="62" width="104" height="166" rx="2" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="0.8"/>' +
      // marcapáginas
      poly([[190, 238], [190, 262], [196, 255], [202, 262], [202, 238]], 'fill="' + c[2] + '"') +
      '</g>';
    return { defs: defs, body: body };
  };

  MOTIFS.generic = function (r, c) {
    var cx = 150 + r.range(-30, 30);
    var cy = 140 + r.range(-20, 20);
    var body = '';
    for (var gx = 30; gx <= 270; gx += 20) {
      for (var gy = 50; gy <= 250; gy += 20) {
        body += '<circle cx="' + gx + '" cy="' + gy + '" r="1" fill="#fff" fill-opacity="0.22"/>';
      }
    }
    var rings = r.int(4, 7);
    for (var i = rings; i >= 1; i--) {
      body += '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(i * 15) + '" fill="' + (i === 1 ? c[2] : 'none') +
        '" stroke="' + (i % 2 ? c[2] : '#ffffff') + '" stroke-opacity="' + n(0.3 + 0.6 / i) + '" stroke-width="' + (i % 2 ? 2 : 1) + '"/>';
    }
    var shapes = r.int(3, 5);
    for (var s = 0; s < shapes; s++) {
      var x = r.range(40, 260), y = r.range(60, 230), size = r.range(14, 34);
      body += '<rect x="' + n(x - size / 2) + '" y="' + n(y - size / 2) + '" width="' + n(size) + '" height="' + n(size) + '" rx="4" transform="rotate(' + n(r.range(0, 90)) + ' ' + n(x) + ' ' + n(y) +
        ')" fill="' + (s % 2 ? c[1] : 'none') + '" fill-opacity="0.7" stroke="#fff" stroke-opacity="0.6" stroke-width="1.2"/>';
    }
    body += sparkle(cx + r.range(50, 80), cy - r.range(40, 70), 10, '#fff', '0.9');
    return { defs: '', body: body };
  };

  /* ---------- título ---------- */

  var MAX_TEXT_W = 258;
  var CHAR_W = 0.6; // ancho medio de carácter estimado para la fuente display en negrita

  function layoutTitle(name) {
    var words = String(name).trim().split(/\s+/).filter(Boolean);
    if (!words.length) words = ['Producto'];
    var best = null;
    var maxLines = Math.min(3, words.length);
    for (var lines = 1; lines <= maxLines; lines++) {
      var split = splitBalanced(words, lines);
      var longest = 0;
      for (var i = 0; i < split.length; i++) longest = Math.max(longest, split[i].length);
      var size = Math.min(38, MAX_TEXT_W / (longest * CHAR_W), 100 / (lines * 1.06));
      if (!best || size > best.size + 0.5) best = { lines: split, size: size, longest: longest };
    }
    best.squeeze = best.size < 13;
    best.size = Math.max(13, Math.round(best.size * 10) / 10);
    return best;
  }

  // Reparte las palabras en k líneas minimizando la línea más larga.
  function splitBalanced(words, k) {
    var count = words.length;
    var len = function (i, j) { // caracteres de words[i..j) con espacios
      var t = j - i - 1;
      for (var x = i; x < j; x++) t += words[x].length;
      return t;
    };
    var cost = [];
    var cut = [];
    for (var a = 0; a <= k; a++) { cost.push([]); cut.push([]); }
    for (var j = 1; j <= count; j++) cost[1][j] = len(0, j);
    for (var l = 2; l <= k; l++) {
      for (var e = l; e <= count; e++) {
        var bestCost = Infinity, bestCut = l - 1;
        for (var s = l - 1; s < e; s++) {
          var v = Math.max(cost[l - 1][s], len(s, e));
          if (v < bestCost) { bestCost = v; bestCut = s; }
        }
        cost[l][e] = bestCost;
        cut[l][e] = bestCut;
      }
    }
    var out = [];
    var end = count;
    for (var m = k; m >= 1; m--) {
      var start = m === 1 ? 0 : cut[m][end];
      out.unshift(words.slice(start, end).join(' '));
      end = start;
    }
    return out;
  }

  /* ---------- API ---------- */

  function svg(product) {
    var p = product && typeof product === 'object' ? product : {};
    var pid = String(p.id == null || p.id === '' ? (p.name || 'producto') : p.id);
    var name = String(p.name == null || p.name === '' ? 'Producto misterioso' : p.name);
    var motif = Object.prototype.hasOwnProperty.call(MOTIFS, p.motif) ? p.motif : 'generic';
    var defaults = DEFAULT_COLORS[motif];
    var c = [];
    for (var i = 0; i < 3; i++) {
      var parsed = Array.isArray(p.colors) ? parseHex(p.colors[i]) : null;
      c.push(parsed ? toHex(parsed) : defaults[i]);
    }
    var catKey = String(p.category == null ? '' : p.category);
    var label = Object.prototype.hasOwnProperty.call(CATEGORY_LABELS, catKey)
      ? CATEGORY_LABELS[catKey]
      : (catKey ? catKey.toUpperCase().slice(0, 18) : 'OFERTA');

    counter += 1;
    var id = 'kc-' + (pid.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x') + '-' + counter + '-';
    var seed = hash(pid);
    var r = makeRng(seed);

    var ang = r.range(0, Math.PI * 2);
    var gx = Math.cos(ang) * 0.5, gy = Math.sin(ang) * 0.5;
    var art = MOTIFS[motif](makeRng(hash(pid + '|' + motif)), c, id);
    var title = layoutTitle(name);
    var serial = ('000' + (seed % 9999)).slice(-4);

    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' +
      esc('Portada ilustrada: ' + name) + '" focusable="false">';

    out += '<defs>' +
      '<linearGradient id="' + id + 'bg" x1="' + n(0.5 - gx) + '" y1="' + n(0.5 - gy) + '" x2="' + n(0.5 + gx) + '" y2="' + n(0.5 + gy) + '">' +
      '<stop offset="0" stop-color="' + mix(c[0], DARK, 0.18) + '"/>' +
      '<stop offset="1" stop-color="' + mix(c[1], DARK, 0.55) + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g1"><stop offset="0" stop-color="' + c[1] + '" stop-opacity="0.75"/><stop offset="1" stop-color="' + c[1] + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'g2"><stop offset="0" stop-color="' + c[2] + '" stop-opacity="0.4"/><stop offset="1" stop-color="' + c[2] + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'fd" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + DARK + '" stop-opacity="0"/>' +
      '<stop offset="0.5" stop-color="' + DARK + '" stop-opacity="0.78"/>' +
      '<stop offset="1" stop-color="' + DARK + '" stop-opacity="0.96"/></linearGradient>' +
      '<filter id="' + id + 'gr" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="' + (seed % 997) + '" result="t"/>' +
      '<feColorMatrix in="t" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.6 0.6 0 0 -0.35"/></filter>' +
      '<clipPath id="' + id + 'cp"><rect width="' + W + '" height="' + H + '"/></clipPath>' +
      art.defs + '</defs>';

    out += '<g clip-path="url(#' + id + 'cp)">' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'bg)"/>' +
      '<circle cx="' + n(r.range(20, 280)) + '" cy="' + n(r.range(20, 170)) + '" r="' + n(r.range(120, 180)) + '" fill="url(#' + id + 'g1)"/>' +
      '<circle cx="' + n(r.range(20, 280)) + '" cy="' + n(r.range(120, 300)) + '" r="' + n(r.range(110, 170)) + '" fill="url(#' + id + 'g2)"/>' +
      '<g>' + art.body + '</g>' +
      '<rect x="0" y="190" width="' + W + '" height="210" fill="url(#' + id + 'fd)"/>' +
      '<rect width="' + W + '" height="' + H + '" filter="url(#' + id + 'gr)" opacity="0.16"/>' +
      '<rect x="0.75" y="0.75" width="' + (W - 1.5) + '" height="' + (H - 1.5) + '" fill="none" stroke="#fff" stroke-opacity="0.1" stroke-width="1.5"/>';

    // etiqueta de categoría
    var pillW = Math.round(label.length * 6.9 + 20);
    out += '<rect x="16" y="16" width="' + pillW + '" height="20" rx="10" fill="' + DARK + '" fill-opacity="0.55" stroke="#fff" stroke-opacity="0.25" stroke-width="1"/>' +
      '<text x="' + (16 + pillW / 2) + '" y="29.6" text-anchor="middle" font-family="\'Inter\',system-ui,sans-serif" font-size="9" font-weight="700" letter-spacing="1.4" fill="#fff">' + esc(label) + '</text>';

    // título
    var lh = title.size * 1.06;
    var lastBaseline = 358;
    out += '<rect x="20" y="' + n(lastBaseline - lh * (title.lines.length - 1) - title.size - 9) + '" width="26" height="3" rx="1.5" fill="' + c[2] + '"/>';
    out += '<text font-family="\'Space Grotesk\',\'Inter\',system-ui,sans-serif" font-size="' + n(title.size) + '" font-weight="700" letter-spacing="-0.4" fill="#fff">';
    for (var t = 0; t < title.lines.length; t++) {
      var line = title.lines[t];
      var fit = title.squeeze && line.length * CHAR_W * title.size > MAX_TEXT_W
        ? ' textLength="' + MAX_TEXT_W + '" lengthAdjust="spacingAndGlyphs"' : '';
      out += '<tspan x="20" y="' + n(lastBaseline - lh * (title.lines.length - 1 - t)) + '"' + fit + '>' + esc(line) + '</tspan>';
    }
    out += '</text>';

    // pie de imprenta
    out += '<line x1="20" y1="371" x2="280" y2="371" stroke="#fff" stroke-opacity="0.18" stroke-width="1"/>' +
      '<circle cx="23.5" cy="383.5" r="3" fill="' + c[2] + '"/>' +
      '<text x="32" y="386" font-family="\'Inter\',system-ui,sans-serif" font-size="7" font-weight="600" letter-spacing="2.4" fill="#fff" fill-opacity="0.7">KEYFRAME OUTLET</text>' +
      '<text x="280" y="386" text-anchor="end" font-family="\'Inter\',system-ui,sans-serif" font-size="7" font-weight="600" letter-spacing="1.5" fill="#fff" fill-opacity="0.45">N.º ' + serial + '</text>';

    out += '</g></svg>';
    return out;
  }

  root.Covers = { svg: svg };
})(typeof window !== 'undefined' ? window : this);
