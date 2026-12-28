/* Lakota Ranch page loader.
   Each Squarespace Code Block holds one line:
   <script src="https://lakotaranchwebsite.github.io/website/loader.js" data-page="7-visit"></script>
   This file fetches squarespace/<page>.txt from GitHub Pages and puts it on the page,
   so any change pushed to GitHub goes live without copy-and-paste. */
(function () {
  var me = document.currentScript;
  if (!me) return;
  var page = me.getAttribute('data-page');
  if (!/^[0-9a-z-]+$/.test(page || '')) return;
  // Bulls, Semen & Embryos shares the Genetics page's Squarespace page: /lakota-cattle?page=bulls
  if (page === '2-cattle' && /[?&]page=bulls(&|$)/.test(location.search)) page = '17-bulls';
  // Awards, Talks & Articles shares the podcast page's Squarespace page: /lakota-podcast?page=awards
  if (page === '16-podcast' && /[?&]page=awards(&|$)/.test(location.search)) page = '18-awards';
  var base = me.src.replace(/loader\.js.*$/, '');
  var box = document.createElement('div');
  box.className = 'lk-loader';
  me.parentNode.insertBefore(box, me);
  fetch(base + 'squarespace/' + page + '.txt', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (html) {
      box.innerHTML = html;
      // scripts added with innerHTML do not run, so swap each for a fresh copy (in order)
      var old = box.querySelectorAll('script');
      for (var i = 0; i < old.length; i++) {
        var s = document.createElement('script');
        for (var j = 0; j < old[i].attributes.length; j++) s.setAttribute(old[i].attributes[j].name, old[i].attributes[j].value);
        s.text = old[i].text;
        old[i].parentNode.replaceChild(s, old[i]);
      }
    })
    .catch(function (e) {
      box.innerHTML = '<p style="padding:40px;text-align:center;font-family:sans-serif">This page did not load. Please refresh, or call (540) 718-1139.</p>';
      if (window.console) console.error('Lakota loader', page, e);
    });
})();
