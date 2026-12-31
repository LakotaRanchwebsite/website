/* Lakota Ranch reviews: the "Leave a review" box and the list of approved reviews.
   Used on the Farm Store and Consulting pages: <div data-lk-reviews="Farm Store" data-phone="(540) 216-4782" data-ready></div>
   - A review a visitor sends is only emailed to Laurel (through forms.js). Nothing here puts it on the site.
   - The reviews shown come from reviews.json. One is added there only after Laurel says yes, and it shows on both pages. */
(function () {
  if (window.lakotaReviews) { window.lakotaReviews(); return; }
  var me = document.currentScript;
  var base = me ? me.src.replace(/reviews\.js.*$/, '') : 'https://lakotaranchwebsite.github.io/website/';
  var FIRST = 6;

  function el(tag, css, text) {
    var n = document.createElement(tag);
    if (css) n.style.cssText = css;
    if (text != null) n.textContent = text;
    return n;
  }

  var INPUT = 'font:inherit;font-weight:400;font-size:16px;padding:12px;border:1px solid #8a7355;border-radius:8px;background:#fff;color:#2a1513;width:100%';
  var LABEL = 'display:flex;flex-direction:column;gap:4px;font-weight:600';
  var BUTTON = 'min-height:52px;border:0;border-radius:10px;background:#7a2329;color:#fff;font:inherit;font-weight:700;font-size:17px;padding:0 22px;cursor:pointer';

  function field(form, label, tag, attrs) {
    var l = el('label', LABEL, label), i = el(tag, INPUT);
    Object.keys(attrs || {}).forEach(function (k) { i.setAttribute(k, attrs[k]); });
    l.appendChild(i);
    form.appendChild(l);
    return i;
  }

  function card(r) {
    var f = el('figure', 'margin:0;background:#fffaf1;border:1px solid #d8c7a6;border-top:4px solid #7a2329;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:12px');
    f.appendChild(el('blockquote', 'margin:0;font-size:17px;line-height:1.55;white-space:pre-line', '\u201C' + r.text + '\u201D'));
    f.appendChild(el('figcaption', 'margin-top:auto;font-weight:700;color:#7a2329', r.name + (r.place ? ', ' + r.place : '')));
    return f;
  }

  function showList(box, reviews) {
    if (!reviews.length) return;
    var grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:16px');
    reviews.slice(0, FIRST).forEach(function (r) { grid.appendChild(card(r)); });
    box.appendChild(grid);
    if (reviews.length <= FIRST) return;
    var more = el('button', BUTTON + ';margin-top:16px', 'Show all ' + reviews.length + ' reviews');
    more.type = 'button';
    more.addEventListener('click', function () {
      reviews.slice(FIRST).forEach(function (r) { grid.appendChild(card(r)); });
      more.remove();
    });
    box.appendChild(more);
  }

  function makeForm(page, phone) {
    var wrap = el('div', 'max-width:760px;width:100%;background:#fffaf1;border:1px solid #d8c7a6;border-radius:14px;padding:22px');
    var form = el('form', 'display:flex;flex-direction:column;gap:12px;margin:0');
    form.noValidate = true;
    form.appendChild(el('h3', 'margin:0;font-family:Oswald,sans-serif;font-weight:600;font-size:24px', 'Leave a review'));
    form.appendChild(el('p', 'margin:0;font-size:16px', 'We read every review before it goes on our website, so yours will not show up right away.'));
    var name = field(form, 'Your name', 'input', { autocomplete: 'name', maxlength: '80' });
    field(form, 'Town or farm (optional)', 'input', { maxlength: '80' });
    var email = field(form, 'Email (we will not publish it)', 'input', { type: 'email', autocomplete: 'email', maxlength: '120' });
    var review = field(form, 'Your review', 'textarea', { rows: '5', maxlength: '1500' });
    review.style.resize = 'vertical';

    var yes = el('label', 'display:flex;gap:10px;align-items:center;font-size:16px');
    var ok = el('input', 'width:22px;height:22px;flex:none;margin:0');
    ok.type = 'checkbox';
    yes.appendChild(ok);
    yes.appendChild(document.createTextNode('Yes, Lakota Ranch may put my review and name on its website'));
    form.appendChild(yes);

    // a line for Laurel at the end of the email
    var how = el('label', 'display:none', 'To publish');
    var howText = el('input');
    howText.type = 'hidden';
    howText.value = 'Copy this review into your Claude project and say "publish this review". If you do nothing, it stays off the website.';
    how.appendChild(howText);
    form.appendChild(how);

    // people never see this box; spam robots fill it in. It has no part in the email.
    var trap = el('input', 'position:absolute;left:-9999px');
    trap.tabIndex = -1;
    trap.setAttribute('aria-hidden', 'true');
    trap.setAttribute('autocomplete', 'off');
    wrap.style.position = 'relative';
    wrap.appendChild(trap);

    var send = el('button', BUTTON, 'Send my review');
    send.type = 'submit';
    form.appendChild(send);
    var note = el('p', 'margin:0;font-size:16px;font-weight:700');
    note.setAttribute('data-lk-note', ''); // forms.js writes its messages here too
    note.setAttribute('role', 'status');
    form.appendChild(note);

    function stop(message, input) { note.textContent = message; input.focus(); }
    function thanks() {
      wrap.textContent = '';
      var h = el('h3', 'margin:0 0 8px;font-family:Oswald,sans-serif;font-weight:600;font-size:24px', 'Thank you!');
      h.tabIndex = -1;
      wrap.appendChild(h);
      wrap.appendChild(el('p', 'margin:0;font-size:16px', 'We got your review. We will read it before it goes on our website.'));
      h.focus();
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!name.value.trim()) return stop('Please enter your name.', name);
      if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.value.trim())) return stop('Please enter your email address.', email);
      if (!review.value.trim()) return stop('Please write your review.', review);
      if (!ok.checked) return stop('Please check the box so we may put your review on our website.', ok);
      if (trap.value) return thanks();
      if (!window.lakotaSend) return stop('Sorry, that did not send. Please call or text ' + phone + '.', send);
      window.lakotaSend(ev, 'Review to approve (' + page + ' page)', phone, thanks);
    });
    wrap.appendChild(form);
    return wrap;
  }

  window.lakotaReviews = function () {
    document.querySelectorAll('[data-lk-reviews]').forEach(function (box) {
      if (box._lkOn) return;
      box._lkOn = true;
      box.appendChild(el('h2', 'margin:0 0 18px;font-family:Rye,serif;font-weight:400;font-size:clamp(28px,3.5vw,40px);color:#7a2329', 'Reviews from our customers'));
      var list = el('div', 'margin-bottom:24px');
      list.hidden = true;
      box.appendChild(list);
      box.appendChild(makeForm(box.getAttribute('data-lk-reviews'), box.getAttribute('data-phone')));
      fetch(base + 'reviews.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (reviews) { showList(list, reviews); list.hidden = !reviews.length; })
        .catch(function (e) { if (window.console) console.error('Lakota reviews', e); });
    });
  };
  window.lakotaReviews();
})();
