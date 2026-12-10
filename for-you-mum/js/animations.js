/* =============================================================================
   FOR YOU, MUM. — motion helpers
   Small, purposeful motion only:
   • reveal()     fades content in as it scrolls into view
   • statement()  lights a sentence word by word as she scrolls
   • swipe()      horizontal swipe gesture (reason cards)
   • dragDown()   pull-down-to-dismiss gesture (iOS-style sheets)
   Exposed as window.Motion. Everything respects prefers-reduced-motion.
   ========================================================================== */
(function () {
  "use strict";

  var rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reduced() { return rmQuery.matches; }

  /* ---------- reveal on scroll ---------- */
  function reveal(root) {
    var els = (root || document).querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window) || reduced()) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- statement: words light up with scroll ---------- */
  function statement(section, textEl, sentence) {
    var words = String(sentence || "").split(/\s+/).filter(Boolean);
    textEl.textContent = "";
    var spans = words.map(function (w, i) {
      var s = document.createElement("span");
      s.className = i === words.length - 1 ? "w gold-text" : "w";
      s.textContent = w;
      textEl.appendChild(s);
      if (i < words.length - 1) textEl.appendChild(document.createTextNode(" "));
      return s;
    });
    // Screen readers get the sentence once, as plain text.
    textEl.setAttribute("aria-hidden", "true");
    var sr = document.createElement("p");
    sr.className = "visually-hidden";
    sr.textContent = sentence;
    textEl.parentNode.insertBefore(sr, textEl);

    if (reduced()) { spans.forEach(function (s) { s.classList.add("is-lit"); }); return; }

    var ticking = false, lastLit = -1;
    function update() {
      ticking = false;
      var r = section.getBoundingClientRect();
      var vh = window.innerHeight;
      var total = r.height - vh;
      // 0 when the section reaches the top, 1 when its sticky part is about to leave
      var p = total > 0 ? (-r.top + vh * 0.15) / total : 1;
      p = Math.max(0, Math.min(1, p));
      var lit = Math.round(p * spans.length * 1.1);
      if (lit === lastLit) return;
      lastLit = lit;
      spans.forEach(function (s, i) { s.classList.toggle("is-lit", i < lit); });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- horizontal swipe ---------- */
  function swipe(el, opts) {
    var startX = 0, startY = 0, dx = 0, active = false, decided = false, horizontal = false, id = null;
    var target = null;
    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      target = opts.getTarget();
      if (!target || e.target.closest("button")) return;
      active = true; decided = false; horizontal = false; dx = 0; id = e.pointerId;
      startX = e.clientX; startY = e.clientY;
    });
    el.addEventListener("pointermove", function (e) {
      if (!active || e.pointerId !== id) return;
      var mx = e.clientX - startX, my = e.clientY - startY;
      if (!decided && (Math.abs(mx) > 8 || Math.abs(my) > 8)) {
        decided = true;
        horizontal = Math.abs(mx) > Math.abs(my);
        if (!horizontal) { active = false; return; }
        try { el.setPointerCapture(id); } catch (err) { /* ignore */ }
        target.classList.add("is-dragging");
      }
      if (!horizontal) return;
      dx = mx;
      target.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 22) + "deg)";
    });
    function end() {
      if (!active) return;
      active = false;
      if (!horizontal || !target) return;
      target.classList.remove("is-dragging");
      if (Math.abs(dx) > Math.min(110, el.offsetWidth * 0.28)) {
        opts.onSwipe(dx < 0 ? -1 : 1);
      } else {
        target.style.transform = "";
      }
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  /* ---------- pull down to dismiss ---------- */
  function dragDown(handle, panel, onDismiss) {
    var startY = 0, dy = 0, active = false;
    handle.addEventListener("pointerdown", function (e) {
      active = true; dy = 0; startY = e.clientY;
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      panel.classList.add("is-dragging");
    });
    handle.addEventListener("pointermove", function (e) {
      if (!active) return;
      dy = Math.max(0, e.clientY - startY);
      panel.style.setProperty("--drag", dy + "px");
    });
    function end() {
      if (!active) return;
      active = false;
      panel.classList.remove("is-dragging");
      panel.style.removeProperty("--drag");
      if (dy > 110) onDismiss();
    }
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  window.Motion = { reduced: reduced, reveal: reveal, statement: statement, swipe: swipe, dragDown: dragDown };
})();
