/* GPT Pages – strona główna. Bez zależności i bez kroku budowania. */
(function () {
  'use strict';

  var CONFIG = {
    // Identyfikator Google Analytics 4, np. 'G-ABC123XYZ'. Pusty = brak analityki i brak banera zgody.
    gaId: ''
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Nagłówek: tło po przewinięciu ---------- */
  var top = $('[data-top]');
  function onScroll() { top.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Polska typografia: bez spójników na końcu wiersza ---------- */
  function nbsp(text) { return text.replace(/(^|[\s(„])([aiouwzAIOUWZ]) (?=\S)/g, '$1$2\u00A0'); }
  [$('main'), $('#tpl-site').content].forEach(function (root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) node.nodeValue = nbsp(node.nodeValue);
  });

  /* ---------- Przykładowa strona w ramce ---------- */
  function createSite(scroller, startFull) {
    scroller.appendChild($('#tpl-site').content.cloneNode(true));
    var blocks = {}, texts = {}, initial = {};
    $$('[data-block]', scroller).forEach(function (el) { blocks[el.dataset.block] = el; });
    $$('[data-text]', scroller).forEach(function (el) { texts[el.dataset.text] = el; initial[el.dataset.text] = el.textContent; });
    var empty = $('[data-empty]', scroller);

    function reveal(el) {
      var boxTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
      scroller.scrollTo({ top: Math.max(0, boxTop - 24), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    function flash(el) {
      el.classList.remove('is-changed');
      void el.offsetWidth; // restart animacji
      el.classList.add('is-changed');
      setTimeout(function () { el.classList.remove('is-changed'); }, 3300);
    }

    var api = {
      reset: function () {
        Object.keys(blocks).forEach(function (k) {
          blocks[k].hidden = startFull ? (k === 'pricing' || k === 'svc4') : true;
          blocks[k].classList.remove('is-changed', 'is-entering');
        });
        Object.keys(texts).forEach(function (k) { texts[k].textContent = initial[k]; });
        empty.hidden = !!startFull;
        scroller.scrollTop = 0;
      },
      show: function (name) {
        var el = blocks[name];
        empty.hidden = true;
        el.hidden = false;
        el.classList.add('is-entering');
        reveal(el);
        flash(el);
      },
      set: function (name, value) {
        var el = texts[name];
        el.textContent = nbsp(value);
        reveal(el);
        flash(el);
      },
      showAll: function () {
        Object.keys(blocks).forEach(function (k) { blocks[k].hidden = (k === 'pricing' || k === 'svc4'); });
        empty.hidden = true;
      }
    };
    api.reset();
    return api;
  }

  function setStatus(el, state) {
    var labels = { empty: 'Nowa strona', draft: 'Wersja robocza', live: 'Na żywo' };
    el.dataset.state = state;
    $('b', el).textContent = labels[state];
  }

  /* ---------- Pokaz w hero: strona powstaje w trakcie rozmowy ---------- */
  (function heroDemo() {
    var chat = $('[data-demo-chat]');
    var status = $('[data-demo-status]');
    var publish = $('[data-demo-publish]');
    var toggle = $('[data-demo-toggle]');
    var site = createSite($('[data-demo-site]'), false);

    var script = [
      { bot: 'Jaką stronę robimy?' },
      { user: 'Warsztat samochodowy w Krakowie. Nazywa się Serwis Rondo.', then: function () { site.show('hero'); setStatus(status, 'draft'); } },
      { bot: 'Jest początek. Czym dokładnie się zajmujecie?' },
      { user: 'Mechanika, wymiana opon i serwis klimatyzacji.', then: function () { site.show('services'); } },
      { bot: 'Dodane. Jak klienci mają się z Wami kontaktować?' },
      { user: 'Telefonicznie, od poniedziałku do piątku, 8–17.', then: function () { site.show('contact'); } },
      { bot: 'Gotowe. Sprawdź podgląd i opublikuj, kiedy zechcesz.', then: function () { publish.hidden = false; } }
    ];

    function addMsg(kind, text) {
      var p = document.createElement('p');
      p.className = 'msg msg--' + kind;
      p.textContent = nbsp(text || '');
      chat.appendChild(p);
      while (chat.children.length > 6) chat.removeChild(chat.firstChild);
      return p;
    }

    if (reduceMotion) {
      // Bez ruchu: pokazujemy gotowy efekt rozmowy.
      script.slice(3).forEach(function (s) { addMsg(s.user ? 'user' : 'bot', s.user || s.bot); });
      site.showAll();
      setStatus(status, 'live');
      return;
    }

    var userPaused = false, offscreen = false, run = 0;
    function paused() { return userPaused || offscreen || document.hidden; }
    function wait(ms, id) {
      return new Promise(function (resolve, reject) {
        var left = ms;
        (function tick() {
          if (id !== run) return reject(new Error('stop'));
          if (!paused()) left -= 50;
          if (left <= 0) return resolve();
          setTimeout(tick, 50);
        })();
      });
    }
    async function type(el, text, id) {
      text = nbsp(text);
      for (var i = 1; i <= text.length; i++) {
        el.textContent = text.slice(0, i);
        await wait(text[i - 1] === ' ' ? 30 : 24, id);
      }
    }

    async function play() {
      var id = ++run;
      try {
        while (true) {
          chat.textContent = '';
          site.reset();
          setStatus(status, 'empty');
          publish.hidden = true;
          await wait(700, id);
          for (var i = 0; i < script.length; i++) {
            var step = script[i];
            if (step.bot) {
              var b = addMsg('bot', '');
              b.classList.add('is-thinking');
              await wait(650, id);
              b.classList.remove('is-thinking');
              b.textContent = nbsp(step.bot);
              await wait(900, id);
            } else {
              var u = addMsg('user', '');
              await type(u, step.user, id);
              await wait(450, id);
            }
            if (step.then) { step.then(); await wait(1500, id); }
          }
          await wait(900, id);
          publish.classList.add('is-pressed');
          await wait(260, id);
          publish.classList.remove('is-pressed');
          publish.hidden = true;
          setStatus(status, 'live');
          addMsg('bot', 'Opublikowane. Stronę widzą już Twoi klienci.');
          await wait(6500, id);
        }
      } catch (e) { /* pokaz przerwany przez nowy przebieg */ }
    }

    toggle.addEventListener('click', function () {
      userPaused = !userPaused;
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.textContent = userPaused ? 'Wznów pokaz' : 'Zatrzymaj pokaz';
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { offscreen = !entries[0].isIntersecting; }, { threshold: 0.15 })
        .observe($('.hero__stage'));
    }
    play();
  })();

  /* ---------- „Zmiana to jedno zdanie”: klikasz zdanie, strona się zmienia ---------- */
  (function tryIt() {
    var scroller = $('[data-try-site]');
    var site = createSite(scroller, true);
    var status = $('[data-try-status]');
    var publish = $('[data-try-publish]');
    var reply = $('[data-try-reply]');
    var buttons = $$('[data-say]');
    var isPhone = window.matchMedia('(max-width: 900px)');

    var actions = {
      hours:    { cost: '1 zmiana', text: 'Gotowe, sobota jest już w godzinach otwarcia.', run: function () { site.set('sat', 'Sobota 8:00–14:00'); } },
      headline: { cost: '1 zmiana', text: 'Gotowe, nowy nagłówek jest już w podglądzie.', run: function () { site.set('headline', 'Mechanika i serwis opon na Ruczaju'); } },
      service:  { cost: '1 zmiana', text: 'Dopisane. Geometria kół jest już wśród usług.', run: function () { site.show('svc4'); } },
      pricing:  { cost: '2 zmiany', text: 'Cennik jest już na stronie, zaraz pod usługami.', run: function () { site.show('pricing'); } }
    };

    function say(textContent, cost, withReset) {
      reply.textContent = '';
      var p = document.createElement('p');
      p.textContent = nbsp(textContent);
      if (cost) { var b = document.createElement('b'); b.textContent = cost; p.appendChild(b); }
      reply.appendChild(p);
      if (withReset) {
        var again = document.createElement('button');
        again.type = 'button';
        again.textContent = 'Zacznij od nowa';
        again.addEventListener('click', reset);
        reply.appendChild(again);
      }
    }

    function reset() {
      site.reset();
      setStatus(status, 'live');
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
        setStatus(status, 'draft');
        publish.hidden = false;
        say(a.text + ' Sprawdź podgląd i kliknij Opublikuj.', a.cost, false);
      });
    });

    publish.addEventListener('click', function () {
      setStatus(status, 'live');
      publish.hidden = true;
      var allUsed = buttons.every(function (b) { return b.disabled; });
      say('Opublikowane. Zmiany widzą już odwiedzający stronę.', '', allUsed);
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
