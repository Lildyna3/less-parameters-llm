/* =============================================================================
   FOR YOU, MUM. — animations
   • Ambient: one lightweight <canvas> for floating petals, golden light motes
     and celebratory bursts (sprites are pre-rendered for speed).
   • Flowers: builds the SVG flowers used in the garden.
   • Reveal: fades sections in as they scroll into view.
   Exposed as window.Animations.
   ========================================================================== */
(function () {
  "use strict";

  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  function prefersReducedMotion() { return reducedMotionQuery.matches; }

  /* ---------------------------------------------------------------------------
     Ambient canvas
     ------------------------------------------------------------------------ */
  var Ambient = (function () {
    var canvas, ctx, width = 0, height = 0, dpr = 1;
    var petals = [], motes = [], bursts = [];
    var petalSprites = [], moteSprite, sparkleSprite, heartSprite;
    var running = false, rafId = 0, last = 0;
    var mode = "normal";
    var settings = { petals: true, particles: true };

    var PETAL_COLOURS = [
      ["#F3D3D3", "#DFA9A9"],
      ["#F8E1DE", "#E7B9B5"],
      ["#F6E5E5", "#D9A3A3"],
      ["#F7E4D3", "#E7C3A6"],
      ["#FBEFE6", "#EBCFC0"]
    ];

    function makeSprite(size, draw) {
      var c = document.createElement("canvas");
      c.width = c.height = size;
      var g = c.getContext("2d");
      draw(g, size);
      return c;
    }

    function buildSprites() {
      petalSprites = PETAL_COLOURS.map(function (pair) {
        return makeSprite(64, function (g, s) {
          var grd = g.createLinearGradient(0, 0, s, s);
          grd.addColorStop(0, pair[0]);
          grd.addColorStop(1, pair[1]);
          g.fillStyle = grd;
          g.beginPath();
          g.moveTo(s * 0.5, s * 0.95);
          g.bezierCurveTo(s * 0.05, s * 0.7, s * 0.08, s * 0.2, s * 0.42, s * 0.06);
          g.quadraticCurveTo(s * 0.5, s * 0.14, s * 0.58, s * 0.06);
          g.bezierCurveTo(s * 0.92, s * 0.2, s * 0.95, s * 0.7, s * 0.5, s * 0.95);
          g.fill();
          g.strokeStyle = "rgba(255,255,255,.45)";
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(s * 0.5, s * 0.88);
          g.quadraticCurveTo(s * 0.46, s * 0.5, s * 0.5, s * 0.2);
          g.stroke();
        });
      });
      moteSprite = makeSprite(64, function (g, s) {
        var grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        grd.addColorStop(0, "rgba(255,240,205,1)");
        grd.addColorStop(0.25, "rgba(232,200,140,.75)");
        grd.addColorStop(1, "rgba(201,166,107,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, s, s);
      });
      sparkleSprite = makeSprite(64, function (g, s) {
        var grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        grd.addColorStop(0, "rgba(255,250,235,1)");
        grd.addColorStop(0.3, "rgba(226,190,120,.6)");
        grd.addColorStop(1, "rgba(201,166,107,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, s, s);
        g.fillStyle = "rgba(255,248,230,.95)";
        g.beginPath();
        var c = s / 2;
        g.moveTo(c, c - s * 0.45);
        g.quadraticCurveTo(c + 2, c - 2, c + s * 0.45, c);
        g.quadraticCurveTo(c + 2, c + 2, c, c + s * 0.45);
        g.quadraticCurveTo(c - 2, c + 2, c - s * 0.45, c);
        g.quadraticCurveTo(c - 2, c - 2, c, c - s * 0.45);
        g.fill();
      });
      heartSprite = makeSprite(64, function (g, s) {
        g.fillStyle = "#D9A3A3";
        g.beginPath();
        g.moveTo(s / 2, s * 0.86);
        g.bezierCurveTo(s * 0.1, s * 0.6, s * 0.05, s * 0.3, s * 0.28, s * 0.2);
        g.bezierCurveTo(s * 0.42, s * 0.14, s * 0.5, s * 0.26, s / 2, s * 0.32);
        g.bezierCurveTo(s * 0.5, s * 0.26, s * 0.58, s * 0.14, s * 0.72, s * 0.2);
        g.bezierCurveTo(s * 0.95, s * 0.3, s * 0.9, s * 0.6, s / 2, s * 0.86);
        g.fill();
      });
    }

    function rand(a, b) { return a + Math.random() * (b - a); }

    function targetCounts() {
      var area = width * height;
      var p = Math.round(Math.min(28, Math.max(10, area / 42000)));
      var m = Math.round(Math.min(60, Math.max(22, area / 22000)));
      if (mode === "finale") { p = Math.round(p * 1.5); m = Math.round(m * 1.3); }
      return { petals: settings.petals ? p : 0, motes: settings.particles ? m : 0 };
    }

    function newPetal(anywhere) {
      var size = rand(10, 22) * (width < 600 ? 0.9 : 1);
      return {
        x: rand(-20, width + 20),
        y: anywhere ? rand(-height * 0.1, height) : rand(-80, -20),
        size: size,
        vy: rand(14, 30) * (size / 18),
        vx: rand(-6, 10),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.8, 0.8),
        flip: rand(0, Math.PI * 2),
        vflip: rand(0.6, 1.6),
        sway: rand(10, 30),
        swayF: rand(0.25, 0.6),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.55, 0.9),
        sprite: petalSprites[(Math.random() * petalSprites.length) | 0]
      };
    }

    function newMote(anywhere) {
      return {
        x: rand(0, width),
        y: anywhere ? rand(0, height) : height + 20,
        r: rand(2, 6.5),
        vy: -rand(4, 12),
        vx: rand(-3, 3),
        tw: rand(0, Math.PI * 2),
        twF: rand(0.6, 1.6),
        alpha: rand(0.25, 0.7)
      };
    }

    function resize() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function fill() {
      var t = targetCounts();
      while (petals.length < t.petals) petals.push(newPetal(true));
      while (motes.length < t.motes) motes.push(newMote(true));
    }

    function step(dt, time) {
      var t = targetCounts();
      ctx.clearRect(0, 0, width, height);

      // golden light motes
      ctx.globalCompositeOperation = "source-over";
      for (var i = motes.length - 1; i >= 0; i--) {
        var m = motes[i];
        m.y += m.vy * dt;
        m.x += m.vx * dt + Math.sin(time * 0.0004 + m.tw) * 0.15;
        if (m.y < -20) {
          if (motes.length > t.motes) { motes.splice(i, 1); continue; }
          motes[i] = m = newMote(false);
        }
        var a = m.alpha * (0.55 + 0.45 * Math.sin(time * 0.001 * m.twF + m.tw));
        var d = m.r * 4;
        ctx.globalAlpha = Math.max(0, a);
        ctx.drawImage(moteSprite, m.x - d / 2, m.y - d / 2, d, d);
      }
      while (motes.length < t.motes && Math.random() < 0.3) motes.push(newMote(false));

      // petals
      for (var j = petals.length - 1; j >= 0; j--) {
        var p = petals[j];
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(time * 0.001 * p.swayF + p.phase) * p.sway) * dt;
        p.rot += p.vr * dt;
        p.flip += p.vflip * dt;
        if (p.y > height + 40 || p.x < -60 || p.x > width + 60) {
          if (petals.length > t.petals) { petals.splice(j, 1); continue; }
          petals[j] = p = newPetal(false);
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip)));
        ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
      while (petals.length < t.petals && Math.random() < 0.05) petals.push(newPetal(false));

      // bursts
      for (var k = bursts.length - 1; k >= 0; k--) {
        var b = bursts[k];
        b.life += dt;
        if (b.life >= b.max) { bursts.splice(k, 1); continue; }
        b.vx *= Math.pow(0.12, dt);
        b.vy = b.vy * Math.pow(0.12, dt) + b.g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
        var life = b.life / b.max;
        var s = b.size * (life < 0.15 ? life / 0.15 : 1);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(life, 2));
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.drawImage(b.sprite, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      step(dt, now);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (running || !canvas) return;
      running = true;
      last = 0;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function init(opts) {
      canvas = document.getElementById("ambient");
      if (!canvas || !canvas.getContext) return;
      ctx = canvas.getContext("2d");
      settings.petals = !opts || opts.petals !== false;
      settings.particles = !opts || opts.particles !== false;
      buildSprites();
      resize();
      var resizeTimer;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
      });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop();
        else if (!prefersReducedMotion()) start();
      });
      if (prefersReducedMotion()) {
        // A calm, still scene: a few motes drawn once, no movement.
        settings.petals = false;
        fill();
        step(0, 0);
        return;
      }
      fill();
      start();
    }

    /** A celebratory burst of sparkles, petals and tiny hearts at (x, y) in viewport px. */
    function burst(x, y, opts) {
      if (!ctx || prefersReducedMotion()) return;
      opts = opts || {};
      var count = opts.count || 26;
      var power = opts.power || 1;
      for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = rand(80, 260) * power;
        var kind = Math.random();
        var sprite = kind < 0.5 ? sparkleSprite : kind < 0.8 ? petalSprites[(Math.random() * petalSprites.length) | 0] : heartSprite;
        bursts.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60 * power,
          g: kind < 0.5 ? 20 : 90,
          rot: rand(0, Math.PI * 2),
          vr: rand(-3, 3),
          size: sprite === sparkleSprite ? rand(14, 30) : rand(10, 18),
          sprite: sprite,
          life: 0,
          max: rand(1.1, 2)
        });
      }
      if (!running && !document.hidden) start();
    }

    function burstFrom(el, opts) {
      if (!el) return;
      var r = el.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, opts);
    }

    function setMode(next) {
      mode = next;
      if (!prefersReducedMotion()) fill();
    }

    return { init: init, burst: burst, burstFrom: burstFrom, setMode: setMode };
  })();

  /* ---------------------------------------------------------------------------
     SVG flowers
     ------------------------------------------------------------------------ */
  var FLOWER_TYPES = {
    rose:  { outer: "#E2AEAE", inner: "#CF8E8F", stroke: "#B97677", center: "#F2D2CB", dot: "#B97677", count: 8,  innerCount: 6, shape: "round",   swirl: true },
    gold:  { outer: "#F0D49C", inner: "#E2BE7C", stroke: "#B58C4A", center: "#9C7540", dot: "#6E5227", count: 13, innerCount: 0, shape: "long" },
    blush: { outer: "#F7DADA", inner: "#EDBFBF", stroke: "#CF9898", center: "#E6BF6E", dot: "#B58C4A", count: 8,  innerCount: 0, shape: "notch" },
    lilac: { outer: "#DCCAE5", inner: "#C4ACD3", stroke: "#A68BBA", center: "#F2DCA9", dot: "#B58C4A", count: 6,  innerCount: 6, shape: "pointed" },
    peach: { outer: "#F6D3BA", inner: "#ECB394", stroke: "#CE9070", center: "#F7E3B8", dot: "#C08A55", count: 10, innerCount: 7, shape: "round" },
    ivory: { outer: "#FFF9EE", inner: "#F5E7CD", stroke: "#CDB487", center: "#DDB977", dot: "#9C7540", count: 6,  innerCount: 0, shape: "lily" }
  };
  var PETAL_PATHS = {
    round:   "M0 0C-17-8-19-32-8-40C-3-43 3-43 8-40C19-32 17-8 0 0Z",
    long:    "M0 0C-5-10-6.5-36 0-43C6.5-36 5-10 0 0Z",
    notch:   "M0 0C-12-8-18-30-12-40L-4-36L0-42L4-36L12-40C18-30 12-8 0 0Z",
    pointed: "M0 0C-15-10-15-28 0-43C15-28 15-10 0 0Z",
    lily:    "M0 0C-13-10-13-30 0-45C13-30 13-10 0 0Z"
  };
  var uid = 0;

  function flowerHead(typeName) {
    var t = FLOWER_TYPES[typeName] || FLOWER_TYPES.rose;
    var id = "fl" + (++uid);
    var d = PETAL_PATHS[t.shape];
    var out = [];
    out.push(
      '<defs>' +
        '<radialGradient id="' + id + 'o" cx="0" cy="0" r="44" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0" stop-color="' + t.inner + '"/><stop offset="1" stop-color="' + t.outer + '"/></radialGradient>' +
        '<radialGradient id="' + id + 'i" cx="0" cy="0" r="36" gradientUnits="userSpaceOnUse">' +
          '<stop offset="0" stop-color="' + t.stroke + '" stop-opacity=".55"/><stop offset="1" stop-color="' + t.inner + '"/></radialGradient>' +
        '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="#FFF1D6" stop-opacity=".95"/><stop offset="1" stop-color="#FFF1D6" stop-opacity="0"/></radialGradient>' +
      '</defs>'
    );
    out.push('<circle class="flower-glow" r="62" fill="url(#' + id + 'g)"/>');
    var i, angle;
    for (i = 0; i < t.count; i++) {
      angle = (360 / t.count) * i;
      out.push('<g class="petal" style="--r:' + angle.toFixed(1) + 'deg;--i:' + i + '">' +
        '<path d="' + d + '" fill="url(#' + id + 'o)" stroke="' + t.stroke + '" stroke-width=".8" stroke-linejoin="round"/>' +
        '<path d="M0-4Q-1-20 0-34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>' +
      '</g>');
    }
    for (i = 0; i < t.innerCount; i++) {
      angle = (360 / t.innerCount) * i + 180 / t.innerCount;
      out.push('<g class="petal petal--inner" style="--r:' + angle.toFixed(1) + 'deg;--i:' + (t.count + i) + '">' +
        '<path d="' + d + '" transform="scale(.72)" fill="url(#' + id + 'i)" stroke="' + t.stroke + '" stroke-width="1" stroke-linejoin="round"/>' +
      '</g>');
    }
    out.push('<g class="flower-center">');
    if (t.swirl) {
      out.push(
        '<circle r="10" fill="' + t.center + '" stroke="' + t.stroke + '" stroke-width=".8"/>' +
        '<path d="M0-6C5-6 7-2 6 2C4 6-2 7-5 3C-7 0-5-4-1-4C2-4 3-1 2 1C1 2-1 2-1 1" fill="none" stroke="' + t.dot + '" stroke-width="1.1" stroke-linecap="round"/>'
      );
    } else {
      out.push('<circle r="8.5" fill="' + t.center + '" stroke="' + t.dot + '" stroke-opacity=".5" stroke-width=".8"/>');
      for (i = 0; i < 9; i++) {
        angle = (Math.PI * 2 / 9) * i;
        out.push('<circle cx="' + (Math.cos(angle) * 4.6).toFixed(2) + '" cy="' + (Math.sin(angle) * 4.6).toFixed(2) + '" r=".95" fill="' + t.dot + '"/>');
      }
      if (t.shape === "lily") {
        for (i = 0; i < 6; i++) {
          angle = (Math.PI * 2 / 6) * i + 0.3;
          var x = Math.cos(angle) * 18, y = Math.sin(angle) * 18;
          out.push('<path d="M0 0L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="' + t.dot + '" stroke-width=".7"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.6" fill="' + t.dot + '"/>');
        }
      }
    }
    out.push('</g>');
    return out.join("");
  }

  /** Full flower with stem and leaves (garden). */
  function buildFlower(typeName, variant) {
    var lean = [-6, 4, -3, 6, -5, 3][variant % 6];
    var leafSide = variant % 2 ? -1 : 1;
    return (
      '<svg viewBox="0 0 120 186" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' +
        '<path d="M60 186C' + (58 - lean) + ' 150 ' + (62 + lean) + ' 112 ' + (60 + lean / 2) + ' 62" fill="none" stroke="#9FA884" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M60 150C' + (60 + 24 * leafSide) + ' 140 ' + (60 + 32 * leafSide) + ' 124 ' + (60 + 38 * leafSide) + ' 116C' + (60 + 18 * leafSide) + ' 116 ' + (60 + 4 * leafSide) + ' 130 60 150Z" fill="#C9CFB0" stroke="#9FA884" stroke-width="1"/>' +
        '<path d="M60 170C' + (60 - 20 * leafSide) + ' 164 ' + (60 - 28 * leafSide) + ' 152 ' + (60 - 32 * leafSide) + ' 144C' + (60 - 14 * leafSide) + ' 146 ' + (60 - 4 * leafSide) + ' 156 60 170Z" fill="#D6DABF" stroke="#9FA884" stroke-width="1"/>' +
        '<g transform="translate(' + (60 + lean / 2) + ' 54) scale(1.32)">' + flowerHead(typeName) + '</g>' +
      '</svg>'
    );
  }

  /** Flower head only, fully bloomed (message card). */
  function buildBloom(typeName) {
    return '<svg viewBox="-56 -56 112 112" class="is-bloomed" aria-hidden="true" focusable="false">' + flowerHead(typeName) + '</svg>';
  }

  /* ---------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */
  function observeReveals(root) {
    var els = (root || document).querySelectorAll(".reveal, .wish");
    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  window.Animations = {
    Ambient: Ambient,
    buildFlower: buildFlower,
    buildBloom: buildBloom,
    observeReveals: observeReveals,
    prefersReducedMotion: prefersReducedMotion
  };
})();
