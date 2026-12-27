/* About page, mobile only: turns the row of polaroids into a strip that
   swipes left and right with no end. The three photos are repeated many
   times, and whenever the strip comes to rest it quietly jumps back to an
   identical spot near the middle, so there is always more on both sides.
   On desktop the copies are hidden and the row stays as is (css/about.css). */
(function () {
  var strip = document.querySelector('.vl-polaroids');
  if (!strip) return;

  var SETS_PER_SIDE = 10;
  var originals = Array.prototype.slice.call(strip.children);
  var count = originals.length;

  function copySet() {
    var set = document.createDocumentFragment();
    originals.forEach(function (card) {
      var copy = card.cloneNode(true);
      var img = copy.querySelector('img');
      copy.classList.add('vl-polaroid-copy');
      copy.setAttribute('aria-hidden', 'true');
      img.alt = '';
      img.loading = 'eager';
      set.appendChild(copy);
    });
    return set;
  }
  for (var i = 0; i < SETS_PER_SIDE; i++) {
    strip.insertBefore(copySet(), strip.firstChild);
    strip.appendChild(copySet());
  }

  var isStrip = false;
  var touching = false;
  var dragging = false;
  var timer;

  function setWidth() {
    return strip.children[count].offsetLeft - strip.children[0].offsetLeft;
  }
  /* Scroll position that centers the middle photo of the original three */
  function home() {
    var card = originals[1];
    return card.offsetLeft + card.offsetWidth / 2 - strip.clientWidth / 2;
  }
  function recenter() {
    var width = setWidth();
    var sets = Math.round((home() - strip.scrollLeft) / width);
    if (sets) strip.scrollLeft += sets * width;
  }

  strip.addEventListener('scroll', function () {
    if (!isStrip) return;
    clearTimeout(timer);
    var room = strip.scrollWidth - strip.clientWidth;
    if (strip.scrollLeft < 5 || strip.scrollLeft > room - 5) {
      recenter();
    } else {
      timer = setTimeout(function () {
        if (!touching && !dragging) recenter();
      }, 200);
    }
  }, { passive: true });

  strip.addEventListener('touchstart', function () { touching = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (name) {
    strip.addEventListener(name, function () { touching = false; }, { passive: true });
  });

  /* Click and drag with a mouse, for narrow browser windows */
  var startX, startScroll;
  strip.addEventListener('mousedown', function (e) {
    if (!isStrip || e.button !== 0) return;
    e.preventDefault();
    dragging = true;
    startX = e.clientX;
    startScroll = strip.scrollLeft;
  });
  window.addEventListener('mousemove', function (e) {
    if (dragging) strip.scrollLeft = startScroll - (e.clientX - startX);
  });
  window.addEventListener('mouseup', function () {
    if (!dragging) return;
    dragging = false;
    recenter();
  });

  /* Start on the middle photo, and again if the window switches to mobile */
  function update() {
    var now = getComputedStyle(strip).overflowX === 'auto';
    if (now && !isStrip) strip.scrollLeft = home();
    isStrip = now;
  }
  update();
  window.addEventListener('resize', update);
})();
