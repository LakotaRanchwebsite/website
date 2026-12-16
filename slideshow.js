/* Lakota Ranch photo slideshows.
   A page holds <div id="lk-slides"> (home page) or <div data-lk-slides data-folder="snow">,
   with the first photo already in it, then loads this file.
   Each slideshow's photo list lives in images/<folder>/photos.txt (one "name | description" per line;
   the home page uses the folder "slideshow"), so adding a photo never needs a page edit:
   see tools/add_slide.py. */
(function () {
  var boxes = document.querySelectorAll('#lk-slides, [data-lk-slides]');
  for (var i = 0; i < boxes.length; i++) start(boxes[i]);

  function start(box) {
  if (box.getAttribute('data-ready')) return;
  box.setAttribute('data-ready', '1');
  var folder = box.getAttribute('data-folder') || 'slideshow';
  if (!/^[a-z0-9-]+$/.test(folder)) return;
  var base = 'https://lakotaranchwebsite.github.io/website/images/' + folder + '/';
  var DELAY = 5000, FADE = 1200;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each slide: a blurred, darkened copy fills the frame, and the photo sits on top whole,
  // so tall and square photos are never cropped.
  var IMG_CSS = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  function slide(name, alt, eager, photo) {
    var wrap = document.createElement('div');
    wrap.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity ' + FADE + 'ms ease';
    var bg = document.createElement('img');
    bg.setAttribute('data-src', base + name + '-800.jpg');
    bg.alt = '';
    bg.setAttribute('aria-hidden', 'true');
    bg.style.cssText = IMG_CSS + 'object-fit:cover;filter:blur(18px) brightness(.55);transform:scale(1.15)';
    if (!photo) {
      photo = document.createElement('img');
      photo.sizes = '(max-width: 1000px) 100vw, 1000px';
      photo.setAttribute('data-srcset', base + name + '-800.jpg 800w, ' + base + name + '-1600.jpg 1600w');
      photo.setAttribute('data-src', base + name + '-1600.jpg');
      photo.alt = alt;
      photo.decoding = 'async';
    }
    photo.style.cssText = IMG_CSS + 'object-fit:contain';
    wrap.appendChild(bg);
    wrap.appendChild(photo);
    if (eager) load(wrap);
    return wrap;
  }
  // Photos are only downloaded when their turn is near, so visitors don't pay for the whole loop.
  function load(wrap) {
    var ims = wrap.querySelectorAll('img[data-src]');
    for (var i = 0; i < ims.length; i++) {
      if (ims[i].getAttribute('data-srcset')) ims[i].srcset = ims[i].getAttribute('data-srcset');
      ims[i].src = ims[i].getAttribute('data-src');
      ims[i].removeAttribute('data-src');
    }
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
      if (first) first.parentNode.removeChild(first);
      var slides = list.map(function (p, k) {
        var reuse = (k === 0 && first && first.getAttribute('data-name') === p.name) ? first : null;
        var el = slide(p.name, p.alt, k === 0, reuse);
        box.appendChild(el);
        return el;
      });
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
        load(slides[cur]);
        load(slides[(cur + 1) % slides.length]); // fetch the next one ahead of time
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
    .catch(function (e) { if (window.console) console.error('Lakota slideshow', folder, e); });
  }
})();
