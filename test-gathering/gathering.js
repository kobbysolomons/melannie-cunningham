/* The Gathering: small lights, far apart, find each other and form a circle behind her. */
(function () {
  var home = document.querySelector('.home'), face = home.querySelector('.face img'), copy = home.querySelector('.copy');
  var canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.className = 'lights'; canvas.setAttribute('aria-hidden', 'true');
  home.insertBefore(canvas, home.firstChild);
  // The warm glow is painted once; only its strength changes, which costs almost nothing.
  var warm = document.createElement('canvas'); warm.className = 'lights'; warm.setAttribute('aria-hidden', 'true'); home.insertBefore(warm, canvas);
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 1024px)');
  var CYCLE = 25, GATHER = 3, MEET = 10.5, PART = 17.5, APART = 24.5;   // seconds
  var W, H, cx, cy, R, area, words = [], lights = [], clock = 0, last = 0, frame = 0, seen = true, paused = false, seed;

  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); }

  // One soft light, drawn once and reused.
  var glow = document.createElement('canvas'); glow.width = glow.height = 64;
  (function () { var q = glow.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, 'rgba(255,240,208,1)'); f.addColorStop(.1, 'rgba(246,214,150,.95)'); f.addColorStop(.26, 'rgba(210,172,107,.34)'); f.addColorStop(.6, 'rgba(210,172,107,.07)'); f.addColorStop(1, 'rgba(210,172,107,0)');
    q.fillStyle = f; q.fillRect(0, 0, 64, 64); })();

  function measure() {
    var h = home.getBoundingClientRect(), f = face.getBoundingClientRect(), c = copy.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5);
    W = h.width; H = h.height; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    cx = f.left - h.left + f.width * .47; cy = f.top - h.top + f.height * (wide.matches ? .345 : .36); R = f.width * (wide.matches ? .365 : .4);
    // Lights fade out before they reach any words, film or button.
    words = [];
    copy.querySelectorAll('.film, .cap a, h1 , .para, .cta, .link, .when').forEach(function (e) {
      var q = document.createRange(); q.selectNodeContents(e);
      (e.matches('.film, .cta') ? [e.getBoundingClientRect()] : Array.prototype.slice.call(q.getClientRects())).forEach(function (b) { if (b.width) words.push([b.left - h.left, b.top - h.top, b.right - h.left, b.bottom - h.top]); });
    });
    area = wide.matches ? { x: c.right - h.left + 10, y: 0, r: W, b: H } : { x: 0, y: c.bottom - h.top + 8, r: W, b: H };
    warm.width = Math.round(W); warm.height = Math.round(H);
    var w = warm.getContext('2d'), halo = w.createRadialGradient(cx, cy, R * .55, cx, cy, R * 1.5);
    halo.addColorStop(0, 'rgba(210,172,107,0)'); halo.addColorStop(.42, 'rgba(210,172,107,.2)'); halo.addColorStop(1, 'rgba(210,172,107,0)');
    w.fillStyle = halo; w.fillRect(0, 0, W, H);
    f = wide.matches ? w.createLinearGradient(area.x - 90, 0, area.x + 110, 0) : w.createLinearGradient(0, area.y, 0, area.y + 90);
    f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(.5, 'rgba(0,0,0,.35)'); f.addColorStop(1, 'rgba(0,0,0,1)');
    w.globalCompositeOperation = 'destination-in'; w.fillStyle = f; w.fillRect(0, 0, W, H);
    seed = 20270; lights = [];
    var n = wide.matches ? 84 : 46;
    for (var i = 0; i < n; i++) {
      var ring = i % 4 === 3 ? 1.1 : i % 7 === 5 ? .93 : 1;
      lights.push({ x: area.x + rnd() * (area.r - area.x), y: area.y + rnd() * (area.b - area.y), a: i / n * Math.PI * 2 + (rnd() - .5) * .05, ring: ring + (rnd() - .5) * .025,
        s: (i % 11 === 0 ? 17 : 7) + rnd() * 7, late: rnd() * .34, p: rnd() * 6.28, v: .5 + rnd() * .7, bend: (rnd() - .5) * 90 });
    }
  }
  function clear(x, y) {
    var near = 99;
    for (var i = 0; i < words.length; i++) { var b = words[i], dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]); near = Math.min(near, Math.sqrt(dx * dx + dy * dy)); }
    return Math.max(0, Math.min(1, (near - 8) / 26));
  }
  function together(t) { return t < PART ? (t - GATHER) / (MEET - GATHER) : 1 - (t - PART) / (APART - PART); }
  function draw() {
    var t = clock % CYCLE, m = together(t), whole = ease(m);
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    warm.style.opacity = (.25 + .75 * whole * whole).toFixed(3);
    for (var i = 0; i < lights.length; i++) {
      var o = lights[i], e = ease((m * 1.34 - o.late)), turn = o.a + clock * .022;
      var hx = o.x + Math.sin(clock * .11 * o.v + o.p) * 34, hy = o.y + Math.cos(clock * .09 * o.v + o.p * 1.7) * 30;
      var rx = cx + Math.cos(turn) * R * o.ring, ry = cy + Math.sin(turn) * R * o.ring, arc = Math.sin(e * Math.PI) * o.bend;
      var x = hx + (rx - hx) * e + arc, y = hy + (ry - hy) * e - arc * .5;
      var edge = clear(x, y);
      if (edge <= 0) continue;
      var flame = .78 + .22 * Math.sin(clock * (1.1 + o.v) + o.p * 3), s = o.s * (1 + .5 * e);
      g.globalAlpha = edge * flame * (.58 + .42 * e);
      g.drawImage(glow, x - s, y - s, s * 2, s * 2);
    }
  }
  // Thirty pictures a second is plenty for candlelight, and kind to batteries.
  function tick(now) { frame = 0; if (now - last < 30) return run(); var d = Math.min(.2, (now - last) / 1000 || 0); last = now; clock += d; draw(); run(); }
  function run() { if (!frame && seen && !paused && !calm.matches && !document.hidden) frame = requestAnimationFrame(tick); }
  function rest() { cancelAnimationFrame(frame); frame = 0; }
  function start() { measure(); if (calm.matches) { clock = 14; rest(); draw(); } else { draw(); last = performance.now(); run(); } button.hidden = calm.matches; }

  var button = document.createElement('button');
  button.type = 'button'; button.className = 'still-button'; button.setAttribute('aria-label', 'Pause the moving lights'); button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', function () { paused = !paused; button.setAttribute('aria-pressed', paused); if (paused) rest(); else { last = performance.now(); run(); } });
  home.appendChild(button);
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) { last = performance.now(); run(); } else rest(); }).observe(face);
  document.addEventListener('visibilitychange', function () { last = performance.now(); document.hidden ? rest() : run(); });
  var width = 0; new ResizeObserver(function () { if (Math.abs(home.clientWidth - width) > 1 || Math.abs(home.clientHeight - H) > 1) { width = home.clientWidth; start(); } }).observe(home);
  calm.addEventListener('change', start);
  if (location.hash.slice(0, 3) === '#t=') { clock = +location.hash.slice(3); }
  if (face.complete) start(); else face.addEventListener('load', start);
})();
