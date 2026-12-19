/* G.P Pty Ltd — shared UI behaviour: progress, reveal fallback, counters, menu. */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* scroll progress + header state */
  var progress = doc.querySelector(".progress");
  var header = doc.querySelector(".site-header");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progress) progress.style.setProperty("--p", p.toFixed(4));
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* scroll reveal: native view timeline when supported, IO fallback otherwise */
  var reveals = [].slice.call(doc.querySelectorAll(".reveal"));
  if (reveals.length && !reduce) {
    var native = window.CSS && CSS.supports && CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
    if (!native && "IntersectionObserver" in window) {
      root.classList.add("io-reveal");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* counters */
  var counters = [].slice.call(doc.querySelectorAll("[data-count]"));
  function setFinal(el) {
    el.textContent = Number(el.getAttribute("data-count")).toLocaleString("en-US");
  }
  if (counters.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      counters.forEach(setFinal);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          cio.unobserve(el);
          var target = Number(el.getAttribute("data-count"));
          var start = performance.now();
          var dur = 1100;
          function tick(now) {
            var t = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.round(target * eased).toLocaleString("en-US");
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* mobile menu: close after choosing a link */
  var menu = doc.getElementById("site-menu");
  if (menu && menu.hidePopover) {
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) { try { menu.hidePopover(); } catch (err) {} }
    });
  }
})();