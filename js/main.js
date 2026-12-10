/* Valerie Lam portfolio: industry filter + email lightbox.
   Works on any page that has .vl-work on it, including pages
   Cargo loads without a full reload. Safe to paste once,
   site-wide. No libraries needed. */
(function () {
  if (window.vlWorkReady) { return; }
  window.vlWorkReady = true;

  function closest(el, cls) {
    while (el && el.nodeType === 1) {
      if ((' ' + el.className + ' ').indexOf(' ' + cls + ' ') > -1) { return el; }
      el = el.parentNode;
    }
    return null;
  }
  function hasClass(el, cls) { return (' ' + el.className + ' ').indexOf(' ' + cls + ' ') > -1; }
  function addClass(el, cls) { if (!hasClass(el, cls)) { el.className += ' ' + cls; } }
  function removeClass(el, cls) { el.className = (' ' + el.className + ' ').replace(' ' + cls + ' ', ' ').replace(/^\s+|\s+$/g, ''); }

  /* ---------- Filter ---------- */
  function applyFilter(page, tag) {
    var emails = page.querySelectorAll('.vl-email');
    var shown = 0, i;
    for (i = 0; i < emails.length; i++) {
      var tags = ' ' + (emails[i].getAttribute('data-industry') || '') + ' ';
      if (tag === 'all' || tags.indexOf(' ' + tag + ' ') > -1) { removeClass(emails[i], 'vl-hide'); shown++; }
      else { addClass(emails[i], 'vl-hide'); }
    }
    var pills = page.querySelectorAll('.vl-pill');
    for (i = 0; i < pills.length; i++) {
      if (pills[i].getAttribute('data-filter') === tag) { addClass(pills[i], 'vl-on'); } else { removeClass(pills[i], 'vl-on'); }
    }
    var select = page.querySelector('.vl-select');
    if (select) { select.value = tag; }
    var empty = page.querySelector('.vl-empty');
    if (empty) { if (shown === 0) { addClass(empty, 'vl-show'); } else { removeClass(empty, 'vl-show'); } }
  }

  /* ---------- Lightbox ---------- */
  var box = null, lastFocus = null, oldPad = '';
  function fullSrc(img) {
    return img.getAttribute('data-full') || img.getAttribute('src_o') || img.getAttribute('data-src') || img.currentSrc || img.src;
  }
  function cardSrc(card) {
    var full = card.getAttribute('data-full');
    if (full) { return full; }
    var img = card.querySelector('img');
    if (img) { return fullSrc(img); }
    var crop = card.querySelector('.vl-crop');
    var bg = crop ? (crop.style.backgroundImage || window.getComputedStyle(crop).backgroundImage) : '';
    var m = /url\(["']?([^"')]+)["']?\)/.exec(bg || '');
    return m ? m[1] : '';
  }
  function openLightbox(card) {
    var src = cardSrc(card);
    if (!src) { return; }
    lastFocus = card;
    box = document.createElement('div');
    box.className = 'vl-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<button class="vl-lightbox-close" type="button" aria-label="Close">&times;</button><div class="vl-lightbox-inner"><img alt=""></div>';
    var big = box.querySelector('.vl-lightbox-inner img');
    big.src = src;
    big.alt = card.getAttribute('title') || '';
    document.body.appendChild(box);
    /* Hiding the scrollbar makes the page wider; pad the right
       edge by the scrollbar's width so nothing moves. */
    var bar = window.innerWidth - document.documentElement.clientWidth;
    oldPad = document.body.style.paddingRight;
    if (bar > 0) {
      var cur = parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = (cur + bar) + 'px';
    }
    addClass(document.body, 'vl-noscroll');
    box.scrollTop = 0;
    setTimeout(function () { if (box) { addClass(box, 'vl-open'); } }, 10);
    box.querySelector('.vl-lightbox-close').focus();
  }
  function closeLightbox() {
    if (!box) { return; }
    var old = box;
    box = null;
    removeClass(old, 'vl-open');
    removeClass(document.body, 'vl-noscroll');
    document.body.style.paddingRight = oldPad;
    setTimeout(function () { if (old.parentNode) { old.parentNode.removeChild(old); } }, 200);
    if (lastFocus) { try { lastFocus.focus(); } catch (e) {} }
  }

  /* ---------- Events (delegated, so they survive page changes) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (box) {
      /* Clicking the email itself keeps it open; anywhere else closes. */
      if (t.tagName === 'IMG' && closest(t, 'vl-lightbox-inner')) { return; }
      e.preventDefault();
      closeLightbox();
      return;
    }
    var pill = closest(t, 'vl-pill');
    if (pill && closest(pill, 'vl-work')) {
      e.preventDefault();
      applyFilter(closest(pill, 'vl-work'), pill.getAttribute('data-filter'));
      return;
    }
    var card = closest(t, 'vl-email');
    if (card && closest(card, 'vl-work')) {
      /* Stop Cargo's own image zoom from opening as well. */
      e.preventDefault();
      e.stopPropagation();
      openLightbox(card);
    }
  }, true);

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && hasClass(t, 'vl-select')) {
      var page = closest(t, 'vl-work');
      if (page) { applyFilter(page, t.value); }
    }
  }, true);

  document.addEventListener('keydown', function (e) {
    var k = e.key || e.keyCode;
    if (box && (k === 'Escape' || k === 'Esc' || k === 27)) { closeLightbox(); return; }
    if (!box && (k === 'Enter' || k === 13 || k === ' ' || k === 32)) {
      var card = closest(e.target, 'vl-email');
      if (card) { e.preventDefault(); openLightbox(card); }
    }
  });
})();
