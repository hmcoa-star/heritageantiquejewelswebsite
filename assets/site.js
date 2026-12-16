/* Heritage Antique Jewels — shared page behaviour. No need to edit this file. */
(function () {
  var S = window.SITE || {}, ERAS = window.ERAS || [], CATS = window.CATEGORIES || [];
  var PIECES = window.PIECES || [];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eraOf(id) { for (var i = 0; i < ERAS.length; i++) if (ERAS[i].id === id) return ERAS[i]; return null; }
  function catOf(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }

  // An image path with an extension is used as-is; without one, AVIF + JPG versions are expected.
  function pic(path, alt, base, eager) {
    base = base || '';
    var load = eager ? '' : ' loading="lazy"';
    if (/\.(jpe?g|png|webp|avif)$/i.test(path)) return '<img src="' + base + esc(path) + '" alt="' + esc(alt) + '"' + load + '>';
    return '<picture><source srcset="' + base + esc(path) + '.avif" type="image/avif"><img src="' + base + esc(path) + '.jpg" alt="' + esc(alt) + '"' + load + '></picture>';
  }
  function pieceUrl(p, base) { return (base || '') + (p.page ? 'pieces/' + p.id + '.html' : 'piece.html?id=' + encodeURIComponent(p.id)); }
  function card(p, base) {
    var e = eraOf(p.era);
    var img = p.thumb || (p.images && p.images[0]) || '';
    return '<a class="card" href="' + pieceUrl(p, base) + '"><div class="visual">' + pic(img, p.name, base) + '</div>' +
      '<div class="info"><span class="era">' + esc(p.circa || (e ? e.name : '')) + '</span><h3>' + esc(p.name) + '</h3>' +
      '<span class="price">' + esc(p.price || 'Price on request') + '</span></div></a>';
  }
  // A piece is for sale unless it is marked sold: true or hidden: true in pieces.js
  function available(p) { return p && !p.hidden && !p.sold; }
  function pageLink(p) { return 'https://heritageantiquejewels.com/' + (p.page ? 'pieces/' + p.id : 'piece.html?id=' + encodeURIComponent(p.id)); }

  // Enquiries carry the piece's name, reference and link, so every message says exactly which piece
  function enquiryText(name, p) {
    return p ? 'Hello, I would like to enquire about this piece:\n\n' + name + '\nReference: ' + p.id + '\n' + pageLink(p)
             : 'Hello, I would like to enquire about: ' + name;
  }
  function mailto(name, p) {
    return 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent('Enquiry: ' + name + (p ? ' (Ref. ' + p.id + ')' : '')) +
      '&body=' + encodeURIComponent(enquiryText(name, p) + '\n\n');
  }
  function wa(name, p) { return S.whatsapp ? 'https://wa.me/' + String(S.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(enquiryText(name, p)) : ''; }

  // Contact links anywhere on a page
  function contacts() {
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      var url = a._piece ? wa(a._piece.name, a._piece) : wa(a.getAttribute('data-wa') || 'your collection');
      if (url) { a.href = url; a.hidden = false; }
    });
    document.querySelectorAll('[data-ig]').forEach(function (a) { if (S.instagram) { a.href = S.instagram; a.hidden = false; } });
    document.querySelectorAll('[data-dibs]').forEach(function (a) { if (S.firstdibs) { a.href = S.firstdibs; a.hidden = false; } });
    document.querySelectorAll('[data-cities]').forEach(function (el) { if (S.cities) { el.textContent = S.cities; el.hidden = false; } });
  }

  // Piece page gallery: thumbnails swap the main view
  function gallery(root) {
    root = root || document;
    var main = root.querySelector('.gallery .main'); if (!main) return;
    root.querySelectorAll('.thumbs button').forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll('.thumbs button').forEach(function (x) { x.removeAttribute('aria-current'); });
        b.setAttribute('aria-current', 'true');
        main.innerHTML = b.getAttribute('data-kind') === 'video'
          ? '<video src="' + b.getAttribute('data-src') + '" controls autoplay muted playsinline></video>'
          : b.innerHTML.replace(/ loading="lazy"/g, '');
      });
    });
  }

  // Collection page with era + type filters (URL: collection.html?era=art-deco&type=rings)
  function collection() {
    var grid = document.getElementById('grid'); if (!grid) return;
    var q = new URLSearchParams(location.search);
    var state = { era: q.get('era') || '', type: q.get('type') || '' };
    function chips(el, list, key, allLabel) {
      el.innerHTML = '<button class="chip" data-v="">' + allLabel + '</button>' +
        list.map(function (x) { return '<button class="chip" data-v="' + x.id + '">' + esc(x.name) + '</button>'; }).join('');
      el.addEventListener('click', function (ev) {
        var b = ev.target.closest('.chip'); if (!b) return;
        state[key] = b.getAttribute('data-v'); render();
      });
    }
    chips(document.getElementById('era-chips'), ERAS, 'era', 'All eras');
    chips(document.getElementById('type-chips'), CATS, 'type', 'All pieces');
    function render() {
      document.querySelectorAll('#era-chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === state.era); });
      document.querySelectorAll('#type-chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === state.type); });
      var list = PIECES.filter(function (p) { return (!state.era || p.era === state.era) && (!state.type || p.category === state.type) && available(p); });
      grid.innerHTML = list.map(function (p) { return card(p); }).join('');
      document.getElementById('empty').hidden = list.length > 0;
      var e = eraOf(state.era), c = catOf(state.type);
      document.getElementById('count').textContent = list.length + (list.length === 1 ? ' piece' : ' pieces') +
        (e ? ' · ' + e.name + ' (' + e.dates + ')' : '') + (c ? ' · ' + c.name : '');
      var p = new URLSearchParams(); if (state.era) p.set('era', state.era); if (state.type) p.set('type', state.type);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    }
    render();
  }

  // Page for pieces added by hand to pieces.js (no generated page yet): piece.html?id=...
  function pieceFallback() {
    var root = document.getElementById('piece-root'); if (!root) return;
    var id = new URLSearchParams(location.search).get('id');
    var p = PIECES.filter(function (x) { return x.id === id; })[0];
    if (!p) { root.innerHTML = '<p class="empty">This piece could not be found. <a href="collection.html">Back to the collection</a></p>'; return; }
    var e = eraOf(p.era), c = catOf(p.category), imgs = p.images || [];
    document.title = p.name + ' — Heritage Antique Jewels';
    var thumbs = imgs.map(function (src, i) { return '<button' + (i === 0 ? ' aria-current="true"' : '') + ' aria-label="View image ' + (i + 1) + '">' + pic(src, p.name) + '</button>'; });
    if (p.video) thumbs.push('<button data-kind="video" data-src="' + esc(p.video) + '"><span class="vid">▶ Video</span></button>');
    root.innerHTML =
      '<div class="crumbs"><a href="index.html">Home</a> / <a href="collection.html">Collection</a>' + (e ? ' / <a href="collection.html?era=' + e.id + '">' + esc(e.name) + '</a>' : '') + '</div>' +
      '<div class="piece"><div class="gallery"><div class="main">' + (imgs[0] ? pic(imgs[0], p.name, '', true) : '') + '</div>' +
      (thumbs.length > 1 ? '<div class="thumbs">' + thumbs.join('') + '</div>' : '') + '</div>' +
      '<div class="details"><span class="eyebrow">' + esc(e ? e.name : (c ? c.name : 'The collection')) + '</span><h1>' + esc(p.name) + '</h1>' +
      '<p class="desc">' + esc(p.description) + '</p><dl class="facts">' +
      (p.circa ? '<div><dt>' + (/\d|century/i.test(p.circa) ? 'Date &amp; origin' : 'Attribution') + '</dt><dd>' + esc(p.circa) + '</dd></div>' : '') +
      (c ? '<div><dt>Category</dt><dd>' + esc(c.name) + '</dd></div>' : '') +
      '<div><dt>Price</dt><dd>' + esc(p.price || 'Price on request') + '</dd></div></dl>' +
      '<div class="actions">' + (p.buy ? '<a class="btn solid" href="' + esc(p.buy) + '">Purchase</a>' : '') +
      '<a class="btn' + (p.buy ? '' : ' solid') + '" href="' + mailto(p.name, p) + '">Enquire by email</a>' +
      (wa(p.name, p) ? '<a class="btn" href="' + wa(p.name, p) + '">Enquire on WhatsApp</a>' : '') + '</div>' +
      '<p class="assure">Condition report available on request · Insured, tracked worldwide shipping</p></div></div>' +
      '<section class="related"><div style="text-align:center"><span class="eyebrow">You may also like</span></div><h2>Similar pieces</h2><div class="grid"></div></section>';
    gallery(root);
  }

  /* ---------- Similar pieces, sold pieces and the wish list ---------- */

  // The piece this page is about: /pieces/<id>(.html) or piece.html?id=<id>
  function currentPiece() {
    var m = location.pathname.match(/\/pieces\/([^\/]+?)(?:\.html)?\/?$/);
    var id = m ? decodeURIComponent(m[1]) : (document.getElementById('piece-root') ? new URLSearchParams(location.search).get('id') : null);
    return id ? PIECES.filter(function (x) { return x.id === id; })[0] || null : null;
  }

  // Same type and same era first, then same type, then same era; never the piece itself or a sold one
  function similar(p, n) {
    return PIECES.map(function (x, i) {
      return { x: x, i: i, s: (x.category === p.category ? 2 : 0) + (p.era && x.era === p.era ? 1 : 0) };
    }).filter(function (o) { return o.x.id !== p.id && available(o.x) && o.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.i - b.i; })
      .slice(0, n).map(function (o) { return o.x; });
  }

  // "Tell me when something like this arrives" form. Sends through Web3Forms when SITE.formKey is set,
  // otherwise opens a ready-written email to SITE.email.
  function wishForm(interest, button) {
    return '<form class="wish" novalidate>' +
      '<label>What are you looking for?<textarea name="looking" rows="3" required placeholder="For example: an Art Deco sapphire ring, under €10,000">' + esc(interest || '') + '</textarea></label>' +
      '<div class="wish-row"><label>Your email<input type="email" name="email" required autocomplete="email"></label>' +
      '<label><span>Your name <i>(optional)</i></span><input type="text" name="name" autocomplete="name"></label></div>' +
      '<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button class="btn solid" type="submit">' + esc(button || 'Tell me when one arrives') + '</button>' +
      '<p class="wish-msg" role="status" hidden></p>' +
      '<p class="wish-small">We will write to you when a piece that matches comes in.</p></form>';
  }
  function wireWish(form, piece) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form.elements, msgEl = form.querySelector('.wish-msg');
      if (f.botcheck.checked) return;
      var looking = f.looking.value.trim(), email = f.email.value.trim(), name = f.name.value.trim();
      if (!looking) { f.looking.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { f.email.focus(); msgEl.textContent = 'Please enter a valid email address.'; msgEl.hidden = false; return; }
      var subject = 'Wish list: ' + looking.slice(0, 70);
      var text = 'Looking for: ' + looking + '\nEmail: ' + email + (name ? '\nName: ' + name : '') +
        (piece ? '\nAsked from the page of: ' + piece.name + ' (Ref. ' + piece.id + ')' : '') + '\nPage: ' + location.href;
      function done(t) {
        form.querySelectorAll('label, .wish-row, button, .wish-small').forEach(function (el) { el.hidden = true; el.style.display = 'none'; });
        msgEl.textContent = t; msgEl.hidden = false;
      }
      function byEmail() {
        location.href = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent('Hello,\n\nPlease let me know when a piece like this arrives:\n\n' + looking + (name ? '\n\n' + name : '') + '\n');
        done('Your email app has opened with your request. Press Send and we will be in touch when a piece like this comes in.');
      }
      var key = keyFor('wish');
      if (!key || !window.fetch) return byEmail();
      form.querySelector('button').disabled = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: subject, from_name: 'Heritage website: Keep watch for me', name: name || email, email: email, message: text })
      }).then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.success) done('Thank you. We will write to you when a piece like this comes in.'); else byEmail(); })
        .catch(byEmail);
    });
  }

  // Piece pages: enquiry links with reference, similar pieces, and the sold state
  function piecePage() {
    var p = currentPiece(); if (!p) return;
    var details = document.querySelector('.piece .details'); if (!details) return;
    var actions = details.querySelector('.actions');
    details.querySelectorAll('a[href^="mailto:"]').forEach(function (a) { a.href = mailto(p.name, p); });
    details.querySelectorAll('[data-wa]').forEach(function (a) { a._piece = p; });

    var rel = document.querySelector('.related'), list = similar(p, 4);
    if (rel) {
      var grid = rel.querySelector('.grid'), h = rel.querySelector('h2');
      if (list.length) { grid.innerHTML = list.map(function (x) { return card(x, '/'); }).join(''); if (h) h.textContent = available(p) ? 'Similar pieces' : 'Similar pieces still available'; }
      else rel.hidden = true;
    }

    if (available(p)) {
      var more = document.createElement('details');
      more.className = 'wish-more';
      more.innerHTML = '<summary>Not quite right? Tell us what you are looking for</summary>' + wishForm('Something like the ' + p.name);
      details.appendChild(more);
      wireWish(more.querySelector('form'), p);
      return;
    }
    // Sold or withdrawn: keep the page and its story, point the visitor to what is still here
    details.querySelectorAll('.facts div').forEach(function (row) {
      var dt = row.querySelector('dt'); if (dt && /price/i.test(dt.textContent)) row.querySelector('dd').textContent = 'Sold';
    });
    var box = document.createElement('div');
    box.className = 'sold-box';
    box.innerHTML = '<p class="sold-note">This piece has found a new home.</p>' +
      '<p class="sold-sub">We find pieces like it regularly. Tell us what you are looking for and we will write when one arrives' +
      (list.length ? ', or see the similar pieces below.' : '.') + '</p>' +
      wishForm('Something like the ' + p.name, 'Tell me when one arrives');
    if (actions) actions.replaceWith(box); else details.appendChild(box);
    wireWish(box.querySelector('form'), p);
  }

  // Any other place that asks for the wish list: <div data-wish data-wish-interest="..."></div>
  function wishSlots() {
    document.querySelectorAll('[data-wish]').forEach(function (slot) {
      slot.innerHTML = wishForm(slot.getAttribute('data-wish-interest') || '', slot.getAttribute('data-wish-button'));
      wireWish(slot.querySelector('form'), null);
    });
    document.querySelectorAll('[data-latest]').forEach(function (el) {
      var n = +el.getAttribute('data-latest') || 4;
      el.innerHTML = PIECES.filter(available).slice(0, n).map(function (x) { return card(x, '/'); }).join('');
    });
  }

  /* ---------- Contact and mailing-list forms ----------
     Sent straight from the page through Web3Forms when SITE.formKey is set.
     Without a key they fall back to a ready-written email, so nothing is ever lost. */
  function sendForm(kind, form, subject, text, fromEmail, fromName, fallbackBody, okText) {
    var key = keyFor(kind);
    var msgEl = form.querySelector('.wish-msg');
    function done(t) {
      form.querySelectorAll('label, .wish-row, button, .wish-small').forEach(function (el) { el.hidden = true; el.style.display = 'none'; });
      msgEl.textContent = t; msgEl.hidden = false;
    }
    function byEmail() {
      location.href = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(fallbackBody);
      done('Your email app has opened with your message. Press Send and we will reply shortly.');
    }
    if (!key || !window.fetch) return byEmail();
    var b = form.querySelector('button'); b.disabled = true; b.textContent = 'Sending…';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: subject, from_name: 'Heritage website: ' + ({ contact: 'Write to Us', selling: 'Sell to Us', join: 'Private Previews' }[kind] || 'form'), name: fromName || fromEmail, email: fromEmail, replyto: fromEmail, message: text })
    }).then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.success) done(okText); else byEmail(); })
      .catch(byEmail);
  }
  // Each form can have its own Web3Forms key (SITE.formKeys); any form without one uses SITE.formKey.
  function keyFor(kind) { var k = S.formKeys || {}; return k[kind] || S.formKey || ''; }
  function badEmail(v) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  // <div data-contact></div>: name, email, phone, topic and message
  function contactForm() {
    return '<form class="wish contact-form" novalidate>' +
      '<label>I would like to know more about<select name="topic"><option value="Collection enquiry">a piece in the collection</option><option value="Selling antique jewellery">selling my antique jewellery</option><option value="Other enquiry">something else</option></select></label>' +
      '<div class="wish-row"><label>Your name<input type="text" name="name" required autocomplete="name"></label>' +
      '<label>Your email<input type="email" name="email" required autocomplete="email"></label></div>' +
      '<label><span>Your phone <i>(optional)</i></span><input type="tel" name="phone" autocomplete="tel"></label>' +
      '<label><span class="msg-label">Your message</span><textarea name="message" rows="5" required></textarea></label>' +
      '<label class="sell-only" hidden><span>Photos <i>(optional, up to 5: front, back, clasp and any marks or hallmarks)</i></span><input type="file" name="photos" accept="image/*" multiple></label>' +
      '<p class="wish-small sell-only" hidden>Include anything you know: what it is, the metal and stones, any signature or hallmarks, size or weight, and where it came from.</p>' +
      '<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button class="btn solid" type="submit">Send Enquiry</button>' +
      '<p class="wish-msg" role="status" hidden></p>' +
      '<p class="wish-small">We reply personally, usually within one working day.</p></form>';
  }
  function wireContact(form) {
    function topicChanged() {
      var selling = /Selling/.test(form.elements.topic.value);
      form.querySelectorAll('.sell-only').forEach(function (el) { el.hidden = !selling; el.style.display = selling ? '' : 'none'; });
      form.querySelector('.msg-label').textContent = selling ? 'Describe the piece or pieces' : 'Your message';
    }
    form.elements.topic.addEventListener('change', topicChanged);
    form._topicChanged = topicChanged; topicChanged();
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form.elements, msgEl = form.querySelector('.wish-msg');
      if (f.botcheck.checked) return;
      var name = f.name.value.trim(), email = f.email.value.trim(), phone = f.phone.value.trim(), message = f.message.value.trim(), topic = f.topic.value;
      msgEl.hidden = true;
      if (!name) { f.name.focus(); return; }
      if (badEmail(email)) { f.email.focus(); msgEl.textContent = 'Please enter a valid email address.'; msgEl.hidden = false; return; }
      if (!message) { f.message.focus(); return; }
      var files = /Selling/.test(topic) && f.photos ? Array.prototype.slice.call(f.photos.files, 0, 5) : [];
      var big = files.filter(function (x) { return x.size > 10 * 1024 * 1024; });
      if (big.length) { msgEl.textContent = 'Each photo must be under 10 MB. Please choose smaller photos.'; msgEl.hidden = false; return; }
      var text = 'Topic: ' + topic + '\nName: ' + name + '\nEmail: ' + email + (phone ? '\nPhone: ' + phone : '') + '\n\n' + message +
        (files.length ? '\n\nPhotos attached: ' + files.length : '') + '\n\nPage: ' + location.href;
      // Photos go with the message only when the form service accepts files (SITE.formFiles: true).
      // Otherwise the visitor's email app opens so they can attach the photos themselves.
      var kind = /Selling/.test(topic) ? 'selling' : 'contact';
      if (files.length && !(keyFor('selling') && S.formFiles && window.FormData)) {
        location.href = 'mailto:' + (S.email || '') + '?subject=' + encodeURIComponent(topic + ' from ' + name) +
          '&body=' + encodeURIComponent('Hello,\n\n' + message + '\n\n' + name + (phone ? '\n' + phone : '') + '\n\n[Please attach your photos to this email]\n');
        form.querySelectorAll('label, .wish-row, button, .wish-small').forEach(function (el) { el.hidden = true; el.style.display = 'none'; });
        msgEl.textContent = 'Your email app has opened with your description. Attach your photos to that email and press Send.'; msgEl.hidden = false;
        return;
      }
      if (files.length) {
        var fd = new FormData();
        fd.append('access_key', keyFor('selling')); fd.append('subject', topic + ' from ' + name); fd.append('from_name', 'Heritage website: Sell to Us');
        fd.append('name', name); fd.append('email', email); fd.append('replyto', email); fd.append('message', text);
        files.forEach(function (x) { fd.append('attachment', x, x.name); });
        var b = form.querySelector('button'); b.disabled = true; b.textContent = 'Sending…';
        fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d && d.success) {
              form.querySelectorAll('label, .wish-row, button, .wish-small').forEach(function (el) { el.hidden = true; el.style.display = 'none'; });
              msgEl.textContent = 'Thank you, ' + name.split(' ')[0] + '. Your description and photos have reached us and we will reply shortly.'; msgEl.hidden = false;
            } else { throw new Error('upload refused'); }
          })
          .catch(function () { b.disabled = false; b.textContent = 'Send Enquiry'; msgEl.textContent = 'The photos could not be sent. Please try again, or write to ' + (S.email || 'us') + ' and attach them.'; msgEl.hidden = false; });
        return;
      }
      sendForm(kind, form, topic + ' from ' + name, text, email, name,
        'Hello,\n\n' + message + '\n\n' + name + (phone ? '\n' + phone : '') + '\n',
        'Thank you, ' + name.split(' ')[0] + '. Your message has reached us and we will reply shortly.');
    });
  }
  // <div data-join>: Private Previews. The visitor picks the jewels and periods they collect,
  // so each preview can go only to the people who want that kind of piece.
  function chips(name, list) {
    return list.map(function (x) {
      return '<label class="chip"><input type="checkbox" name="' + name + '" value="' + esc(x.name) + '"><span>' + esc(x.name) + '</span></label>';
    }).join('');
  }
  function joinForm() {
    return '<form class="wish join-form" novalidate>' +
      '<fieldset><legend>I collect</legend><div class="chips">' + chips('kind', CATS) + '</div></fieldset>' +
      '<fieldset><legend>From these periods</legend><div class="chips">' + chips('period', ERAS) + '</div></fieldset>' +
      '<label>Your email<input type="email" name="email" required autocomplete="email"></label>' +
      '<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button class="btn" type="submit">Request Private Previews</button>' +
      '<p class="wish-msg" role="status" hidden></p>' +
      '<p class="wish-small">Choose as many as you like, or none to see everything. We write only when a piece matches.</p></form>';
  }
  function wireJoin(form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form.elements, msgEl = form.querySelector('.wish-msg');
      if (f.botcheck.checked) return;
      var email = f.email.value.trim();
      if (badEmail(email)) { f.email.focus(); msgEl.textContent = 'Please enter a valid email address.'; msgEl.hidden = false; return; }
      function picked(n) { return Array.prototype.filter.call(form.querySelectorAll('input[name=' + n + ']'), function (c) { return c.checked; }).map(function (c) { return c.value; }); }
      var kinds = picked('kind'), periods = picked('period');
      var kindTxt = kinds.length ? kinds.join(', ') : 'All jewels', periodTxt = periods.length ? periods.join(', ') : 'All periods';
      sendForm('join', form, 'Private previews: ' + kindTxt + ' / ' + periodTxt + ' (' + email + ')',
        'Please send private previews to this collector.\nEmail: ' + email + '\nCollects: ' + kindTxt + '\nPeriods: ' + periodTxt + '\nPage: ' + location.href,
        email, email,
        'Hello,\n\nPlease send me private previews of new pieces.\nI collect: ' + kindTxt + '\nPeriods: ' + periodTxt + '\n',
        'Thank you. We will show you new pieces that match, before they appear on the website.');
    });
  }
  function contactSlots() {
    document.querySelectorAll('[data-contact]').forEach(function (slot) {
      slot.innerHTML = contactForm(); wireContact(slot.querySelector('form'));
    });
    // Buttons that open the contact form with a topic already chosen: <a data-open-contact="Selling antique jewellery">
    document.querySelectorAll('[data-open-contact]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        var box = document.getElementById(a.getAttribute('aria-controls') || 'contact-box'); if (!box) return;
        ev.preventDefault();
        box.hidden = false;
        var sel = box.querySelector('select[name=topic]'); if (sel) { sel.value = a.getAttribute('data-open-contact'); if (sel.form._topicChanged) sel.form._topicChanged(); }
        var first = box.querySelector('input[name=name]'); if (first) first.focus({ preventScroll: true });
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    document.querySelectorAll('[data-join]').forEach(function (slot) {
      slot.innerHTML = joinForm(); wireJoin(slot.querySelector('form'));
    });
  }

  // Home page: live counts on the era tiles
  function eraCounts() {
    document.querySelectorAll('[data-era-count]').forEach(function (el) {
      var id = el.getAttribute('data-era-count');
      var n = PIECES.filter(function (p) { return p.era === id && available(p); }).length;
      el.textContent = n + (n === 1 ? ' piece' : ' pieces');
    });
  }

  window.HAJ = { pic: pic, card: card, available: available };
  document.addEventListener('DOMContentLoaded', function () { pieceFallback(); piecePage(); wishSlots(); contactSlots(); contacts(); gallery(); collection(); eraCounts(); });
})();
