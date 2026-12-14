/* app.js — the scavenger hunt game.
   Progress is saved in the browser's localStorage, so closing the tab
   and reopening the page resumes at the same stop. */

(function () {
  "use strict";

  /* Per-site settings live in theme.js. These are used if it is missing. */
  var THEME = Object.assign({
    storageKey: "bobaQuest:progress",
    defaultMascot: "cup",
    successMsg: "Sweet! You solved it 🎉",
    finishEmojis: "🎉🧋🎉",
    particles: { shape: "pearl", colors: ["#C08552", "#B79FD1", "#F0879A", "#93AD6F"] }
  }, window.THEME || {});
  var STORAGE_KEY = THEME.storageKey;

  var card = document.getElementById("card");
  var progressEl = document.getElementById("strawProgress");
  var HUNT = window.HUNT;

  if (!HUNT || !HUNT.stops || !HUNT.stops.length) {
    card.textContent = "The clues didn't load. Check that clues.js is in the same folder as index.html.";
    return;
  }

  var TOTAL = HUNT.stops.length;

  /* state.solved[i] is the (normalized) answer the player gave at stop i.
     state.arrived is false while the player is on the "go to the next place"
     screen, and true once they confirm they've arrived. */
  var state = loadState();
  var payloads = []; // decrypted rewards, payloads[i] belongs to stop i

  /* ---------- saving & loading ---------- */

  function freshState() {
    return { solved: [], arrived: true };
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.solved)) {
        return { solved: saved.solved.map(String), arrived: saved.arrived !== false };
      }
    } catch (e) { /* storage blocked or empty: start fresh */ }
    return freshState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* private mode: the hunt still works until the tab closes */ }
  }

  /* Re-open every stop the player already solved. If anything fails to
     decrypt (clues were changed), start over rather than show a broken page. */
  async function restore() {
    payloads = [];
    var count = Math.min(state.solved.length, TOTAL);
    for (var i = 0; i < count; i++) {
      var result = await HuntCrypto.tryDecrypt(HUNT.stops[i], state.solved[i]);
      if (!result) {
        state = freshState();
        payloads = [];
        saveState();
        return;
      }
      payloads.push(result);
    }
    state.solved = state.solved.slice(0, payloads.length);
  }

  /* ---------- small DOM helpers ---------- */

  function h(tag, props) {
    var el = document.createElement(tag);
    var p = props || {};
    Object.keys(p).forEach(function (key) {
      if (key === "class") el.className = p[key];
      else if (key === "text") el.textContent = p[key];
      else if (key.indexOf("on") === 0) el.addEventListener(key.slice(2), p[key]);
      else el.setAttribute(key, p[key]);
    });
    for (var i = 2; i < arguments.length; i++) {
      if (arguments[i]) el.append(arguments[i]);
    }
    return el;
  }

  function mascot(kind, celebrate) {
    var stage = h("div", { class: "mascot-stage" });
    stage.innerHTML = Mascots.html(kind, THEME.defaultMascot); // static markup, no user content
    if (celebrate) stage.firstChild.classList.add("celebrate");
    return stage;
  }

  /* ---------- screens ---------- */

  function clueFor(stage) {
    return stage === 0 ? HUNT.first : payloads[stage - 1].next;
  }

  function renderProgress() {
    progressEl.textContent = "";
    var solvedCount = state.solved.length;
    for (var i = 0; i < TOTAL; i++) {
      var dot = h("div", { class: "pearl-dot" });
      if (i < solvedCount) dot.classList.add("done");
      else if (i === solvedCount) dot.classList.add("current");
      progressEl.append(dot);
    }
    progressEl.setAttribute("aria-label", solvedCount + " of " + TOTAL + " stops solved");
  }

  function render(celebrate) {
    var solvedCount = state.solved.length;
    renderProgress();
    card.textContent = "";
    // restart the card's pop-in animation
    card.style.animation = "none";
    void card.offsetWidth;
    card.style.animation = "";

    if (solvedCount > 0 && !state.arrived) {
      renderReveal(solvedCount - 1, celebrate);
    } else if (solvedCount >= TOTAL) {
      renderFinish();
    } else {
      renderClue(solvedCount);
    }
  }

  function renderClue(stage) {
    var clue = clueFor(stage);

    var input = h("input", {
      type: "text",
      placeholder: "type your answer",
      autocomplete: "off",
      autocapitalize: "none",
      spellcheck: "false",
      "aria-label": "Your answer"
    });
    var feedback = h("p", { class: "feedback", "aria-live": "polite" });
    var solveBtn = h("button", { class: "btn-solve", type: "button", text: "Solve it!" });

    async function submit() {
      if (!HuntCrypto.normalize(input.value)) {
        feedback.className = "feedback wrong";
        feedback.textContent = "Type an answer first.";
        return;
      }
      solveBtn.disabled = true;
      feedback.className = "feedback";
      feedback.textContent = "Checking...";
      var result = await HuntCrypto.tryDecrypt(HUNT.stops[stage], input.value);
      solveBtn.disabled = false;

      if (!result) {
        feedback.className = "feedback wrong";
        feedback.textContent = "Not quite. Try again!";
        input.classList.remove("shake");
        void input.offsetWidth;
        input.classList.add("shake");
        input.focus();
        input.select();
        return;
      }

      payloads[stage] = result;
      state.solved[stage] = HuntCrypto.normalize(input.value);
      state.arrived = false;
      saveState();
      render(true);
    }

    solveBtn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") submit();
    });

    var hintBits = [];
    if (clue.hint) {
      var hintText = h("p", { class: "hint-text", id: "hintText", hidden: "" , text: clue.hint });
      var hintBtn = h("button", {
        class: "hint-toggle",
        type: "button",
        "aria-controls": "hintText",
        "aria-expanded": "false",
        text: "Need a hint?"
      });
      hintBtn.addEventListener("click", function () {
        var show = hintText.hasAttribute("hidden");
        if (show) hintText.removeAttribute("hidden");
        else hintText.setAttribute("hidden", "");
        hintBtn.setAttribute("aria-expanded", String(show));
        hintBtn.textContent = show ? "Hide hint" : "Need a hint?";
      });
      hintBits = [hintBtn, hintText];
    }

    card.append(
      h("p", { class: "clue-label", text: "Stop " + (stage + 1) + " of " + TOTAL }),
      mascot(clue.mascot),
      h("p", { class: "clue-text", text: clue.clue }),
      hintBits[0],
      hintBits[1],
      h("div", { class: "answer-row" }, input, solveBtn),
      feedback
    );
  }

  function renderReveal(stage, celebrate) {
    var payload = payloads[stage];
    var isLast = stage === TOTAL - 1;

    var maps = h("a", {
      class: "btn-maps",
      href: payload.mapsUrl,
      target: "_blank",
      rel: "noopener",
      text: "📍 Open in Google Maps"
    });

    var arrived = h("button", {
      class: "btn-arrived",
      type: "button",
      text: isLast ? "I've arrived! Finish the hunt" : "I've arrived. Show the next clue"
    });
    arrived.addEventListener("click", function () {
      state.arrived = true;
      saveState();
      render();
    });

    card.append(
      h("p", { class: "clue-label", text: "Stop " + (stage + 1) + " of " + TOTAL }),
      mascot(clueFor(stage).mascot, celebrate),
      h("div", { class: "reveal-block" },
        h("p", { class: "success-msg", text: THEME.successMsg }),
        maps,
        arrived
      )
    );
  }

  function renderFinish() {
    var finish = payloads[TOTAL - 1].finish;
    card.append(
      h("div", { class: "complete-emojis", text: THEME.finishEmojis }),
      h("h2", { class: "complete-title", text: finish.title }),
      h("p", { class: "complete-text", text: finish.text })
    );
  }

  /* ---------- background particles & reset ---------- */

  /* Floating shapes behind the page: "pearl" (boba), "sprinkle" or "bean". */
  function spawnPearls() {
    var field = document.getElementById("pearlField");
    var shape = THEME.particles.shape;
    var colors = THEME.particles.colors;
    for (var i = 0; i < 16; i++) {
      var s = document.createElement("span");
      var size = 8 + Math.random() * 14;
      var w = size, ht = size;
      if (shape === "sprinkle") { w = 6; ht = 14 + Math.random() * 8; }
      if (shape === "bean") { ht = size * 1.35; }
      if (shape !== "pearl") {
        s.className = shape;
        s.style.setProperty("--spin", (Math.random() * 360 - 180).toFixed(0) + "deg");
        s.style.rotate = (Math.random() * 180).toFixed(0) + "deg";
      }
      s.style.left = Math.random() * 100 + "vw";
      s.style.width = w + "px";
      s.style.height = ht + "px";
      s.style.background = colors[i % colors.length];
      s.style.animationDuration = 14 + Math.random() * 12 + "s";
      s.style.animationDelay = Math.random() * -20 + "s";
      field.append(s);
    }
  }

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (confirm("Restart the whole hunt from stop 1?")) {
      state = freshState();
      payloads = [];
      saveState();
      render();
    }
  });

  spawnPearls();
  restore().then(function () { render(); });
})();
