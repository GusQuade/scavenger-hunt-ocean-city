/* mascots.js — the little characters shown on each clue card.
   Shared by the game (index.html) and the clue builder (tool.html).
   Each mascot is plain HTML shapes styled in style.css, plus the same face.
   To add one: add an entry here, its styles in style.css, and its name to
   MASCOTS in huntcrypto.js. */

(function () {
  "use strict";

  function many(tag, n) {
    var s = "";
    for (var i = 0; i < n; i++) s += "<" + tag + "></" + tag + ">";
    return s;
  }

  var CUP = '<div class="straw"></div><div class="cup-lid"></div><div class="cup-body"></div>';
  var PEARLS = '<div class="pearls">' + many("span", 3) + '</div>';
  var STEAM = '<div class="steam">' + many("span", 3) + '</div>';

  /* name -> [extra classes, shapes]. Order here is the order in the builder's gallery. */
  var LIST = {
    /* boba */
    cup:        ["mascot--cup", CUP + PEARLS],
    matcha:     ["mascot--cup", CUP + PEARLS],
    taro:       ["mascot--cup", CUP + PEARLS],
    strawberry: ["mascot--cup", CUP + PEARLS],
    milktea:    ["mascot--cup", CUP + PEARLS],
    fruit:      ["", '<div class="leaf"></div><div class="fruit-body"></div>'],
    /* treats */
    donut:      ["", '<div class="dough"></div><div class="icing"></div><div class="hole"></div>' +
                     '<div class="sprinkles">' + many("i", 7) + '</div>'],
    cupcake:    ["", '<div class="wrapper"></div><div class="frost f1"></div><div class="frost f2"></div>' +
                     '<div class="frost f3"></div><div class="cherry"></div>'],
    icecream:   ["", '<div class="cone"></div><div class="drips">' + many("span", 3) + '</div><div class="scoop"></div>'],
    cookie:     ["", '<div class="cookie-body"></div><div class="chips">' + many("i", 6) + '</div><div class="bite"></div>'],
    macaron:    ["", '<div class="shell bottom"></div><div class="filling"></div><div class="shell top"></div>'],
    /* coffee */
    latte:      ["", STEAM + '<div class="handle"></div><div class="mug"></div><div class="coffee"><span>&#9829;</span></div>'],
    espresso:   ["", STEAM + '<div class="saucer"></div><div class="handle"></div><div class="cup"></div><div class="crema"></div>'],
    iced:       ["mascot--cup", CUP + '<div class="ice">' + many("span", 2) + '</div>'],
    croissant:  ["", '<div class="seg s1"></div><div class="seg s5"></div><div class="seg s2"></div>' +
                     '<div class="seg s4"></div><div class="seg s3"></div>'],
    bean:       ["", '<div class="bean-body"></div><div class="groove"></div>'],
    /* bonus */
    crab:       ["", '<div class="legs left">' + many("i", 3) + '</div><div class="legs right">' + many("i", 3) + '</div>' +
                     '<div class="arm left"></div><div class="arm right"></div>' +
                     '<div class="claw left"></div><div class="claw right"></div><div class="crab-body"></div>']
  };

  var FACE =
    '<div class="face">' +
      '<div class="eyes"><div class="eye"></div><div class="eye"></div></div>' +
      '<div class="blushes"><div class="blush"></div><div class="blush"></div></div>' +
      '<div class="mouth"></div>' +
    '</div>';

  /* Returns the mascot's markup. Unknown names fall back to `fallback`, then "cup". */
  function html(kind, fallback) {
    var k = LIST[kind] ? kind : (LIST[fallback] ? fallback : "cup");
    var cls = ("mascot " + LIST[k][0] + " mascot--" + k).replace(/\s+/g, " ");
    return '<div class="' + cls + '">' + LIST[k][1] + FACE + '</div>';
  }

  window.Mascots = { kinds: Object.keys(LIST), html: html };
})();
