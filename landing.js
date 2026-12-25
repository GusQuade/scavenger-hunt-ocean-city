/* landing.js: opens the present on index.html and shows the letter. */
(function () {
  "use strict";
  var THEME = window.THEME || {};
  var gift = document.getElementById("gift");
  var tap = document.getElementById("tap");
  var letter = document.getElementById("letter");
  var start = document.getElementById("start");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("mascot").innerHTML = Mascots.html(THEME.defaultMascot, "cup");

  /* snow */
  var snow = document.getElementById("snow");
  for (var i = 0; i < 34; i++) {
    var f = document.createElement("i");
    var size = 3 + Math.random() * 6;
    f.style.cssText = "left:" + Math.random() * 100 + "%;width:" + size + "px;height:" + size +
      "px;opacity:" + (0.45 + Math.random() * 0.5) + ";--drift:" + (Math.random() * 80 - 40) +
      "px;animation-duration:" + (8 + Math.random() * 10) + "s;animation-delay:-" + Math.random() * 18 + "s";
    snow.append(f);
  }

  function confetti() {
    var colors = (THEME.particles && THEME.particles.colors) || ["#fff"];
    for (var i = 0; i < 26; i++) {
      var p = document.createElement("span");
      p.className = "pop";
      p.style.cssText = "width:8px;height:" + (12 + Math.random() * 10) + "px;background:" +
        (i % 4 ? colors[i % colors.length] : "#fff") +
        ";--px:" + (Math.random() * 320 - 160) + "px;--py:" + (-60 - Math.random() * 260) +
        "px;--pr:" + (Math.random() * 720 - 360) + "deg";
      gift.append(p);
    }
    setTimeout(function () {
      gift.querySelectorAll(".pop").forEach(function (p) { p.remove(); });
    }, 1500);
  }

  function showLetter() {
    letter.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }

  function open() {
    if (gift.classList.contains("open")) { showLetter(); return; }
    gift.classList.add("open");
    gift.setAttribute("aria-label", "Read your letter");
    letter.hidden = false;
    tap.innerHTML = '<a href="#letter">Read your letter</a>';
    if (!calm) confetti();
    setTimeout(showLetter, calm ? 0 : 1900);
  }
  gift.addEventListener("click", open);

  /* Already partway through the hunt? Skip the wrapping and offer to resume. */
  try {
    var saved = JSON.parse(localStorage.getItem(THEME.storageKey));
    if (saved && saved.solved && saved.solved.length) {
      gift.classList.add("open");
      letter.hidden = false;
      start.textContent = "Pick up where you left off";
      tap.innerHTML = '<a href="hunt.html">Pick up where you left off</a>';
    }
  } catch (e) { /* storage blocked: show the wrapped present */ }
})();
