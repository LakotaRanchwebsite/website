/* Lakota Ranch home page slideshow.
   The page holds <div id="lk-slides"> with the first photo already in it, then loads this file.
   The photo list lives in images/slideshow/photos.txt (one "name | description" per line),
   so adding a photo never needs a page edit: see tools/add_slide.py. */
(function () {
  var box = document.getElementById('lk-slides');
  if (!box || box.getAttribute('data-ready')) return;
  box.setAttribute('data-ready', '1');
  var base = 'https://lakotaranchwebsite.github.io/website/images/slideshow/';
  var DELAY = 5000, FADE = 1200;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function img(name, alt, eager) {
    var i = document.createElement('img');
    i.src = base + name + '-1600.jpg';
    i.srcset = base + name + '-800.jpg 800w, ' + base + name + '-1600.jpg 1600w';
    i.sizes = '(max-width: 1000px) 100vw, 1000px';
    i.alt = alt;
    i.loading = eager ? 'eager' : 'lazy';
    i.decoding = 'async';
    i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity ' + FADE + 'ms ease';
    return i;
  }

  fetch(base + 'photos.txt', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (txt) {
      var list = txt.split('\n').map(function (l) { return l.trim(); })
        .filter(function (l) { return l && l.charAt(0) !== '#'; })
        .map(function (l) { var p = l.split('|'); return { name: p[0].trim(), alt: (p[1] || 'Lakota Ranch').trim() }; })
        .filter(function (p) { return /^[0-9A-Za-z-]+$/.test(p.name); });
      if (!list.length) return;
      var first = box.querySelector('img');
      var slides = [];
      list.forEach(function (p, k) {
        var el = (first && slides.indexOf(first) < 0 && first.getAttribute('data-name') === p.name) ? first : img(p.name, p.alt, k === 0);
        el.style.transition = 'opacity ' + FADE + 'ms ease';
        if (el !== first) box.appendChild(el);
        slides.push(el);
      });
      if (first && slides.indexOf(first) < 0) first.parentNode.removeChild(first);
      slides.forEach(function (s, k) { s.style.opacity = k === 0 ? '1' : '0'; s.setAttribute('aria-hidden', k === 0 ? 'false' : 'true'); });
      if (slides.length < 2) return;

      var dots = document.createElement('div');
      dots.style.cssText = 'position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:8px;z-index:2';
      var btns = slides.map(function (s, k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Show photo ' + (k + 1) + ' of ' + slides.length);
        b.style.cssText = 'width:11px;height:11px;padding:0;border-radius:50%;border:1.5px solid #f3ead7;background:transparent;cursor:pointer;box-shadow:0 0 3px rgba(0,0,0,.5)';
        b.onclick = function () { show(k); restart(); };
        dots.appendChild(b);
        return b;
      });
      box.appendChild(dots);

      var cur = 0, timer = null;
      function show(k) {
        slides[cur].style.opacity = '0'; slides[cur].setAttribute('aria-hidden', 'true');
        cur = (k + slides.length) % slides.length;
        slides[cur].loading = 'eager';
        slides[(cur + 1) % slides.length].loading = 'eager'; // fetch the next one ahead of time
        slides[cur].style.opacity = '1'; slides[cur].setAttribute('aria-hidden', 'false');
        btns.forEach(function (b, j) { b.style.background = j === cur ? '#f3ead7' : 'transparent'; });
      }
      function restart() {
        clearInterval(timer); timer = null;
        if (!still && !document.hidden) timer = setInterval(function () { show(cur + 1); }, DELAY);
      }
      document.addEventListener('visibilitychange', restart);
      show(0);
      restart();
    })
    .catch(function (e) { if (window.console) console.error('Lakota slideshow', e); });
})();
