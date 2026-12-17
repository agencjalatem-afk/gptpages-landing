/* GPT Pages – strona główna. Bez zależności i bez kroku budowania.
   Grafiki („pole sygnałowe” i obiekty z punktów) rysuje ten plik według receptur z DESIGN.md. */
(function () {
  'use strict';

  var CONFIG = {
    // Identyfikator Google Analytics 4, np. 'G-ABC123XYZ'. Pusty = brak analityki i brak banera zgody.
    gaId: ''
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var LATTICE = 6; // rozstaw siatki punktów w px CSS

  /* ---------- Polska typografia: bez spójników na końcu wiersza ---------- */
  function nbsp(text) { return text.replace(/(^|[\s(„])([aiouwzAIOUWZ]) (?=\S)/g, '$1$2\u00A0'); }
  [$('main'), $('#tpl-site').content].forEach(function (root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) node.nodeValue = nbsp(node.nodeValue);
  });

  /* ---------- Pole sygnałowe: siatka 6 px, puste znaczniki + jasne wstęgi ---------- */
  (function signalField() {
    var host = $('[data-field]');
    if (!host) return;
    var canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    host.appendChild(canvas);

    // Szerokie elipsy światła, pochylone od lewego dołu do prawego góry.
    // [x, y (ułamek ekranu), szerokość, wysokość (px przy 1440), siła]
    var lights = [
      [0.55, 0.42, 620, 230, 0.95],
      [0.66, 0.64, 520, 190, 0.80],
      [0.44, 0.70, 420, 150, 0.55],
      [0.78, 0.30, 440, 160, 0.70],
      [0.34, 0.22, 360, 130, 0.45],
      [0.60, 0.88, 460, 150, 0.50],
      [0.22, 0.55, 320, 120, 0.35]
    ];
    var ANGLE = -32 * Math.PI / 180;
    var cosA = Math.cos(ANGLE), sinA = Math.sin(ANGLE);

    // Deterministyczny szum: nierówne wstęgi i kieszenie między nimi.
    function noise(x, y) {
      var s = Math.sin(x * 0.0123 + y * 0.0071) * 0.5 + Math.sin(x * 0.0047 - y * 0.0161 + 1.7) * 0.5;
      return 0.75 + 0.25 * s;
    }

    var lastW = 0;
    function draw() {
      var w = window.innerWidth, h = window.innerHeight;
      if (w === lastW && canvas.height) return;
      lastW = w;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var k = Math.max(w / 1440, 0.45);
      var edge = Math.max(w * 0.16, 60);

      for (var y = LATTICE / 2; y < h; y += LATTICE) {
        for (var x = LATTICE / 2; x < w; x += LATTICE) {
          // wygaszenie na skrajach
          var side = Math.min(1, x / edge, (w - x) / edge);
          side = side * side * (3 - 2 * side);
          if (side <= 0.01) continue;

          // światło z elips (miękkie opadanie, łączone jak warstwy)
          var dark = 1;
          for (var i = 0; i < lights.length; i++) {
            var L = lights[i];
            var dx = x - L[0] * w, dy = y - L[1] * h;
            var u = dx * cosA - dy * sinA, v = dx * sinA + dy * cosA;
            var rx = L[2] * k / 2, ry = L[3] * k / 2;
            var d2 = (u * u) / (rx * rx) + (v * v) / (ry * ry);
            dark *= 1 - L[4] * Math.exp(-d2 * 1.6);
          }
          var light = (1 - dark) * noise(x, y) * side;

          // warstwa pustych znaczników
          ctx.globalAlpha = 0.18 * side * (0.75 + 0.5 * Math.min(1, light * 1.5));
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x - 1, y - 1, 2, 2);

          // warstwa pełnych znaczników, tylko w świetle
          if (light > 0.04) {
            ctx.globalAlpha = Math.min(0.35, light * 0.6);
            ctx.fillStyle = '#fff';
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
      }
      ctx.globalAlpha = 1;
    }
    draw();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });

    // Pole widać tylko pod otwarciem i definicją
    var on = $$('[data-field-on]');
    if ('IntersectionObserver' in window) {
      var visible = new Set();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
        host.classList.toggle('is-off', visible.size === 0);
      }, { threshold: 0 });
      on.forEach(function (el) { io.observe(el); });
    }
  })();

  /* ---------- Obiekty z punktów: bryła rysowana, potem próbkowana na siatkę ---------- */
  var SHAPES = {
    bubble: function () {
      var o = new Path2D();
      o.roundRect ? o.roundRect(22, 88, 196, 144, 26) : o.rect(22, 88, 196, 144);
      var tail = new Path2D('M58 226 L48 282 L108 226 Z');
      var holes = [78, 120, 162].map(function (cx) { var p = new Path2D(); p.arc(cx, 160, 13, 0, Math.PI * 2); return p; });
      return { parts: [o, tail], holes: holes };
    },
    cursor: function () {
      var o = new Path2D('M66 52 L66 272 L116 224 L150 298 L184 283 L150 210 L218 210 Z');
      var hole = new Path2D('M86 102 L86 222 L118 191 L150 260 L158 256 L126 188 L170 188 Z');
      return { parts: [o], holes: [hole] };
    },
    clock: function () {
      var o = new Path2D(); o.arc(120, 172, 104, 0, Math.PI * 2);
      var ring = new Path2D(); ring.arc(120, 172, 86, 0, Math.PI * 2); ring.arc(120, 172, 80, 0, Math.PI * 2, true);
      var hour = new Path2D(); hour.rect(113, 112, 14, 66);
      var min = new Path2D(); min.rect(120, 165, 62, 14);
      var hub = new Path2D(); hub.arc(120, 172, 13, 0, Math.PI * 2);
      return { parts: [o], holes: [ring, hour, min, hub] };
    },
    globe: function () {
      var o = new Path2D(); o.arc(120, 172, 104, 0, Math.PI * 2);
      var mer = new Path2D(); mer.ellipse(120, 172, 50, 104, 0, 0, Math.PI * 2); mer.ellipse(120, 172, 40, 104, 0, 0, Math.PI * 2, true);
      var axis = new Path2D(); axis.rect(114, 60, 12, 230);
      var eq = new Path2D(); eq.rect(10, 166, 220, 12);
      var n = new Path2D(); n.rect(10, 112, 220, 9);
      var s = new Path2D(); s.rect(10, 223, 220, 9);
      return { parts: [o], holes: [mer, axis, eq, n, s] };
    }
  };

  function renderObject(canvas) {
    var make = SHAPES[canvas.dataset.object];
    if (!make) return;
    var W = 250, H = 330, DEPTH = 18;
    var shape = make();

    // 1. bryła w odcieniach szarości (poza ekranem)
    var src = document.createElement('canvas');
    src.width = W; src.height = H;
    var s = src.getContext('2d');
    for (var d = DEPTH; d >= 1; d--) {           // bok: przesunięte warstwy, dużo ciemniejsze
      s.save();
      s.translate(d, -d * 0.55);
      var g = 70 + Math.round((DEPTH - d) * 2.2);
      s.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
      shape.parts.forEach(function (p) { s.fill(p); });
      s.restore();
    }
    var grad = s.createLinearGradient(30, 60, 220, 300);  // front: biel od lewej góry do szarości
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#d6d6d6');
    grad.addColorStop(1, '#7a7a7a');
    s.fillStyle = grad;
    shape.parts.forEach(function (p) { s.fill(p); });
    s.globalCompositeOperation = 'destination-out';   // wycięcia na wylot
    for (var d2 = 0; d2 <= DEPTH; d2++) {
      s.save(); s.translate(d2, -d2 * 0.55);
      shape.holes.forEach(function (p) { s.fill(p); });
      s.restore();
    }
    var px = s.getImageData(0, 0, W, H).data;

    // 2. próbkowanie na siatkę 6 px
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    var c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#fff';
    c.strokeStyle = '#fff';
    for (var y = LATTICE / 2; y < H; y += LATTICE) {
      for (var x = LATTICE / 2; x < W; x += LATTICE) {
        var i = ((y | 0) * W + (x | 0)) * 4;
        var lum = (px[i] / 255) * (px[i + 3] / 255);
        if (lum > 0.72) { c.globalAlpha = lum; c.fillRect(x - 1.5, y - 1.5, 3, 3); }
        else if (lum > 0.5) { c.globalAlpha = lum * 0.9; c.fillRect(x - 1, y - 1, 2, 2); }
        else if (lum > 0.24) { c.globalAlpha = lum * 1.1; c.lineWidth = 0.6; c.strokeRect(x - 1, y - 1, 2, 2); }
      }
    }
    c.globalAlpha = 1;
  }
  $$('canvas[data-object]').forEach(renderObject);

  /* ---------- Rozdziały: przypięta scena, slajdy zmieniane przewijaniem i znacznikami ---------- */
  (function chapters() {
    var section = $('[data-chapters]');
    if (!section) return;
    var track = $('[data-track]', section);
    var ticks = $$('[data-tick]', section);
    var slides = $$('.chapter', section);
    var count = slides.length, current = -1;

    function setSlide(i) {
      if (i === current) return;
      current = i;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      ticks.forEach(function (t, n) { t.setAttribute('aria-current', String(n === i)); });
      slides.forEach(function (sl, n) { sl.setAttribute('aria-hidden', String(n !== i)); });
    }
    function range() { return section.offsetHeight - window.innerHeight; }
    function onScroll() {
      var p = (window.scrollY - section.offsetTop) / Math.max(1, range());
      setSlide(Math.max(0, Math.min(count - 1, Math.floor(p * count))));
    }
    ticks.forEach(function (t) {
      t.addEventListener('click', function () {
        var i = +t.dataset.tick;
        window.scrollTo({ top: section.offsetTop + range() * (i + 0.5) / count, behavior: reduceMotion ? 'auto' : 'smooth' });
        setSlide(i);
      });
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  })();

  /* ---------- „Zmiana to jedno zdanie”: klikasz zdanie, strona się zmienia ---------- */
  (function tryIt() {
    var scroller = $('[data-try-site]');
    if (!scroller) return;
    scroller.appendChild($('#tpl-site').content.cloneNode(true));
    var blocks = {}, texts = {}, initial = {};
    $$('[data-block]', scroller).forEach(function (el) { blocks[el.dataset.block] = el; });
    $$('[data-text]', scroller).forEach(function (el) { texts[el.dataset.text] = el; initial[el.dataset.text] = el.textContent; });

    function reveal(el) {
      var boxTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      scroller.scrollTo({ top: Math.max(0, boxTop - 24), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    function flash(el) {
      var target = el.closest('section') || el;
      target.classList.remove('is-changed');
      void target.offsetWidth;
      target.classList.add('is-changed');
      setTimeout(function () { target.classList.remove('is-changed'); }, 3500);
    }
    var site = {
      reset: function () {
        Object.keys(blocks).forEach(function (k) {
          blocks[k].hidden = (k === 'pricing' || k === 'svc4');
          blocks[k].classList.remove('is-changed', 'is-entering');
        });
        Object.keys(texts).forEach(function (k) { texts[k].textContent = initial[k]; });
        scroller.scrollTop = 0;
      },
      show: function (name) { var el = blocks[name]; el.hidden = false; el.classList.add('is-entering'); reveal(el); flash(el); },
      set: function (name, value) { var el = texts[name]; el.textContent = nbsp(value); reveal(el); flash(el); }
    };
    site.reset();

    var status = $('[data-try-status]');
    var publish = $('[data-try-publish]');
    var reply = $('[data-try-reply]');
    var buttons = $$('[data-say]');
    var isPhone = window.matchMedia('(max-width: 1100px)');

    function setStatus(state) {
      status.dataset.state = state;
      $('b', status).textContent = state === 'live' ? 'Na żywo' : 'Wersja robocza';
    }

    var actions = {
      hours:    { cost: '1 zmiana', text: 'Gotowe, sobota jest już w godzinach otwarcia.', run: function () { site.set('sat', 'Sobota 8:00–14:00'); } },
      headline: { cost: '1 zmiana', text: 'Gotowe, nowy nagłówek jest już w podglądzie.', run: function () { site.set('headline', 'Mechanika i serwis opon na Ruczaju'); } },
      service:  { cost: '1 zmiana', text: 'Dopisane. Geometria kół jest już wśród usług.', run: function () { site.show('svc4'); } },
      pricing:  { cost: '2 zmiany', text: 'Cennik jest już na stronie, zaraz pod usługami.', run: function () { site.show('pricing'); } }
    };

    function say(text, cost, withReset) {
      reply.textContent = '';
      var p = document.createElement('p');
      p.textContent = nbsp(text);
      if (cost) { var b = document.createElement('b'); b.className = 't-mono'; b.textContent = cost; p.appendChild(b); }
      reply.appendChild(p);
      if (withReset) {
        var again = document.createElement('button');
        again.type = 'button';
        again.className = 'ulink t-mono';
        again.textContent = 'Zacznij od nowa';
        again.addEventListener('click', reset);
        reply.appendChild(again);
      }
    }
    function reset() {
      site.reset();
      setStatus('live');
      publish.hidden = true;
      reply.textContent = '';
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); b.disabled = false; });
      buttons[0].focus();
    }
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        var a = actions[btn.dataset.say];
        btn.setAttribute('aria-pressed', 'true');
        btn.disabled = true;
        if (isPhone.matches) scroller.closest('.frame').scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
        a.run();
        setStatus('draft');
        publish.hidden = false;
        say(a.text + ' Sprawdź podgląd i kliknij Opublikuj.', a.cost, false);
      });
    });
    publish.addEventListener('click', function () {
      setStatus('live');
      publish.hidden = true;
      say('Opublikowane. Zmiany widzą już odwiedzający stronę.', '', buttons.every(function (b) { return b.disabled; }));
    });
  })();

  /* ---------- Analityka: ładowana dopiero po zgodzie ---------- */
  (function analytics() {
    if (!CONFIG.gaId) return;
    var KEY = 'gptpages-zgoda';
    var banner = $('[data-consent]');
    function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* tryb prywatny */ } }

    function loadGA() {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.gaId);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', CONFIG.gaId);
      document.addEventListener('click', function (e) {
        var cta = e.target.closest('[data-cta]');
        if (cta) window.gtag('event', 'cta_click', { miejsce: cta.dataset.cta });
      });
    }

    var choice = read();
    if (choice === 'tak') return loadGA();
    if (choice === 'nie') return;
    banner.hidden = false;
    $('[data-consent-yes]').addEventListener('click', function () { save('tak'); banner.hidden = true; loadGA(); });
    $('[data-consent-no]').addEventListener('click', function () { save('nie'); banner.hidden = true; });
  })();
})();
