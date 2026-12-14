/* theme.js — the settings that make this hunt its own.
   app.js and tool.html read these; colors live in theme.css. */
window.THEME = {
  name: "Coffee Crawl",
  storageKey: "coffeeCrawlOceanCity:progress",  // unique per site, so hunts on the same phone don't mix
  toolKey: "coffeeCrawlOceanCity:toolSource",
  defaultMascot: "latte",                        // used when a stop doesn't name one
  successMsg: "Brew-tiful! You solved it ☕",
  finishEmojis: "🎉☕🎉",
  particles: { shape: "bean", colors: ["#6F4E37", "#A9746E", "#C9A27E", "#6BB5C2"] }
};
