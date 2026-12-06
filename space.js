/* NeuroReplay "Mission" layer: starfield, mission clock, altitude rail, CTA launch.
   Purely decorative (everything it touches is aria-hidden). Honours reduced motion:
   the starfield is drawn once and nothing animates. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Starfield: sparse white stars in three depth layers. Scrolling down makes them
  //    stream upward (we are climbing); fast scrolling stretches them into short streaks.
  var cv = document.getElementById('starfield');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, stars = [];
    var lastY = window.scrollY, vel = 0, running = true;

    function seed() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(W * H / 4200, 420));
      stars = [];
      for (var i = 0; i < n; i++) {
        var z = Math.random();                       // depth: 0 far … 1 near
        stars.push({
          x: Math.random() * W, y: Math.random() * H, z: z,
          r: .25 + z * z * 1.15,
          a: .25 + Math.random() * .6,
          tw: Math.random() * Math.PI * 2,
          warm: Math.random() < .06                  // a few faint orange stars
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var streak = Math.min(Math.abs(vel) * 0.9, 60);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = s.a * (reduce ? 1 : .78 + .22 * Math.sin(t * .0012 + s.tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = s.warm ? '#ff8a5c' : '#ecebe6';
        var len = streak * s.z;
        if (len > 1.2) {
          ctx.fillRect(s.x - s.r / 2, s.y - (vel > 0 ? 0 : len), s.r, len);
        } else {
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function step(t) {
      if (!running) return;
      var y = window.scrollY, dy = y - lastY; lastY = y;
      vel += (dy - vel) * .18;                       // smoothed scroll velocity
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.y -= (dy * (.06 + s.z * .32)) - (.02 + s.z * .05);   // parallax + slow drift down
        if (s.y < -60) { s.y += H + 120; s.x = Math.random() * W; }
        else if (s.y > H + 60) { s.y -= H + 120; s.x = Math.random() * W; }
      }
      draw(t);
      requestAnimationFrame(step);
    }

    seed();
    if (reduce) { draw(0); }
    else { requestAnimationFrame(step); }

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { seed(); if (reduce) draw(0); }, 150);
    });
    document.addEventListener('visibilitychange', function () {
      if (reduce) return;
      var was = running; running = !document.hidden;
      if (running && !was) { lastY = window.scrollY; requestAnimationFrame(step); }
    });
  }

  // ── Mission bar: version + elapsed time since the page opened.
  var ver = document.getElementById('mVer');
  if (ver && window.NR_CONFIG && window.NR_CONFIG.version) ver.textContent = window.NR_CONFIG.version;
  var clock = document.getElementById('mClock');
  if (clock) {
    var t0 = Date.now();
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var s = Math.floor((Date.now() - t0) / 1000);
      clock.textContent = two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60);
    };
    tick();
    if (!reduce) setInterval(tick, 1000);
  }

  // ── Altitude rail: page scroll mapped to 0 → 408 km (ISS orbit).
  var ship = document.getElementById('altShip'), val = document.getElementById('altVal');
  if (ship && val) {
    var queued = false;
    var update = function () {
      queued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      var pct = (p * 100).toFixed(2) + '%';
      ship.style.bottom = pct; val.style.bottom = pct;
      var km = Math.round(p * 408);
      val.firstChild.nodeValue = (km < 10 ? '00' : km < 100 ? '0' : '') + km + ' km';
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ── CTA: the rocket lifts off once the launch pad is well in view.
  var launchPad = document.getElementById('launchPad');
  if (launchPad && !reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { launchPad.classList.add('is-launched'); io.disconnect(); }
      });
    }, { threshold: .75 });
    io.observe(launchPad);
  }
})();

/* Hero mockup: switch the layout between 1, 2 and 4 cameras. */
(function () {
  'use strict';
  var box = document.getElementById('camCount');
  if (!box) return;
  var rig = box.closest('.rig');
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-n]');
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    box.querySelectorAll('button').forEach(function (x) {
      x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
    });
    rig.setAttribute('data-cams', b.getAttribute('data-n'));
    rig.classList.remove('is-switching'); void rig.offsetWidth; rig.classList.add('is-switching');
  });
})();
