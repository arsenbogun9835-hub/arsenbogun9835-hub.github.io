/* Runs before first paint: turns the hero into wireframes for the build intro.
   If crew.js doesn't start the intro within 2.5 s, the page shows as usual. */
(function () {
  var d = document.documentElement;
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  d.classList.add('intro');
  setTimeout(function () {
    if (!d.classList.contains('intro-run')) d.classList.remove('intro');
  }, 2500);
})();
