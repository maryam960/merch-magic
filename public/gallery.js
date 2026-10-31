/* Product image gallery
 *
 * Each listing has one real photograph plus two detail crops taken from it —
 * one aimed at the print, one at the material. The crops exist only as WebP;
 * where a browser can't read WebP the <picture> fallback shows the full photo
 * instead, so nothing ever renders as a broken image.
 */
(function () {
  "use strict";

  function init() {
    var wrap = document.querySelector(".hero-img-wrap");
    var strip = document.querySelector(".hero-thumbs");
    if (!wrap || !strip) return;

    var source = wrap.querySelector("source");
    var img = wrap.querySelector("img");
    if (!img) return;

    var thumbs = Array.prototype.slice.call(strip.querySelectorAll(".hero-thumb"));
    if (thumbs.length < 2) return;

    function select(btn) {
      if (source && btn.dataset.webp) source.srcset = btn.dataset.webp;
      if (btn.dataset.png) img.src = btn.dataset.png;
      if (btn.dataset.alt) img.alt = btn.dataset.alt;
      thumbs.forEach(function (t) {
        var on = t === btn;
        t.classList.toggle("is-on", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
    }

    thumbs.forEach(function (btn, i) {
      btn.addEventListener("click", function () { select(btn); });
      btn.addEventListener("keydown", function (e) {
        var next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1;
        if (next < 0 || next >= thumbs.length) return;
        e.preventDefault();
        thumbs[next].focus();
        select(thumbs[next]);
      });
    });

    select(thumbs[0]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
