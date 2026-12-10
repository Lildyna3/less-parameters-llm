/* =============================================================================
   FOR YOU, MUM. — main experience
   Reads everything personal from js/config.js (window.MUM_CONFIG).
   Modules: content · music · modal · welcome · navigation · garden · letters ·
            reasons · wishes · finale · surprise · secrets · countdown · toast
   ========================================================================== */
(function () {
  "use strict";

  var A = window.Animations;
  var CFG = window.MUM_CONFIG || {};
  var REDUCED = A.prefersReducedMotion();

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function get(path, fallback) {
    var v = path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, CFG);
    return v == null ? fallback : v;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0;
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, REDUCED ? Math.min(ms, 60) : ms); }); }
  var settings = get("settings", {});
  var fromName = get("fromName", "");

  /* ---------- content from config ---------- */
  function fillText() {
    $$("[data-text]").forEach(function (node) {
      var value = get(node.getAttribute("data-text"), "");
      node.textContent = value;
    });
    var msg = $("#welcome-message");
    get("welcome.message", []).forEach(function (line) { msg.appendChild(el("p", null, line)); });
    if (get("mumName")) document.title = "For You, " + get("mumName") + ".";
  }

  /* ---------- toast ---------- */
  var Toast = (function () {
    var node = $("#toast"), timer;
    function show(text, note, ms) {
      clearTimeout(timer);
      node.textContent = text;
      if (note) node.appendChild(el("small", null, note));
      node.classList.add("is-shown");
      timer = setTimeout(function () { node.classList.remove("is-shown"); }, ms || 5200);
    }
    return { show: show };
  })();

  /* ---------- music ---------- */
  var Music = (function () {
    var audio = null, player = $(".player"), playBtn = $("#play-btn"), muteBtn = $("#mute-btn");
    var userPaused = false, failed = false, fadeTimer;
    var target = Math.max(0, Math.min(1, get("music.volume", 0.55)));

    function ensure() {
      if (audio || failed) return audio;
      var src = get("music.src", "");
      if (!src) { failed = true; player.hidden = true; return null; }
      audio = new Audio();
      audio.src = src;
      audio.loop = true;
      audio.preload = "auto";
      audio.setAttribute("playsinline", "");
      audio.addEventListener("play", sync);
      audio.addEventListener("pause", sync);
      audio.addEventListener("error", function () {
        failed = true;
        player.hidden = true;
        Toast.show("The music couldn’t be found — check music.src in js/config.js.");
      });
      return audio;
    }

    function fadeTo(vol, ms, done) {
      clearInterval(fadeTimer);
      if (!audio) return;
      var start = audio.volume, t0 = performance.now();
      fadeTimer = setInterval(function () {
        var k = Math.min(1, (performance.now() - t0) / ms);
        try { audio.volume = start + (vol - start) * k; } catch (e) { /* iOS: volume is read-only */ }
        if (k >= 1) { clearInterval(fadeTimer); if (done) done(); }
      }, 40);
    }

    function play() {
      if (!ensure()) return;
      userPaused = false;
      try { audio.volume = 0; } catch (e) { /* ignore */ }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { sync(); });
      fadeTo(target, 2500);
    }
    function pause(byUser) {
      if (!audio) return;
      if (byUser) userPaused = true;
      fadeTo(0, 500, function () { audio.pause(); });
    }
    function toggle() {
      if (!ensure()) return;
      if (audio.paused) play(); else pause(true);
    }
    function toggleMute() {
      if (!ensure()) return;
      audio.muted = !audio.muted;
      sync();
    }
    function sync() {
      var playing = audio && !audio.paused;
      var muted = audio && audio.muted;
      player.classList.toggle("is-playing", !!playing);
      player.classList.toggle("is-muted", !!muted);
      playBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      muteBtn.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
      muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    }
    /** Called by the finale: plays only if the visitor hasn't chosen to pause. */
    function playIfWanted() {
      if (!userPaused && (!audio || audio.paused)) play();
    }

    playBtn.addEventListener("click", toggle);
    muteBtn.addEventListener("click", toggleMute);

    // Be polite: pause while the tab is hidden, resume when it returns.
    var wasPlaying = false;
    document.addEventListener("visibilitychange", function () {
      if (!audio) return;
      if (document.hidden) { wasPlaying = !audio.paused; if (wasPlaying) audio.pause(); }
      else if (wasPlaying && !userPaused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    });

    return { play: play, playIfWanted: playIfWanted, ensure: ensure };
  })();

  /* ---------- modal manager (focus, inert, escape) ---------- */
  var Modal = (function () {
    var stack = [];
    var background = [$("#main"), $(".topbar"), $("#surprise-btn"), $("#dots")];

    function setBackgroundInert(on, keepControls) {
      background.forEach(function (n) { if (n) n.inert = on && !(keepControls && n.classList.contains("topbar")); });
    }
    function open(node, opts) {
      opts = opts || {};
      var entry = { node: node, trigger: opts.trigger || document.activeElement, onClose: opts.onClose };
      stack.push(entry);
      if (stack.length > 1) stack[stack.length - 2].node.inert = true;
      node.hidden = false;
      setBackgroundInert(true, opts.keepControls);
      document.body.classList.add("modal-open");
      void node.offsetWidth; // reflow so the transition runs
      node.classList.add("is-open");
      var focusTarget = opts.focus || $(".modal__x", node) || node;
      setTimeout(function () { focusTarget.focus({ preventScroll: true }); }, 60);
    }
    function close(node) {
      var idx = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].node === node) { idx = i; break; }
      if (idx < 0) return;
      var entry = stack.splice(idx, 1)[0];
      node.classList.remove("is-open");
      setTimeout(function () { if (!node.classList.contains("is-open")) node.hidden = true; }, REDUCED ? 50 : 650);
      if (stack.length) {
        stack[stack.length - 1].node.inert = false;
      } else {
        setBackgroundInert(false);
        document.body.classList.remove("modal-open");
      }
      if (entry.onClose) entry.onClose();
      if (entry.trigger && entry.trigger.focus) entry.trigger.focus({ preventScroll: true });
    }
    function top() { return stack.length ? stack[stack.length - 1].node : null; }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && top()) { e.preventDefault(); close(top()); }
    });
    document.addEventListener("click", function (e) {
      var closer = e.target.closest("[data-close]");
      if (!closer) return;
      var host = closer.closest(".modal, .finale");
      if (host) close(host);
    });
    return { open: open, close: close };
  })();

  /* ---------- welcome ---------- */
  function initWelcome() {
    var welcome = $("#welcome"), btn = $("#open-btn"), main = $("#main");
    btn.addEventListener("click", function () {
      Music.play();
      A.Ambient.burstFrom(btn, { count: 40, power: 1.2 });
      welcome.classList.add("is-leaving");
      document.body.classList.remove("is-locked");
      document.body.classList.add("is-open");
      main.inert = false;
      window.scrollTo(0, 0);
      setTimeout(function () {
        welcome.hidden = true;
        var hero = $("#hero");
        hero.focus({ preventScroll: true });
        if (Countdown.state === "today") celebrateToday();
      }, REDUCED ? 100 : 1700);
    });
  }

  /* ---------- navigation: progress bar & chapter dots ---------- */
  function initNavigation() {
    var sections = $$("main .section");
    var dots = $("#dots"), bar = $("#progress-bar");

    if (settings.showProgress === false) {
      $(".progress").hidden = true;
      dots.hidden = true;
    }

    sections.forEach(function (sec) {
      var b = el("button");
      b.type = "button";
      b.setAttribute("data-goto", sec.id);
      b.setAttribute("aria-label", "Go to " + sec.getAttribute("data-chapter"));
      b.appendChild(el("span", null, sec.getAttribute("data-chapter")));
      dots.appendChild(b);
    });

    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-goto]");
      if (!t) return;
      var target = document.getElementById(t.getAttribute("data-goto"));
      if (!target) return;
      target.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      setTimeout(function () { target.focus({ preventScroll: true }); }, REDUCED ? 0 : 700);
    });

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window) {
      var buttons = $$("button", dots);
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          buttons.forEach(function (b) {
            b.setAttribute("aria-current", b.getAttribute("data-goto") === entry.target.id ? "true" : "false");
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- garden ---------- */
  function initGarden() {
    var bed = $("#garden-bed"), tally = $("#garden-tally");
    var modal = $("#flower-modal");
    var flowers = get("garden.flowers", []);
    var bloomed = new Set();

    function updateTally() {
      if (!bloomed.size) { tally.textContent = "Tap a flower to let it bloom"; return; }
      tally.textContent = bloomed.size === flowers.length
        ? "The whole garden is in bloom — just for you"
        : bloomed.size + " of " + flowers.length + " flowers in bloom";
    }

    flowers.forEach(function (f, i) {
      var item = el("div");
      item.setAttribute("role", "listitem");
      var btn = el("button", "flower");
      btn.type = "button";
      btn.setAttribute("aria-label", f.title + " — open this flower");
      btn.setAttribute("aria-haspopup", "dialog");
      var art = el("span", "flower__art");
      art.style.setProperty("--sway", (5 + (i % 3) * 1.3).toFixed(1) + "s");
      art.style.setProperty("--delay", (-i * 1.7).toFixed(1) + "s");
      art.innerHTML = A.buildFlower(f.colour, i);
      btn.appendChild(art);
      btn.appendChild(el("span", "flower__label", f.title));
      btn.appendChild(el("span", "flower__hint", "tap to bloom"));
      item.appendChild(btn);
      bed.appendChild(item);

      btn.addEventListener("click", function () {
        var first = !bloomed.has(i);
        btn.classList.add("is-bloomed");
        btn.querySelector(".flower__hint").textContent = "bloomed";
        bloomed.add(i);
        updateTally();
        var head = btn.querySelector(".flower-glow") || btn;
        A.Ambient.burstFrom(head, { count: first ? 30 : 16, power: 0.9 });
        wait(first ? 750 : 250).then(function () { openFlower(f, btn); });
      });
    });

    function openFlower(f, trigger) {
      $("#flower-modal-art").innerHTML = A.buildBloom(f.colour);
      $("#flower-modal-title").textContent = f.title;
      var list = $("#flower-modal-list");
      list.innerHTML = "";
      (f.messages || []).forEach(function (m, i) {
        var li = el("li", null, m);
        li.style.transitionDelay = (0.25 + i * 0.18) + "s";
        list.appendChild(li);
      });
      modal.querySelector(".card").scrollTop = 0;
      Modal.open(modal, { trigger: trigger });
    }
    updateTally();
  }

  /* ---------- letters ---------- */
  function initLetters() {
    var list = $("#letters-list"), tally = $("#letters-tally"), modal = $("#letter-modal");
    var letters = get("letters.items", []);
    var read = new Set(), envelopes = [], current = -1;

    function updateTally() {
      tally.textContent = !read.size
        ? "Open whichever calls to you first"
        : read.size === letters.length
          ? "Every letter read. Thank you for reading them."
          : read.size + " of " + letters.length + " letters opened";
    }

    letters.forEach(function (letter, i) {
      var li = el("li", "envelope-item reveal");
      li.style.transitionDelay = (i * 0.08) + "s";
      var btn = el("button", "envelope");
      btn.type = "button";
      btn.setAttribute("aria-label", "Open the letter: " + letter.title);
      btn.setAttribute("aria-haspopup", "dialog");
      btn.innerHTML =
        '<span class="envelope__back" aria-hidden="true"></span>' +
        '<span class="envelope__peek" aria-hidden="true"></span>' +
        '<span class="envelope__front" aria-hidden="true"></span>' +
        '<span class="envelope__flap" aria-hidden="true"></span>' +
        '<span class="envelope__seal" aria-hidden="true"><svg><use href="#i-heart"/></svg></span>' +
        '<span class="envelope__num" aria-hidden="true"></span>' +
        '<span class="envelope__title"></span>';
      btn.querySelector(".envelope__num").textContent = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"][i] || (i + 1);
      btn.querySelector(".envelope__title").textContent = letter.title;
      li.appendChild(btn);
      list.appendChild(li);
      envelopes.push(btn);
      btn.addEventListener("click", function () {
        btn.classList.add("is-opening");
        wait(700).then(function () { openLetter(i, btn); });
      });
    });

    function render(i) {
      var letter = letters[i];
      current = i;
      $("#letter-title").textContent = letter.title;
      $("#letter-greeting").textContent = letter.greeting || "Dear " + get("mumName", "Mum") + ",";
      var body = $("#letter-body");
      body.innerHTML = "";
      (letter.paragraphs || []).forEach(function (p) { body.appendChild(el("p", null, p)); });
      $("#letter-signoff").textContent = letter.signoff || "With love,";
      $("#letter-from").textContent = fromName;
      $("#letter-next").textContent = i < letters.length - 1 ? "Next letter" : "Back to the first";
      read.add(i);
      envelopes[i].classList.add("is-read");
      envelopes[i].setAttribute("aria-label", "Read again: " + letter.title);
      updateTally();
      $(".paper", modal).scrollTop = 0;
    }

    function openLetter(i, trigger) {
      render(i);
      Modal.open(modal, {
        trigger: trigger,
        onClose: function () {
          setTimeout(function () { envelopes.forEach(function (e) { e.classList.remove("is-opening"); }); }, 400);
        }
      });
    }

    $("#letter-next").addEventListener("click", function () {
      var next = (current + 1) % letters.length;
      modal.classList.remove("is-open");
      wait(550).then(function () {
        render(next);
        void modal.offsetWidth;
        modal.classList.add("is-open");
      });
    });
    updateTally();
  }

  /* ---------- reasons ---------- */
  function initReasons() {
    var items = get("reasons.items", []);
    if (!items.length) return;
    var text = $("#reason-text"), count = $("#reason-count"), btn = $("#reason-btn");
    var order = [0].concat(shuffle(items.map(function (_, i) { return i; }).slice(1)));
    var pos = 0, busy = false, rounds = 0;

    function show() {
      text.textContent = items[order[pos]];
      count.textContent = "Reason " + (pos + 1) + " of " + items.length;
    }
    show();

    btn.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      A.Ambient.burstFrom(btn, { count: 18, power: 0.8 });
      text.classList.remove("is-in");
      text.classList.add("is-out");
      wait(500).then(function () {
        pos++;
        if (pos >= items.length) {
          pos = 0;
          rounds++;
          var last = order[order.length - 1];
          order = shuffle(order);
          if (order[0] === last && order.length > 1) order.push(order.shift());
          Toast.show("That’s every reason I could fit on this page.", "The truth is, I’d never run out");
        }
        show();
        text.classList.remove("is-out");
        void text.offsetWidth;
        text.classList.add("is-in");
        busy = false;
      });
    });
  }

  /* ---------- wishes ---------- */
  function initWishes() {
    var grid = $("#wishes-grid");
    get("wishes.items", []).forEach(function (w, i) {
      var li = el("li", "wish");
      li.style.transitionDelay = ((i % 4) * 0.12) + "s";
      li.style.setProperty("--float-delay", (-i * 0.9).toFixed(1) + "s");
      var icon = el("span", "wish__icon");
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = '<svg><use href="#w-' + (w.icon || "heart") + '"/></svg>';
      li.appendChild(icon);
      li.appendChild(el("h3", "wish__title", w.title));
      li.appendChild(el("p", "wish__text", w.text));
      grid.appendChild(li);
    });
  }

  /* ---------- the final letter (cinematic) ---------- */
  function initFinale() {
    var finale = $("#finale"), lines = $("#finale-lines");
    var timers = [];
    var f = get("finalLetter", {});

    (f.lines || []).forEach(function (line) {
      var p = el("p", null, line);
      p.setAttribute("data-step", "");
      lines.appendChild(p);
    });
    $("#finale-closing").textContent = f.closing || "";
    $("#finale-love").textContent = f.love || "";
    $("#finale-signature").textContent = f.signature || "";
    $("#finale-from").textContent = fromName;
    ["#finale-closing", "#finale-love", ".finale__flourish", "#finale-signature", "#finale-from", "#finale-actions"]
      .forEach(function (s) { $(s, finale).setAttribute("data-step", ""); });

    function play() {
      timers.forEach(clearTimeout);
      timers = [];
      var steps = $$("[data-step]", finale);
      steps.forEach(function (s) { s.classList.remove("is-shown"); });
      $(".finale__scroll", finale).scrollTop = 0;
      if (REDUCED) { steps.forEach(function (s) { s.classList.add("is-shown"); }); return; }
      var t = 1400;
      steps.forEach(function (s, i) {
        timers.push(setTimeout(function () {
          s.classList.add("is-shown");
          if (s.id === "finale-closing") {
            var r = s.getBoundingClientRect();
            A.Ambient.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 46, power: 1.3 });
          }
          // keep the newest line in view on small screens
          if (s.getBoundingClientRect().bottom > window.innerHeight - 40) {
            s.scrollIntoView({ behavior: "smooth", block: "end" });
          }
        }, t));
        var isLine = s.parentNode === lines;
        t += isLine ? 3600 : s.id === "finale-closing" ? 2600 : 1500;
      });
    }

    $("#finale-btn").addEventListener("click", function (e) {
      document.body.classList.add("finale-mode");
      A.Ambient.setMode("finale");
      Music.playIfWanted();
      Modal.open(finale, {
        trigger: e.currentTarget,
        keepControls: true,
        onClose: function () {
          timers.forEach(clearTimeout);
          document.body.classList.remove("finale-mode");
          A.Ambient.setMode("normal");
        }
      });
      play();
    });
    $("#finale-replay").addEventListener("click", play);
  }

  /* ---------- surprise button ---------- */
  function initSurprise() {
    var btn = $("#surprise-btn"), modal = $("#surprise-modal"), text = $("#surprise-text");
    var items = get("surprises", []);
    if (settings.showSurpriseButton === false || !items.length) { btn.hidden = true; return; }
    var bag = [], lastShown = null;

    function next() {
      if (!bag.length) {
        bag = shuffle(items);
        if (bag[0] === lastShown && bag.length > 1) bag.push(bag.shift());
      }
      lastShown = bag.shift();
      text.textContent = lastShown;
      text.classList.remove("is-in");
      void text.offsetWidth;
      text.classList.add("is-in");
    }

    btn.addEventListener("click", function () {
      next();
      A.Ambient.burstFrom(btn, { count: 30, power: 1 });
      Modal.open(modal, { trigger: btn, focus: $("#surprise-again") });
    });
    $("#surprise-again").addEventListener("click", function (e) {
      next();
      A.Ambient.burstFrom(e.currentTarget, { count: 18, power: 0.8 });
    });
  }

  /* ---------- hidden messages ---------- */
  function initSecrets() {
    var spots = $$("[data-secret]");
    var messages = get("hiddenMessages", []);
    if (settings.showHiddenMessages === false || !messages.length) {
      spots.forEach(function (s) { s.hidden = true; });
      return;
    }
    var assigned = new Map();
    var total = Math.min(spots.length, messages.length);
    spots.slice(total).forEach(function (s) { s.hidden = true; });

    spots.slice(0, total).forEach(function (spot) {
      spot.addEventListener("click", function () {
        if (!assigned.has(spot)) {
          // the last secret found always gets the final message
          var idx = assigned.size === total - 1 ? messages.length - 1 : Math.min(assigned.size, messages.length - 2);
          assigned.set(spot, idx);
          spot.classList.add("is-found");
          spot.setAttribute("aria-label", "A hidden surprise you’ve already found");
        }
        A.Ambient.burstFrom(spot, { count: 16, power: 0.6 });
        var found = assigned.size;
        Toast.show(messages[assigned.get(spot)],
          found === total ? "All " + total + " little secrets found" : found + " of " + total + " little secrets found");
      });
    });
  }

  /* ---------- countdown ---------- */
  var Countdown = { state: "before" };
  function parseBirthday(str) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(str || "").trim());
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], 0, 0, 0, 0); // local midnight
  }
  function initCountdown() {
    var box = $("#countdown"), label = $("#countdown-label"), units = $("#countdown-units"), cele = $("#countdown-celebrate");
    var nums = {};
    $$("[data-unit]", box).forEach(function (n) { nums[n.getAttribute("data-unit")] = n; });
    var start = parseBirthday(get("birthday"));
    if (!start) { box.hidden = true; return; }
    var end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
    var timer;

    function setState(state) {
      if (Countdown.state === state && box.getAttribute("data-state") === state) return;
      Countdown.state = state;
      box.setAttribute("data-state", state);
      box.classList.toggle("is-after", state === "after");
      document.body.classList.toggle("birthday-mode", state === "today");
      if (state === "before") {
        label.textContent = get("countdown.before", "Until your birthday");
        units.hidden = false;
        cele.hidden = true;
      } else {
        label.textContent = state === "today" ? "Today" : "";
        label.hidden = state !== "today";
        units.hidden = true;
        cele.hidden = false;
        cele.textContent = state === "today"
          ? get("countdown.today", "Today is your day.")
          : get("countdown.after", "You are celebrated every single day.");
      }
    }

    function tick() {
      var now = new Date();
      if (now < start) {
        setState("before");
        var diff = Math.floor((start - now) / 1000);
        var d = Math.floor(diff / 86400), h = Math.floor(diff % 86400 / 3600),
            m = Math.floor(diff % 3600 / 60), s = diff % 60;
        nums.days.textContent = d;
        nums.hours.textContent = String(h).padStart(2, "0");
        nums.minutes.textContent = String(m).padStart(2, "0");
        nums.seconds.textContent = String(s).padStart(2, "0");
        var ariaText = d + " days, " + h + " hours and " + m + " minutes until your birthday";
        if (box.getAttribute("aria-label") !== ariaText) box.setAttribute("aria-label", ariaText);
      } else if (now < end) {
        if (Countdown.state === "before" && document.body.classList.contains("is-open")) {
          setState("today");
          celebrateToday();
        } else setState("today");
      } else {
        setState("after");
        clearInterval(timer);
      }
    }
    tick();
    // aria-live only announces meaningful changes, not every second
    box.setAttribute("aria-live", "off");
    timer = setInterval(tick, 1000);
  }
  function celebrateToday() {
    var w = window.innerWidth, h = window.innerHeight;
    A.Ambient.burst(w * 0.3, h * 0.35, { count: 40, power: 1.3 });
    setTimeout(function () { A.Ambient.burst(w * 0.7, h * 0.3, { count: 40, power: 1.3 }); }, 400);
    setTimeout(function () { A.Ambient.burst(w * 0.5, h * 0.45, { count: 50, power: 1.5 }); }, 800);
    Toast.show(get("countdown.todayNote", "Happy Birthday ♡"), null, 6500);
  }

  /* ---------- boot ---------- */
  function boot() {
    fillText();
    A.Ambient.init({ petals: settings.petals !== false, particles: settings.particles !== false });
    initCountdown();
    initWelcome();
    initNavigation();
    initGarden();
    initLetters();
    initReasons();
    initWishes();
    initFinale();
    initSurprise();
    initSecrets();
    A.observeReveals();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
