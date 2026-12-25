# Coffee Crawl

A cozy coffee-crawl scavenger hunt through Ocean City, MD for Carrianne & Kevin. Built from the Boba Quest hunt. Solve a clue, tap to open Google Maps, arrive, get the next clue.
Progress is saved in the browser, so closing the page and reopening it picks up where you left off.

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Files (all in the repo root)

| File | What it does |
| --- | --- |
| `index.html` | The Christmas landing page (no spoilers) |
| `landing.css`, `landing.js` | Landing page look, and the present that opens |
| `hunt.html` | The scavenger hunt itself |
| `theme.css` | This site's colors |
| `theme.js` | This site's name, default mascot, messages and background shapes |
| `style.css` | Shared look and feel, mascot shapes |
| `mascots.js` | The mascot characters |
| `app.js` | Game logic and progress saving |
| `huntcrypto.js` | Encrypts and decrypts clues |
| `clues.js` | The encrypted clues (generated, safe to be public) |
| `tool.html` | Clue builder: turns your plain-text clues into `clues.js` |

## Put it online with GitHub Pages

1. Create a new **public** repository on GitHub.
2. Upload every file here to the root of the repo (no folders).
3. Go to **Settings, then Pages**. Under "Build and deployment", choose **Deploy from a branch**, pick `main` and `/ (root)`, then Save.
4. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

## Add your real clues

1. Open `tool.html` (double-click it, or visit `/tool.html` on your live site).
2. Replace the example JSON with your clues, answers and Google Maps links.
3. Press **Build clues.js**, then **Copy** or **Download**.
4. Replace the contents of `clues.js` in the repo with the result and commit.
5. Pages republishes in a minute or two.

Keep your plain-text version private and never upload it to the repo. The builder remembers it in
your own browser, so you can come back and edit it later.

### How each stop is written

```json
{
  "clue": "Text shown to the player",
  "hint": "Optional nudge (or empty)",
  "answers": ["accepted answer", "another spelling"],
  "mapsUrl": "https://maps.app.goo.gl/...",
  "mascot": "cup"
}
```

- `mapsUrl` is revealed when this clue is solved, and points to the **next** place. On the last stop it is the final destination.
- In the Google Maps app use **Share, Copy link**. On a phone with Maps installed, the link opens in the app.
- Mascots: `cup`, `matcha`, `taro`, `strawberry`, `milktea`, `fruit`, `donut`, `cupcake`, `icecream`, `cookie`, `macaron`,
  `latte`, `espresso`, `iced`, `croissant`, `bean`, `crab`. The clue builder shows a picture of each one.
  Leave `mascot` out to use the site's default.
- Answers ignore capitals, spaces, accents and punctuation, so `Bubble Tea` matches `bubbletea`.

## Why the clues are encrypted

A public repo means anyone can read every file. So each stop's reward (the Maps link, the next clue and
its hint) is locked with the answer to the current clue. The only clue readable in the source is the first
one. The locks use the browser's built-in Web Crypto (PBKDF2 and AES-GCM).

This keeps casual snooping out, but someone determined could still guess short, common answers offline.
Specific answers (a place name, an inside joke) are much stronger than one common word.

## Progress and resetting

Progress lives in the browser's `localStorage` on that device. It survives closing the tab and restarting
the phone, but not clearing site data, switching browsers, or private/incognito tabs.
Each site uses its own storage key (set in `theme.js`), so hunts hosted under the same GitHub account don't mix.
The small "restart the hunt" link at the bottom clears it (it asks first).
