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
      if (!S.formKey || !window.fetch) return byEmail();
      form.querySelector('button').disabled = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: S.formKey, subject: subject, from_name: 'Heritage website wish list', name: name || email, email: email, message: text })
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

  // Home page: live counts on the era tiles
  function eraCounts() {
    document.querySelectorAll('[data-era-count]').forEach(function (el) {
      var id = el.getAttribute('data-era-count');
      var n = PIECES.filter(function (p) { return p.era === id && available(p); }).length;
      el.textContent = n + (n === 1 ? ' piece' : ' pieces');
    });
  }

  window.HAJ = { pic: pic, card: card, available: available };
  document.addEventListener('DOMContentLoaded', function () { pieceFallback(); piecePage(); wishSlots(); contacts(); gallery(); collection(); eraCounts(); });
})();
