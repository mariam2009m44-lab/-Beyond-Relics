/* Beyond Relics — scroll-linked evidence trail for NASA Data Lab.
   Enhances the existing archive cards; source records and their order stay untouched. */
(function () {
  "use strict";
  var track = document.getElementById("evidence-track");
  if (!track) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var frame = 0;
  var active = null;
  var observer = null;

  function cards() {
    return Array.prototype.slice.call(track.querySelectorAll(".evidence-event"));
  }
  function refresh() {
    var items = cards();
    track.classList.toggle("br-evidence-motion-ready", items.length > 0);
    if (observer) {
      observer.disconnect();
      items.forEach(function (item) { observer.observe(item); });
    }
    schedule();
  }
  function update() {
    frame = 0;
    var items = cards();
    if (!items.length) return;
    var rect = track.getBoundingClientRect();
    var viewportCenter = window.innerHeight * 0.5;
    var best = null;
    var distance = Infinity;
    var progress = Math.max(0, Math.min(1,
      (viewportCenter - rect.top) / Math.max(1, rect.height)
    ));
    track.style.setProperty("--br-evidence-progress", progress.toFixed(4));
    items.forEach(function (item) {
      var box = item.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= window.innerHeight) return;
      var nextDistance = Math.abs((box.top + box.bottom) * 0.5 - viewportCenter);
      if (nextDistance < distance) {
        distance = nextDistance;
        best = item;
      }
    });
    if (best !== active) {
      if (active) {
        active.classList.remove("is-evidence-active");
        active.removeAttribute("aria-current");
      }
      active = best;
      if (active) {
        active.classList.add("is-evidence-active");
        active.setAttribute("aria-current", "step");
      }
    }
  }
  function schedule() {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  }

  var motionAllowed = !reduce || !reduce.matches;
  if (motionAllowed && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add("is-evidence-seen");
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -5% 0px" });
  }

  // Keep the current-step state accurate for assistive technology even when
  // decorative motion is disabled. CSS suppresses the animated progress line.
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("orientationchange", schedule, { passive: true });
  if ("MutationObserver" in window) {
    new MutationObserver(refresh).observe(track, { childList: true });
  }
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(track);
  refresh();
})();