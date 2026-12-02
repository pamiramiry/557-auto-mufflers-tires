(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  // Compact header once the page scrolls
  function onScroll() {
    header.classList.toggle('is-compact', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
    if (mq.matches) setMenu(false);
  });

  // Mobile action bar: hidden over the hero, slides up once the hero's own CTAs are scrolled past.
  var bar = document.querySelector('.action-bar');
  var heroCtas = document.querySelector('.hero .cta-pair');
  if (bar) {
    var updateBar = function () {
      var limit = heroCtas ? heroCtas.getBoundingClientRect().bottom + window.scrollY : window.innerHeight * 0.6;
      bar.classList.toggle('is-shown', window.scrollY > limit - 40);
    };
    window.addEventListener('scroll', updateBar, { passive: true });
    window.addEventListener('resize', updateBar);
    updateBar();
  }

  // Scroll reveal. Only elements below the fold get hidden, so first paint never flashes.
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Wrap a heading's words into one span per rendered line, rise them in turn, then put the
  // original markup back so the text, wrapping and selection behave normally afterwards.
  function riseLines(h) {
    if (!h || h.dataset.risen) return;
    h.dataset.risen = '1';
    var original = h.innerHTML;
    var words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(function (w) {
      var span = document.createElement('span');
      span.textContent = w;
      return span.outerHTML;
    }).join(' ');
    var lines = [];
    var lastTop = null;
    [].forEach.call(h.children, function (span) {
      var top = Math.round(span.offsetTop);
      if (top !== lastTop) { lines.push([]); lastTop = top; }
      lines[lines.length - 1].push(span.textContent);
    });
    h.innerHTML = lines.map(function (ws, i) {
      var inner = document.createElement('span');
      inner.className = 'line-in';
      inner.style.transitionDelay = (i * 90) + 'ms';
      inner.textContent = ws.join(' ');
      return '<span class="line">' + inner.outerHTML + '</span>';
    }).join('');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { h.classList.add('is-rising'); });
    });
    setTimeout(function () {
      h.innerHTML = original;
      h.classList.remove('is-rising');
    }, 750 + lines.length * 90 + 100);
  }

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var h = entry.target.querySelector('h2');
          if (h) riseLines(h);
          entry.target.classList.add('is-revealed');
          entry.target.classList.remove('will-reveal');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('will-reveal');
        io.observe(el);
      }
    });
  }

  // Stats odometer. Every digit, and the last weekday, is a reel. Each reel travels exactly the
  // same number of steps (REEL_STEPS) with the same duration and easing, so all four stats spin
  // at one speed and land together. The real values stay in the visually hidden text.
  var stats = document.querySelector('.stats-list');
  if (stats && 'IntersectionObserver' in window && !reduce) {
    var REEL_STEPS = 12;
    var DIGITS = '0123456789'.split('');
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var reels = [];

    function makeReel(cycle, target) {
      var at = cycle.indexOf(target);
      var reel = document.createElement('span');
      reel.className = 'reel';
      var strip = document.createElement('span');
      strip.className = 'reel-strip';
      for (var k = REEL_STEPS; k >= 0; k--) {
        var item = document.createElement('span');
        item.textContent = cycle[((at - k) % cycle.length + cycle.length) % cycle.length];
        strip.appendChild(item);
      }
      reel.appendChild(strip);
      reels.push(strip);
      return reel;
    }

    stats.querySelectorAll('.count').forEach(function (el) {
      var text = el.textContent;
      el.textContent = '';
      text.split('').forEach(function (ch) {
        if (DIGITS.indexOf(ch) > -1) el.appendChild(makeReel(DIGITS, ch));
        else el.appendChild(document.createTextNode(ch));
      });
    });
    stats.querySelectorAll('.count-word').forEach(function (el) {
      var target = el.textContent;
      var finalWidth = el.getBoundingClientRect().width;
      var reel = makeReel(DAYS, target);
      el.textContent = '';
      el.appendChild(reel);
      // Exactly as wide as the final word, so the line wraps the same as the static text.
      // Wider days (Wed, Thu) are trimmed at the edges while they spin past.
      reel.style.width = finalWidth + 'px';
    });

    var statsIo = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      statsIo.disconnect();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { stats.classList.add('is-rolling'); });
      });
    }, { threshold: 0.4 });
    statsIo.observe(stats);
  }

  // Hero video. The poster image is the hero (and the LCP); the clip is attached only after the
  // page has loaded, never for reduced motion or data saver, and pauses while off screen.
  var heroVideo = document.querySelector('.hero-video');
  var saveData = navigator.connection && navigator.connection.saveData;
  if (heroVideo && !reduce && !saveData) {
    var startVideo = function () {
      var narrow = window.matchMedia('(max-width: 767px)').matches;
      // Phones get the portrait cut, everything wider the landscape one; WebM first, MP4 fallback
      var sources = narrow
        ? [[heroVideo.dataset.srcNarrowWebm, 'video/webm'], [heroVideo.dataset.srcNarrow, 'video/mp4']]
        : [[heroVideo.dataset.srcWebm, 'video/webm'], [heroVideo.dataset.srcWide, 'video/mp4']];
      sources.forEach(function (src) {
        var el = document.createElement('source');
        el.src = src[0];
        el.type = src[1];
        heroVideo.appendChild(el);
      });
      heroVideo.preload = 'auto';
      heroVideo.addEventListener('playing', function () {
        heroVideo.classList.add('is-playing');
      }, { once: true });
      heroVideo.load();
      var attempt = heroVideo.play();
      if (attempt && attempt.catch) attempt.catch(function () {});
    };
    if (document.readyState === 'complete') setTimeout(startVideo, 200);
    else window.addEventListener('load', function () { setTimeout(startVideo, 200); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (!heroVideo.classList.contains('is-playing')) return;
        if (entries[0].isIntersecting) { heroVideo.play(); }
        else heroVideo.pause();
      }).observe(heroVideo);
    }
  }

  // Nav scroll-spy: the link for the section in view gets the blue mark
  var navLinks = [].slice.call(document.querySelectorAll('.site-nav li a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    // Track which nav sections cross the middle band of the screen; mark the last one in page
    // order, and clear the mark when none do (for example back up in the hero).
    var inView = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { inView[entry.target.id] = entry.isIntersecting; });
      var current = null;
      navLinks.forEach(function (a) { if (inView[a.getAttribute('href').slice(1)]) current = a; });
      navLinks.forEach(function (a) {
        var on = a === current;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  // Quote form. It does not submit anywhere yet.
  // TODO: connect form endpoint, then post the FormData there instead of only showing the message.
  var form = document.getElementById('quote');
  var errorBox = document.getElementById('form-error');
  var success = document.getElementById('form-success');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = [];
    form.querySelectorAll('input, textarea').forEach(function (field) {
      if (field.type === 'radio') return;
      var bad = !field.checkValidity();
      field.setAttribute('aria-invalid', String(bad));
      if (bad) invalid.push(field);
    });

    if (invalid.length) {
      errorBox.textContent = 'Please fill in your name, phone, vehicle and what it\'s doing.';
      errorBox.hidden = false;
      invalid[0].focus();
      return;
    }

    errorBox.hidden = true;
    form.querySelector('button[type="submit"]').disabled = true;
    success.hidden = false;
    success.focus();
  });

  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
      e.target.setAttribute('aria-invalid', 'false');
    }
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
