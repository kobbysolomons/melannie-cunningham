(function () {
  var root = document.documentElement, button = document.querySelector('.toggle'), main = document.querySelector('main'), foot = document.querySelector('.foot');
  function menu(open) {
    root.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    main.inert = foot.inert = open;
  }
  button.addEventListener('click', function () { menu(!root.classList.contains('open')); });
  document.querySelector('.menu').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('open')) { menu(false); button.focus(); } });
  matchMedia('(min-width: 1024px)').addEventListener('change', function () { menu(false); });

  /* A film link becomes its player in place. */
  document.addEventListener('click', function (e) {
    var film = e.target.closest('a.film[data-embed]');
    if (!film || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var box = document.createElement('div'), frame = document.createElement('iframe');
    box.className = 'film playing';
    frame.src = film.dataset.embed;
    frame.title = film.dataset.title;
    frame.allowFullscreen = true;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    box.appendChild(frame);
    film.replaceWith(box);
    frame.focus();
  });
})();
