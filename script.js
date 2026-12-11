/* =========================================================
   1. PROJECTS: FILTER TABS, CERTIFICATE SUB-TABS, "ALL" VIEW
   ========================================================= */
(function () {
  var mainChips = document.querySelectorAll('#mainTabs .chip');
  var certTabs  = document.getElementById('certTabs');
  var subChips  = certTabs.querySelectorAll('.chip');
  var cards     = document.querySelectorAll('.card[data-category]');
  var grid      = document.getElementById('grid');
  var overview  = document.getElementById('overview');

  var category = 'all';
  var provider = 'all';

  var groups = [
    { key: 'certificates', label: 'Certificates' },
    { key: 'apps',         label: 'Software' },
    { key: 'hardware',     label: 'Hardware' }
  ];

  // visibility is controlled by one class, not the hidden attribute
  certTabs.removeAttribute('hidden');

  function setShown(el, show) { el.classList.toggle('is-off', !show); }

  function replay(el) {
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
  }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function info(card) {
    var img = card.querySelector('.thumb img');
    return {
      title: card.querySelector('h3').textContent,
      src:   img.getAttribute('src'),
      alt:   img.getAttribute('alt') || '',
      href:  card.querySelector('.thumb').getAttribute('href'),
      cert:  card.classList.contains('cert')
    };
  }

  // counts on the certificate sub-tabs
  subChips.forEach(function (chip) {
    var p = chip.dataset.provider;
    var n = document.querySelectorAll(
      '.card[data-category="certificates"]' + (p === 'all' ? '' : '[data-provider="' + p + '"]')
    ).length;
    chip.insertAdjacentHTML('beforeend', '<span class="count">' + n + '</span>');
  });

  // one card per category for the "All" view
  groups.forEach(function (g) {
    var items = Array.prototype.filter.call(cards, function (c) {
      return c.dataset.category === g.key;
    }).map(info);
    if (!items.length) return;

    var cover = items[0];
    var rest  = items.slice(1);

    var list = rest.map(function (it, n) {
      return '<li style="--n:' + n + '"><a href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer">' +
             '<img src="' + esc(it.src) + '" alt="" loading="lazy">' +
             '<span>' + esc(it.title) + '</span></a></li>';
    }).join('');

    var el = document.createElement('article');
    el.className = 'cat';
    el.innerHTML =
      '<button class="cat-main" type="button" aria-haspopup="true">' +
        '<span class="cat-thumb' + (cover.cert ? ' cert' : '') + '">' +
          '<img src="' + esc(cover.src) + '" alt="' + esc(cover.alt) + '">' +
        '</span>' +
        '<span class="cat-info">' +
          '<span class="badge">' + g.label + '</span>' +
          '<h3>' + g.label + '</h3>' +
          '<p>' + items.length + ' in total' + (rest.length ? ' · hover to see more' : '') + '</p>' +
        '</span>' +
      '</button>' +
      (rest.length
        ? '<div class="cat-pop"><ul>' + list + '</ul>' +
          '<button class="cat-all" type="button" data-go="' + g.key + '">See all ' + g.label.toLowerCase() + ' →</button></div>'
        : '');

    overview.appendChild(el);
  });

  function closeAll() {
    overview.querySelectorAll('.cat.open').forEach(function (c) { c.classList.remove('open'); });
  }

  function render(animate) {
    var isAll = category === 'all';

    setShown(overview, isAll);
    setShown(grid, !isAll);
    setShown(certTabs, category === 'certificates');

    var i = 0;
    cards.forEach(function (card) {
      var show = card.dataset.category === category;
      if (show && category === 'certificates' && provider !== 'all') {
        show = card.dataset.provider === provider;
      }
      setShown(card, show);
      if (show && animate) {
        card.style.setProperty('--i', i++);
        replay(card);
      }
    });

    if (isAll && animate) {
      overview.querySelectorAll('.cat').forEach(function (c, j) {
        c.style.setProperty('--i', j);
        replay(c);
      });
    }
    if (category === 'certificates' && animate) replay(certTabs);
  }

  function select(key) {
    category = key;
    provider = 'all';
    mainChips.forEach(function (c) { c.classList.toggle('on', c.dataset.filter === key); });
    subChips.forEach(function (c) { c.classList.toggle('on', c.dataset.provider === 'all'); });
    closeAll();
    render(true);
  }

  mainChips.forEach(function (chip) {
    chip.addEventListener('click', function () { select(chip.dataset.filter); });
  });

  subChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      provider = chip.dataset.provider;
      subChips.forEach(function (c) { c.classList.toggle('on', c === chip); });
      render(true);
    });
  });

  // tap/click a category card to open its panel (for touch screens)
  overview.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { select(go.dataset.go); return; }

    var main = e.target.closest('.cat-main');
    if (main) {
      var cat = main.parentNode;
      var wasOpen = cat.classList.contains('open');
      closeAll();
      if (!wasOpen) cat.classList.add('open');
    }
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.cat')) closeAll();
  });

  render(true);
})();

/* =========================================================
   2. THEME BUTTON
   ========================================================= */
(function () {
  var root = document.documentElement;
  var btn  = document.getElementById('theme');

  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved) root.dataset.theme = saved;

  btn.addEventListener('click', function () {
    var dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;

    var next = dark ? 'light' : 'dark';
    root.dataset.theme = next;

    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

/* =========================================================
   3. NAVBAR: HIGHLIGHT THE CURRENT SECTION
   ========================================================= */
(function () {
  var links = document.querySelectorAll('.nav ul a[href^="#"]');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (link) {
        link.classList.toggle('on', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
})();

/* =========================================================
   4. CUSTOM CURSOR (dot that becomes a circle around links)
   ========================================================= */
(function () {
  var fine   = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  var root = document.documentElement;
  var orb  = document.createElement('div');
  orb.className = 'cursor-orb';
  document.body.appendChild(orb);

  var CLICKABLE = 'a, button, [role="button"]';
  var MAGNETIC  = '.btn, .chip, .social a, .logo, .cat-all';

  var mx = innerWidth / 2, my = innerHeight / 2;   // real mouse position
  var x = mx, y = my;                              // circle position (eased)
  var s = 1, pressed = false;                      // circle scale
  var target = null;                               // link the circle is fitting
  var mag = null, magX = 0, magY = 0;              // element pulled toward the mouse

  function usable(el) {
    if (!el || !document.contains(el)) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  }

  function releaseMagnet() {
    if (!mag) return;
    var el = mag;
    el.classList.add('mag-reset');
    el.style.transform = '';
    setTimeout(function () { el.classList.remove('mag-reset'); }, 400);
    mag = null;
    magX = magY = 0;
  }

  function setSize(w, h) {
    orb.style.width  = w ? w + 'px' : '';
    orb.style.height = h ? h + 'px' : '';
  }

  function setTarget(el) {
    if (el === target) return;

    releaseMagnet();
    target = el;

    if (!el) { setSize(0, 0); return; }

    var r = el.getBoundingClientRect();

    // big things (cards, images): no fitting, just a medium circle at the mouse
    if (r.width > 260 || r.height > 120) {
      target = null;
      setSize(56, 56);
      return;
    }

    if (r.width > 110) {
      // wide buttons get a pill that wraps them
      setSize(r.width + 36, r.height + 20);
    } else {
      // short links, icons and tabs get a round circle, about 1.4x the text
      var d = Math.min(Math.max(Math.max(r.width, r.height) * 1.45, 64), 120);
      setSize(d, d);
    }

    if (el.matches(MAGNETIC)) mag = el;
  }

  function pick(el) {
    var t = el && el.closest ? el.closest(CLICKABLE) : null;
    setTarget(t);
    if (!t) {
      var big = el && el.closest && el.closest('.cat-main, .thumb');
      if (big) setSize(56, 56); else setSize(0, 0);
    }
  }

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    root.classList.add('cursor-on');
    pick(e.target);

    // pull the element a little toward the mouse
    if (mag && usable(mag)) {
      var r  = mag.getBoundingClientRect();
      var cx = r.left + r.width  / 2 - magX;
      var cy = r.top  + r.height / 2 - magY;
      magX = (mx - cx) * 0.2;
      magY = (my - cy) * 0.2;
      mag.style.transform = 'translate(' + magX + 'px,' + magY + 'px)';
    }
  });

  document.addEventListener('mouseleave', function () {
    root.classList.remove('cursor-on');
    setTarget(null);
  });

  addEventListener('scroll', function () {
    pick(document.elementFromPoint(mx, my));
  }, { passive: true });

  document.addEventListener('mousedown', function () { pressed = true; });
  document.addEventListener('mouseup',   function () { pressed = false; });

  (function frame() {
    var tx = mx, ty = my;

    if (target) {
      if (usable(target)) {
        var r = target.getBoundingClientRect();
        tx = r.left + r.width  / 2;
        ty = r.top  + r.height / 2;
      } else {
        setTarget(null);   // the element vanished (e.g. a filter tab was clicked)
      }
    }

    // the dot trails the mouse smoothly and swells a little while it is catching up
    x += (tx - x) * 0.14;
    y += (ty - y) * 0.14;

    var chase = Math.hypot(tx - x, ty - y);
    var goal  = pressed ? 0.9 : (target ? 1 : 1 + Math.min(chase / 90, 0.9));
    s += (goal - s) * 0.2;

    // position and scale share ONE transform, so nothing can drift on click
    orb.style.transform =
      'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) scale(' + s + ')';

    requestAnimationFrame(frame);
  })();
})();

/* =========================================================
   5. SCROLL ANIMATIONS, STATS, PROGRESS BAR, BACK TO TOP, COPY EMAIL
   ========================================================= */
document.documentElement.classList.add('js');

(function () {
  /* reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach(function (el, i) {
    el.style.setProperty('--d', i % 4);
    io.observe(el);
  });

  /* stats: numbers come from your own content */
  var certs     = document.querySelectorAll('.card[data-category="certificates"]');
  var providers = {};
  certs.forEach(function (c) { providers[c.dataset.provider] = true; });

  var values = {
    certs:     certs.length,
    providers: Object.keys(providers).length,
    focus:     document.querySelectorAll('.service').length
  };

  var counters = document.querySelectorAll('[data-stat]');
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var end = values[el.dataset.stat] || 0;
      var start = performance.now();

      (function tick(now) {
        var t = Math.min((now - start) / 1200, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(tick);
      })(start);

      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach(function (el) { countIO.observe(el); });

  /* scroll progress + back to top */
  var bar   = document.getElementById('progress');
  var toTop = document.getElementById('toTop');

  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? scrollY / max : 0;
    bar.style.transform = 'scaleX(' + p + ')';
    toTop.classList.toggle('show', scrollY > 600);
  }

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* copy email */
  var copy = document.getElementById('copyMail');
  copy.addEventListener('click', function () {
    var email = copy.dataset.email;
    var done = function () {
      copy.textContent = 'Copied ✓';
      setTimeout(function () { copy.textContent = 'Copy my email'; }, 2000);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(done);
    } else {
      copy.textContent = email;
    }
  });
})();