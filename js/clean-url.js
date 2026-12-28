/* Drops ".html" from the address bar when someone arrives on an old link
   (val.world/about.html shows as val.world/about). Skipped when a page is
   opened straight from a folder, where the full file name is needed. */
(function () {
  var here = window.location;
  if (here.protocol === 'file:' || !/\.html$/.test(here.pathname)) return;
  window.history.replaceState(window.history.state, '', here.pathname.slice(0, -5) + here.search + here.hash);
})();
