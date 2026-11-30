/**
 * Gives the address lines of one address the same font size.
 *
 * Mark the block with data-sync-font-size and each line inside it with
 * "address-line fittext". fittext sizes each line on its own; this then sets
 * every line in the block to the smallest of those sizes and removes its
 * "fittext" class, so nothing resizes the lines again.
 *
 * It waits for fittext to finish (window.FITTEXT_COMPLETED). fittext fits
 * again once a late web font has loaded, and a line whose "fittext" class is
 * already gone keeps the size it was given in the fallback face.
 */
(function () {
  // The sync has always run 500ms after load. That stays the earliest it runs.
  var MIN_DELAY_MS = 500;
  // If FITTEXT_COMPLETED never comes (fittext.js missing or broken), sync this
  // long after load anyway. mave-api's renderer stops waiting for the flag
  // after 5s.
  var MAX_WAIT_MS = 5000;
  var POLL_MS = 50;

  function syncAddressFonts() {
    document.querySelectorAll("[data-sync-font-size]").forEach(function (block) {
      var lines = block.querySelectorAll(".address-line");
      if (lines.length === 0) return;

      var smallest = Infinity;
      lines.forEach(function (line) {
        var size = parseFloat(window.getComputedStyle(line).fontSize);
        if (size < smallest) smallest = size;
      });

      lines.forEach(function (line) {
        line.style.fontSize = smallest + "px";
        line.classList.remove("fittext");
      });
    });
  }

  window.addEventListener("load", function () {
    var waited = MIN_DELAY_MS;
    function syncOnceFitted() {
      if (window.FITTEXT_COMPLETED === true || waited >= MAX_WAIT_MS) {
        syncAddressFonts();
        return;
      }
      waited += POLL_MS;
      setTimeout(syncOnceFitted, POLL_MS);
    }
    setTimeout(syncOnceFitted, MIN_DELAY_MS);
  });
})();
