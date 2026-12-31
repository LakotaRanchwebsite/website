/* Lakota Ranch forms: emails each website form to the ranch through Web3Forms (web3forms.com).
   KEY is the Web3Forms access key. It is made to be public: it only lets a form send mail to the
   inbox that owns it, so no email address or password belongs in this file.
   A page calls lakotaSend(event, form name, phone to show if it fails, what to do when it worked,
   extra answers that are not in form boxes, such as the items in a store order).
   Visitors see a thank-you only after Web3Forms confirms the message was accepted. */
(function () {
  var KEY = '848feabb-8af5-4d73-901f-e6a41def355a';
  var URL = 'https://api.web3forms.com/submit';
  var EMAIL = /[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+/;

  function text(el) { return (el ? el.textContent : '').replace(/\s+/g, ' ').trim(); }

  // The question is the label's own words, without the small print or the choices inside it.
  function question(input) {
    var label = input.closest('label') || (input.id && document.querySelector('label[for="' + input.id + '"]'));
    if (!label) return 'Answer';
    var own = '';
    label.childNodes.forEach(function (n) { if (n.nodeType === 3) own += n.nodeValue; });
    return own.replace(/\s+/g, ' ').trim() || text(label);
  }

  function read(form) {
    var out = { answers: {}, contact: null, consent: null };
    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      var q = question(el), v = el.value.trim();
      if (el.type === 'checkbox') {
        var set = el.closest('fieldset');
        if (!set) { out.consent = el; if (el.checked) out.answers[q] = 'Yes'; return; }
        if (el.checked) {
          var group = text(set.querySelector('legend')) || 'Choices';
          out.answers[group] = (out.answers[group] ? out.answers[group] + ', ' : '') + q;
        }
        return;
      }
      if (el.type === 'email' || /email/i.test(q)) out.contact = el;
      if (v) out.answers[q] = v;
    });
    return out;
  }

  function say(form, message) {
    var p = form.querySelector('[data-lk-note]');
    if (!p) {
      p = document.createElement('p');
      p.setAttribute('data-lk-note', '');
      p.setAttribute('role', 'status');
      p.style.cssText = 'margin:0;font-size:16px;font-weight:700';
      form.appendChild(p);
    }
    p.textContent = message;
  }

  function formOf(ev) { return ev.currentTarget.closest('form,[data-lk-form]'); }

  // Shows a message at the bottom of the form, without sending anything.
  window.lakotaNote = function (ev, message) { var form = formOf(ev); if (form) say(form, message); };

  window.lakotaSend = function (ev, name, phone, done, extra) {
    var form = formOf(ev);
    if (!form || form._lkBusy) return;
    var got = read(form), contact = got.contact, value = contact ? contact.value.trim() : '';
    var email = (value.match(EMAIL) || [])[0];

    if (contact) {
      var phoneOk = contact.type !== 'email' && value.replace(/\D/g, '').length >= 7;
      if (!email && !phoneOk) {
        say(form, contact.type === 'email' ? 'Please enter your email address.' : 'Please enter an email or phone number so we can reach you.');
        contact.focus();
        return;
      }
    }
    if (got.consent && !got.consent.checked) {
      say(form, 'Please check the box to say yes to our emails.');
      got.consent.focus();
      return;
    }
    if (!Object.keys(got.answers).length) { say(form, 'Please fill in the form first.'); return; }

    var failed = 'Sorry, that did not send. Please call or text ' + phone + '.';
    if (!KEY) { say(form, failed); return; }

    var body = Object.assign({}, got.answers, extra, { access_key: KEY, subject: 'Lakota website: ' + name });
    if (email) body.email = email;
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 20000);
    form._lkBusy = true;
    say(form, 'Sending...');
    fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: stop.signal
    })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.message || r.status); }); })
      .then(function () {
        if (done) { done(); return; }
        form.querySelectorAll('input').forEach(function (el) { if (el.type === 'checkbox') el.checked = false; else el.value = ''; });
        say(form, 'Thank you! We got it.');
      })
      .catch(function (e) {
        say(form, failed);
        if (window.console) console.error('Lakota form', name, e);
      })
      .then(function () { clearTimeout(timer); form._lkBusy = false; });
  };
})();
