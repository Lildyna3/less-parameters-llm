/* =============================================================================
   FOR YOU, MUM. — main experience
   Everything personal comes from js/config.js (window.MUM_CONFIG).
   Modules: content · banner · music · dialogs · opening · navigation ·
            statement · notes · letters/reader · reasons · wishes · finale ·
            surprise · secrets
   ========================================================================== */
(function () {
  "use strict";

  var M = window.Motion;
  var CFG = window.MUM_CONFIG || {};
  var REDUCED = M.reduced();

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
  function icon(id, cls) {
    return '<svg class="' + (cls || "") + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0;
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function later(ms, fn) { return setTimeout(fn, REDUCED ? Math.min(ms, 40) : ms); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("fym-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("fym-" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var settings = get("settings", {});
  var mumName = get("mumName", "Mum");
  var fromName = get("fromName", "");
  var ORDINALS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

  /* ---------- content ---------- */
  function fillText() {
    $$("[data-text]").forEach(function (node) { node.textContent = get(node.getAttribute("data-text"), ""); });
    var msg = $("#welcome-message");
    get("welcome.message", []).forEach(function (line) { msg.appendChild(el("p", null, line)); });
    document.title = "For You, " + mumName + ".";
  }

  /* ---------- banner (iOS-style notification) ---------- */
  var Banner = (function () {
    var node = $("#banner"), timer;
    function show(title, text, ms) {
      clearTimeout(timer);
      $("#banner-title").textContent = title || "";
      $("#banner-text").textContent = text || "";
      node.classList.add("is-shown");
      timer = setTimeout(function () { node.classList.remove("is-shown"); }, ms || 5200);
    }
    return { show: show };
  })();

  /* ---------- music ---------- */
  var Music = (function () {
    var controls = $(".topbar__controls"), playBtn = $("#play-btn"), muteBtn = $("#mute-btn"), pref = $("#music-pref");
    var audio = null, failed = false, userPaused = false, fadeTimer;
    var target = Math.max(0, Math.min(1, get("music.volume", 0.55)));
    var src = get("music.src", "");

    if (!src) { failed = true; controls.classList.add("no-music"); pref.closest(".switch-row").hidden = true; }
    pref.checked = store.get("music", get("music.startOn", true) !== false);
    pref.addEventListener("change", function () { store.set("music", pref.checked); });

    function ensure() {
      if (audio || failed) return audio;
      audio = new Audio();
      audio.src = src;
      audio.loop = true;
      audio.preload = "auto";
      audio.setAttribute("playsinline", "");
      audio.addEventListener("play", sync);
      audio.addEventListener("pause", sync);
      audio.addEventListener("volumechange", sync);
      audio.addEventListener("error", function () {
        failed = true;
        controls.classList.add("no-music");
        Banner.show("Music", "The music file couldn’t be found. Check music.src in js/config.js.");
      });
      return audio;
    }
    function fadeTo(vol, ms, done) {
      clearInterval(fadeTimer);
      if (!audio) return;
      var start = audio.volume, t0 = performance.now();
      fadeTimer = setInterval(function () {
        var k = Math.min(1, (performance.now() - t0) / ms);
        try { audio.volume = start + (vol - start) * k; } catch (e) { /* iOS: read-only */ }
        if (k >= 1) { clearInterval(fadeTimer); if (done) done(); }
      }, 40);
    }
    function play() {
      if (!ensure()) return;
      userPaused = false;
      try { audio.volume = 0; } catch (e) { /* ignore */ }
      var p = audio.play();
      if (p && p.catch) p.catch(function () { sync(); });
      fadeTo(target, 2000);
    }
    function pause() {
      if (!audio) return;
      userPaused = true;
      fadeTo(0, 400, function () { audio.pause(); });
    }
    function sync() {
      var playing = !!audio && !audio.paused;
      var muted = !!audio && audio.muted;
      controls.classList.toggle("is-playing", playing);
      controls.classList.toggle("is-muted", muted);
      playBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      playBtn.setAttribute("aria-pressed", String(playing));
      muteBtn.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
      muteBtn.setAttribute("aria-pressed", String(muted));
    }
    playBtn.addEventListener("click", function () {
      if (!ensure()) return;
      if (audio.paused) play(); else pause();
    });
    muteBtn.addEventListener("click", function () {
      if (!ensure()) return;
      audio.muted = !audio.muted;
      sync();
    });
    var resume = false;
    document.addEventListener("visibilitychange", function () {
      if (!audio) return;
      if (document.hidden) { resume = !audio.paused; if (resume) audio.pause(); }
      else if (resume && !userPaused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    });
    return {
      /** Called by the opening button: plays only if she left the switch on. */
      start: function () { if (pref.checked && !failed) play(); },
      /** Called by the final letter: plays only if music was wanted and not paused by hand. */
      playIfWanted: function () {
        if (failed || userPaused) return;
        if (audio ? audio.paused && pref.checked : pref.checked) play();
      }
    };
  })();

  /* ---------- dialogs (focus, inert, escape) ---------- */
  var Dialog = (function () {
    var stack = [];
    var background = [$("#main"), $(".topbar"), $("#tabbar")];
    function setInert(on, keepControls) {
      background.forEach(function (n) { n.inert = on && !(keepControls && n.classList.contains("topbar")); });
    }
    function open(node, opts) {
      opts = opts || {};
      stack.push({ node: node, trigger: opts.trigger || document.activeElement, onClose: opts.onClose, bodyClass: opts.bodyClass });
      if (stack.length > 1) stack[stack.length - 2].node.inert = true;
      node.hidden = false;
      setInert(true, opts.keepControls);
      document.body.classList.add("modal-open");
      if (opts.bodyClass) document.body.classList.add(opts.bodyClass);
      void node.offsetWidth;
      node.classList.add("is-open");
      var focusTarget = opts.focus || $(".close-btn, [data-close]:not(.sheet__scrim)", node) || node;
      setTimeout(function () { focusTarget.focus({ preventScroll: true }); }, 60);
    }
    function close(node) {
      var idx = -1;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].node === node) { idx = i; break; }
      if (idx < 0) return;
      var entry = stack.splice(idx, 1)[0];
      node.classList.remove("is-open");
      later(600, function () { if (!node.classList.contains("is-open")) node.hidden = true; });
      if (entry.bodyClass) document.body.classList.remove(entry.bodyClass);
      if (stack.length) stack[stack.length - 1].node.inert = false;
      else { setInert(false); document.body.classList.remove("modal-open"); }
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
      var host = closer.closest(".sheet, .reader, .finale");
      if (host) close(host);
    });
    return { open: open, close: close };
  })();

  /* ---------- opening ---------- */
  function initOpening() {
    var welcome = $("#welcome"), btn = $("#open-btn"), main = $("#main");
    btn.addEventListener("click", function () {
      Music.start();
      welcome.classList.add("is-leaving");
      document.body.classList.remove("is-locked");
      document.body.classList.add("is-open");
      main.inert = false;
      window.scrollTo(0, 0);
      later(1150, function () {
        welcome.hidden = true;
        $("#hero").focus({ preventScroll: true });
      });
    });
  }

  /* ---------- navigation: progress, tab bar ---------- */
  function initNavigation() {
    var bar = $("#progress-bar"), tabbar = $("#tabbar");
    var tabs = $$(".tab", tabbar);
    if (settings.showNavigation === false) tabbar.hidden = true;

    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-goto]");
      if (!t) return;
      var target = document.getElementById(t.getAttribute("data-goto"));
      if (!target) return;
      target.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      later(650, function () { target.focus({ preventScroll: true }); });
    });

    var lastY = window.scrollY, ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.scrollY;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0).toFixed(4) + ")";
        // Tuck the tab bar away while reading downward; bring it back on any upward scroll.
        var nearEnd = y > max - 80;
        if (y > lastY + 6 && y > 300 && !nearEnd && !tabbar.contains(document.activeElement)) tabbar.classList.add("is-tucked");
        else if (y < lastY - 6 || nearEnd || y < 300) tabbar.classList.remove("is-tucked");
        lastY = y;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    tabbar.addEventListener("focusin", function () { tabbar.classList.remove("is-tucked"); });
    onScroll();

    if ("IntersectionObserver" in window) {
      var visible = new Map();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { visible.set(en.target.id, en.isIntersecting); });
        var active = -1;
        tabs.forEach(function (t, i) { if (visible.get(t.getAttribute("data-goto"))) active = i; });
        tabs.forEach(function (t, i) { t.setAttribute("aria-current", i === active ? "true" : "false"); });
        tabbar.classList.toggle("has-active", active >= 0);
        if (active >= 0) tabbar.style.setProperty("--tab", active);
      }, { rootMargin: "-40% 0px -55% 0px" });
      tabs.forEach(function (t) { var s = document.getElementById(t.getAttribute("data-goto")); if (s) io.observe(s); });
    }
  }

  /* ---------- statement ---------- */
  function initStatement() {
    var sentence = get("welcome.statement", "");
    var section = $("#statement");
    if (!sentence) { section.hidden = true; return; }
    M.statement(section, $("#statement-text"), sentence);
  }

  /* ---------- chapter one: notes ---------- */
  var TINTS = [
    ["#FFFFFF", "rgba(248, 226, 224, .95)"],
    ["#FFFFFF", "rgba(240, 223, 192, .9)"],
    ["#FFFFFF", "rgba(252, 236, 226, .95)"],
    ["#FFFFFF", "rgba(236, 228, 214, .95)"],
    ["#FFFFFF", "rgba(248, 230, 210, .9)"],
    ["#FFFFFF", "rgba(246, 222, 226, .9)"]
  ];
  function initNotes() {
    var track = $("#notes-track"), tally = $("#notes-tally");
    var sheet = $("#note-sheet"), list = $("#note-list"), nextBtn = $("#note-next"), dots = $("#note-dots");
    var cards = get("notes.cards", []);
    var opened = new Set(), current = null, shown = 0;

    function updateTally() {
      tally.textContent = !opened.size ? "Tap a card to open it"
        : opened.size === cards.length ? "All six opened. Thank you for reading them."
        : opened.size + " of " + cards.length + " opened";
      if (cards.length !== 6 && opened.size === cards.length) tally.textContent = "All of them opened. Thank you for reading them.";
    }

    cards.forEach(function (c, i) {
      var li = el("li", "reveal");
      li.style.transitionDelay = Math.min(i, 3) * 0.08 + "s";
      var b = el("button", "note-card");
      b.type = "button";
      b.setAttribute("aria-haspopup", "dialog");
      b.setAttribute("aria-label", c.title + ". Open this note.");
      b.style.setProperty("--card-bg", TINTS[i % TINTS.length][0]);
      b.style.setProperty("--card-glow", TINTS[i % TINTS.length][1]);
      b.innerHTML =
        '<span class="note-card__num" aria-hidden="true"></span>' +
        '<span class="note-card__title"></span>' +
        '<span class="note-card__count"></span>' +
        '<span class="note-card__icon" aria-hidden="true">' + icon("n-" + (c.icon || "heart")) + '</span>' +
        '<span class="note-card__plus" aria-hidden="true">' + icon("i-plus", "i-plus") + icon("i-check", "i-check") + '</span>';
      $(".note-card__num", b).textContent = String(i + 1).padStart(2, "0");
      $(".note-card__icon svg", b).style.cssText = "width:100%;height:100%";
      $(".note-card__title", b).textContent = c.title;
      var n = (c.messages || []).length;
      $(".note-card__count", b).textContent = n + (n === 1 ? " thing inside" : " things inside");
      li.appendChild(b);
      track.appendChild(li);
      b.addEventListener("click", function () { openNote(i, b); });
    });

    function renderDots() {
      var total = (current.messages || []).length;
      dots.innerHTML = "";
      for (var k = 0; k < total; k++) {
        var d = el("i");
        if (k < shown) d.className = "is-on";
        if (k === shown - 1) d.className += " is-current";
        dots.appendChild(d);
      }
      nextBtn.textContent = shown >= total ? "Done" : "Continue";
    }
    function revealNext() {
      var msgs = current.messages || [];
      if (shown >= msgs.length) { Dialog.close(sheet); return; }
      $$("li", list).forEach(function (li) { li.classList.remove("is-current"); });
      var li = el("li", "is-current is-new", msgs[shown]);
      list.appendChild(li);
      shown++;
      renderDots();
      if (shown > 1) li.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "nearest" });
    }
    function openNote(i, trigger) {
      current = cards[i];
      shown = 0;
      list.innerHTML = "";
      $("#note-icon").innerHTML = icon("n-" + (current.icon || "heart"));
      $("#note-index").textContent = "Note " + (i + 1) + " of " + cards.length;
      $("#note-title").textContent = current.title;
      revealNext();
      opened.add(i);
      trigger.classList.add("is-read");
      updateTally();
      $(".sheet__scroll", sheet).scrollTop = 0;
      Dialog.open(sheet, { trigger: trigger, focus: nextBtn });
    }
    nextBtn.addEventListener("click", revealNext);
    M.dragDown($(".sheet__grabber", sheet), $(".sheet__panel", sheet), function () { Dialog.close(sheet); });

    // arrows
    var arrows = $$("[data-rail]");
    function updateArrows() {
      var max = track.scrollWidth - track.clientWidth - 2;
      arrows[0].disabled = track.scrollLeft <= 2;
      arrows[1].disabled = track.scrollLeft >= max;
    }
    arrows.forEach(function (a) {
      a.addEventListener("click", function () {
        track.scrollBy({ left: Number(a.getAttribute("data-rail")) * track.clientWidth * 0.8, behavior: REDUCED ? "auto" : "smooth" });
      });
    });
    track.addEventListener("scroll", function () { requestAnimationFrame(updateArrows); }, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();
    updateTally();
  }

  /* ---------- chapter two: letters & reader ---------- */
  var COVERS = {
    blush:     "linear-gradient(160deg, #FCF1F0 0%, #F1D9D7 100%)",
    champagne: "linear-gradient(160deg, #FAF2E4 0%, #E9D7B8 100%)",
    ivory:     "linear-gradient(160deg, #FFFEFA 0%, #F2EADB 100%)",
    sand:      "linear-gradient(160deg, #F6EEE4 0%, #E1D1BD 100%)",
    rose:      "linear-gradient(160deg, #F8E9E7 0%, #E6C6C3 100%)"
  };
  function initLetters() {
    var shelf = $("#shelf"), tally = $("#letters-tally");
    var reader = $("#reader"), scroller = $("#reader-scroll"), options = $("#reader-options"), aa = $("#reader-aa");
    var letters = get("letters.items", []);
    var read = new Set(), items = [], current = 0;
    var size = store.get("reader-size", 20), theme = store.get("reader-theme", "ivory");

    function updateTally() {
      tally.textContent = !read.size ? "Choose any letter to begin"
        : read.size === letters.length ? "Every letter read. Thank you for reading them."
        : read.size + " of " + letters.length + " letters read";
    }

    letters.forEach(function (L, i) {
      var li = el("li", "book-item reveal");
      li.style.transitionDelay = Math.min(i, 3) * 0.08 + "s";
      var b = el("button", "book");
      b.type = "button";
      b.setAttribute("aria-haspopup", "dialog");
      b.style.setProperty("--cover", COVERS[L.cover] || COVERS.ivory);
      b.innerHTML = '<span class="book__kicker"></span><span class="book__title"></span><span class="book__mark" aria-hidden="true">✦</span><span class="book__for"></span>';
      $(".book__kicker", b).textContent = "Letter " + (ORDINALS[i] || i + 1);
      $(".book__title", b).textContent = L.title;
      $(".book__for", b).textContent = "For " + mumName;
      var meta = el("p", "book-meta");
      meta.innerHTML = '<span class="book-meta__dot" aria-hidden="true"></span><span class="book-meta__text">Unread</span>';
      li.appendChild(b);
      li.appendChild(meta);
      shelf.appendChild(li);
      items.push(li);
      b.setAttribute("aria-label", "Letter " + (i + 1) + ": " + L.title + ". Unread.");
      b.addEventListener("click", function () { openLetter(i, b); });
    });

    function applyPrefs() {
      reader.style.setProperty("--reader-size", size + "px");
      reader.setAttribute("data-theme", theme);
      $$("[data-theme]", options).forEach(function (t) { t.setAttribute("aria-checked", String(t.getAttribute("data-theme") === theme)); });
      $('[data-size="-1"]', options).disabled = size <= 16;
      $('[data-size="1"]', options).disabled = size >= 28;
    }
    function render(i) {
      var L = letters[i];
      current = i;
      $("#reader-kicker").textContent = "Letter " + (ORDINALS[i] || i + 1);
      $("#reader-title").textContent = L.title;
      $("#reader-bar-title").textContent = L.title;
      $("#reader-greeting").textContent = L.greeting || "Dear " + mumName + ",";
      var body = $("#reader-body");
      body.innerHTML = "";
      (L.paragraphs || []).forEach(function (p) { body.appendChild(el("p", null, p)); });
      $("#reader-signoff").textContent = L.signoff || "With love,";
      $("#reader-from").textContent = fromName;
      var nextI = (i + 1) % letters.length;
      $(".up-next__label", reader).textContent = nextI === 0 ? "Back to the first letter" : "Up next";
      $("#reader-next-title").textContent = letters[nextI].title;
      $("#reader-next").hidden = letters.length < 2;
      scroller.scrollTop = 0;
      updateProgress();
      read.add(i);
      items[i].classList.add("is-read");
      $(".book-meta__text", items[i]).textContent = "Read";
      $(".book", items[i]).setAttribute("aria-label", "Letter " + (i + 1) + ": " + L.title + ". Read.");
      updateTally();
    }
    function updateProgress() {
      var max = scroller.scrollHeight - scroller.clientHeight;
      var p = max > 0 ? scroller.scrollTop / max : 1;
      $("#reader-progress").style.transform = "scaleX(" + Math.min(1, p).toFixed(3) + ")";
      reader.classList.toggle("is-scrolled", scroller.scrollTop > 90);
    }
    function openLetter(i, trigger) {
      render(i);
      Dialog.open(reader, {
        trigger: trigger, bodyClass: "reader-open",
        onClose: function () { toggleOptions(false); }
      });
      requestAnimationFrame(updateProgress);
    }
    function toggleOptions(force) {
      var show = typeof force === "boolean" ? force : options.hidden;
      options.hidden = !show;
      aa.setAttribute("aria-expanded", String(show));
    }

    scroller.addEventListener("scroll", function () { requestAnimationFrame(updateProgress); }, { passive: true });
    aa.addEventListener("click", function (e) { e.stopPropagation(); toggleOptions(); });
    reader.addEventListener("click", function (e) {
      if (!options.hidden && !options.contains(e.target) && e.target !== aa) toggleOptions(false);
    });
    $$("[data-size]", options).forEach(function (b) {
      b.addEventListener("click", function () {
        size = Math.max(16, Math.min(28, size + Number(b.getAttribute("data-size")) * 2));
        store.set("reader-size", size);
        applyPrefs();
      });
    });
    $$("[data-theme]", options).forEach(function (b) {
      b.addEventListener("click", function () {
        theme = b.getAttribute("data-theme");
        store.set("reader-theme", theme);
        applyPrefs();
      });
    });
    $("#reader-next").addEventListener("click", function () {
      reader.classList.add("is-switching");
      later(320, function () {
        render((current + 1) % letters.length);
        reader.classList.remove("is-switching");
        $("#reader-title").setAttribute("tabindex", "-1");
        $("#reader-title").focus({ preventScroll: true });
      });
    });
    applyPrefs();
    updateTally();
  }

  /* ---------- chapter three: reasons (card stack) ---------- */
  var MESHES = [
    "radial-gradient(80% 120% at 0% 0%, #F6D9D6 0%, rgba(246,217,214,0) 60%), radial-gradient(70% 120% at 100% 20%, #F1E1C4 0%, rgba(241,225,196,0) 60%), #FBF4EC",
    "radial-gradient(80% 120% at 100% 0%, #EFDDBE 0%, rgba(239,221,190,0) 60%), radial-gradient(70% 120% at 0% 40%, #FBE9E3 0%, rgba(251,233,227,0) 60%), #FDF8F1",
    "radial-gradient(90% 120% at 30% 0%, #F7E3DA 0%, rgba(247,227,218,0) 60%), radial-gradient(60% 120% at 100% 60%, #E9DCC6 0%, rgba(233,220,198,0) 60%), #FBF6EF",
    "radial-gradient(80% 120% at 100% 30%, #F4D8D8 0%, rgba(244,216,216,0) 60%), radial-gradient(80% 120% at 0% 0%, #F6EBD6 0%, rgba(246,235,214,0) 60%), #FFFAF4",
    "radial-gradient(90% 120% at 50% 0%, #EEDFC9 0%, rgba(238,223,201,0) 65%), radial-gradient(60% 120% at 0% 70%, #F8E2E0 0%, rgba(248,226,224,0) 60%), #FCF7F0"
  ];
  function initReasons() {
    var items = get("reasons.items", []);
    var deck = $("#deck"), live = $("#deck-live"), btn = $("#reason-btn");
    if (!items.length) { $("#reasons").hidden = true; return; }
    var order = [0].concat(shuffle(items.map(function (_, i) { return i; }).slice(1)));
    var pos = 0, cards = [], busy = false, made = 0;

    function makeCard(n) {
      var idx = order[n % order.length];
      var c = el("article", "journal");
      c.setAttribute("aria-hidden", "true");
      c.innerHTML =
        '<div class="journal__art"><span class="journal__chip"></span></div>' +
        '<div class="journal__body"><p class="journal__text"></p>' +
        '<div class="journal__foot"><span class="journal__for"></span>' + icon("i-heart") + '</div></div>';
      $(".journal__art", c).style.setProperty("--mesh", MESHES[made++ % MESHES.length]);
      $(".journal__chip", c).textContent = "Reason " + ((n % items.length) + 1) + " of " + items.length;
      $(".journal__text", c).textContent = items[idx];
      $(".journal__for", c).textContent = "For " + mumName;
      return c;
    }
    function layout() {
      cards.forEach(function (c, i) {
        c.setAttribute("data-pos", i);
        c.style.transform = "";
        if (i === 0) c.removeAttribute("aria-hidden"); else c.setAttribute("aria-hidden", "true");
      });
      live.textContent = $(".journal__chip", cards[0]).textContent + ". " + $(".journal__text", cards[0]).textContent;
    }
    for (var k = 0; k < Math.min(3, items.length); k++) {
      var c = makeCard(k);
      cards.push(c);
    }
    cards.slice().reverse().forEach(function (c) { deck.appendChild(c); });
    layout();
    live.textContent = ""; // don't announce on load

    function next(dir) {
      if (busy) return;
      busy = true;
      var top = cards.shift();
      top.style.setProperty("--dir", dir || -1);
      top.classList.add("is-leaving");
      pos++;
      if (pos % items.length === 0) {
        Banner.show("Reasons", "That’s every reason I could fit here. The truth is, I’d never run out.", 5200);
      }
      var fresh = makeCard(pos + 2);
      fresh.setAttribute("data-pos", "2");
      deck.insertBefore(fresh, deck.firstChild);
      cards.push(fresh);
      layout();
      later(450, function () { top.remove(); busy = false; });
    }
    btn.addEventListener("click", function () { next(-1); });
    M.swipe(deck, { getTarget: function () { return cards[0]; }, onSwipe: function (dir) { next(dir); } });
  }

  /* ---------- chapter four: wishes ---------- */
  function initWishes() {
    var grid = $("#wishes-grid"), tally = $("#wishes-tally");
    var wishes = get("wishes.items", []);
    var lit = 0;
    function updateTally() {
      tally.textContent = !lit ? "Tap a wish to send it your way"
        : lit === wishes.length ? "Every wish, sent with love."
        : lit + " of " + wishes.length + " wishes sent";
    }
    wishes.forEach(function (w, i) {
      var li = el("li", "reveal");
      li.style.transitionDelay = (i % 4) * 0.07 + "s";
      var b = el("button", "wish");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="wish__icon" aria-hidden="true">' + icon("w-" + (w.icon || "heart")) + '</span>' +
        '<span class="wish__title"></span><span class="wish__text"></span><span class="wish__state">Tap to wish</span>';
      $(".wish__title", b).textContent = w.title;
      $(".wish__text", b).textContent = w.text;
      b.addEventListener("click", function () {
        if (b.classList.contains("is-lit")) return;
        b.classList.add("is-lit", "just-lit");
        b.setAttribute("aria-pressed", "true");
        $(".wish__state", b).textContent = "Wished for you ♡";
        lit++;
        updateTally();
        later(1200, function () { b.classList.remove("just-lit"); });
      });
      li.appendChild(b);
      grid.appendChild(li);
    });
    updateTally();
  }

  /* ---------- chapter five: the final letter ---------- */
  function initFinale() {
    var finale = $("#finale"), lines = $("#finale-lines"), scroller = $("#finale-scroll");
    var timers = [];
    var f = get("finalLetter", {});
    (f.lines || []).forEach(function (line) { var p = el("p", null, line); p.setAttribute("data-step", ""); lines.appendChild(p); });
    $("#finale-closing").textContent = f.closing || "";
    $("#finale-love").textContent = f.love || "";
    $("#finale-signature").textContent = f.signature || "";
    $("#finale-from").textContent = fromName;
    ["#finale-closing", "#finale-love", ".finale__heart", "#finale-signature", "#finale-from", "#finale-actions"]
      .forEach(function (s) { $(s, finale).setAttribute("data-step", ""); });

    function play() {
      timers.forEach(clearTimeout);
      timers = [];
      var steps = $$("[data-step]", finale);
      steps.forEach(function (s) { s.classList.remove("is-shown"); });
      scroller.scrollTop = 0;
      if (REDUCED) { steps.forEach(function (s) { s.classList.add("is-shown"); }); return; }
      var t = 1200;
      steps.forEach(function (s) {
        timers.push(setTimeout(function () {
          s.classList.add("is-shown");
          var r = s.getBoundingClientRect();
          if (r.bottom > window.innerHeight - 24) scroller.scrollBy({ top: r.bottom - window.innerHeight + 64, behavior: "smooth" });
        }, t));
        t += s.parentNode === lines ? 3400 : s.id === "finale-closing" ? 2400 : 1300;
      });
    }
    $("#finale-btn").addEventListener("click", function (e) {
      document.body.classList.add("finale-mode");
      Music.playIfWanted();
      Dialog.open(finale, {
        trigger: e.currentTarget, keepControls: true,
        onClose: function () { timers.forEach(clearTimeout); document.body.classList.remove("finale-mode"); }
      });
      play();
    });
    $("#finale-replay").addEventListener("click", play);
  }

  /* ---------- surprise ---------- */
  function initSurprise() {
    var btn = $("#surprise-btn"), modal = $("#surprise-modal"), text = $("#surprise-text");
    var items = get("surprises", []);
    if (settings.showSurpriseButton === false || !items.length) { btn.hidden = true; $(".topbar__divider").hidden = true; return; }
    var bag = [], last = null;
    function next() {
      if (!bag.length) { bag = shuffle(items); if (bag[0] === last && bag.length > 1) bag.push(bag.shift()); }
      last = bag.shift();
      text.textContent = last;
      text.classList.remove("is-new");
      void text.offsetWidth;
      text.classList.add("is-new");
    }
    btn.addEventListener("click", function () {
      next();
      Dialog.open(modal, { trigger: btn, focus: $("#surprise-again") });
    });
    $("#surprise-again").addEventListener("click", next);
  }

  /* ---------- hidden messages ---------- */
  function initSecrets() {
    var spots = $$("[data-secret]");
    var messages = get("hiddenMessages", []);
    if (settings.showHiddenMessages === false || !messages.length) { spots.forEach(function (s) { s.hidden = true; }); return; }
    var total = Math.min(spots.length, messages.length);
    spots.slice(total).forEach(function (s) { s.hidden = true; });
    var assigned = new Map();
    spots.slice(0, total).forEach(function (spot) {
      spot.addEventListener("click", function () {
        if (!assigned.has(spot)) {
          var idx = assigned.size === total - 1 ? messages.length - 1 : Math.min(assigned.size, messages.length - 2);
          assigned.set(spot, Math.max(0, idx));
          spot.classList.add("is-found");
          spot.setAttribute("aria-label", "A hidden surprise you’ve already found");
        }
        var found = assigned.size;
        Banner.show(found === total ? "All " + total + " secrets found" : "Secret " + found + " of " + total, messages[assigned.get(spot)]);
      });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    fillText();
    initOpening();
    initNavigation();
    initStatement();
    initNotes();
    initLetters();
    initReasons();
    initWishes();
    initFinale();
    initSurprise();
    initSecrets();
    M.reveal();
    // Reveal the line drawing in the hero with the rest of the content.
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
