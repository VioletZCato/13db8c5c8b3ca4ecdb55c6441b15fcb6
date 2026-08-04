/* Gesserit.org — light progressive enhancement.
   Everything here is optional: with JS off the page renders fully and reads
   identically, only without the entrance reveals and the progress rule. */

(function () {
  "use strict";

  var reduce = window.matchMedia &&
               window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* The `js` class is set by the inline snippet in <head> — it has to land
     before first paint, which a deferred external file cannot guarantee. */

  document.addEventListener("DOMContentLoaded", function () {

    /* ------------------------------------------------------------------
       1. Entrance reveals
       ------------------------------------------------------------------ */
    if (!reduce && "IntersectionObserver" in window) {
      var targets = document.querySelectorAll(
        ".leaf-body > p, .leaf-body > .divider, .leaf-body > .doc-head," +
        ".leaf-notes li, .folio, .colophon"
      );

      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });

      Array.prototype.forEach.call(targets, function (el, i) {
        el.classList.add("reveal");
        /* a short stagger, capped so nothing ever waits long */
        el.style.transitionDelay = Math.min(i, 4) * 45 + "ms";
        io.observe(el);
      });

      /* Anything already on screen at load reveals immediately rather than
         waiting for a scroll. */
      requestAnimationFrame(function () {
        Array.prototype.forEach.call(targets, function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight) {
            el.classList.add("is-in");
            io.unobserve(el);
          }
        });
      });
    }

    /* ------------------------------------------------------------------
       2. Reading-progress rule
       ------------------------------------------------------------------ */
    var bar = document.querySelector(".progress-bar");
    if (bar) {
      var ticking = false;

      var update = function () {
        var scrollable = document.documentElement.scrollHeight - window.innerHeight;
        var pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
        ticking = false;
      };

      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      update();
    }

    /* ------------------------------------------------------------------
       3. Footnote jumps — make the note/reference land in view and take
          focus, so keyboard and screen-reader users follow the same path.
       ------------------------------------------------------------------ */
    document.addEventListener("click", function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;

      var id = link.getAttribute("href").slice(1);
      if (!id) return;

      var dest = document.getElementById(id);
      if (!dest) return;

      if (!dest.hasAttribute("tabindex")) dest.setAttribute("tabindex", "-1");
      /* let the default hash change drive the scroll, then focus without
         re-scrolling */
      window.setTimeout(function () {
        dest.focus({ preventScroll: true });
      }, 0);
    });

  });
})();
