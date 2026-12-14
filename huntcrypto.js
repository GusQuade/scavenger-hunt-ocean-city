/* huntcrypto.js
   Shared by the game (index.html) and the clue builder (tool.html).

   Each stop's "reward" (the Google Maps link, the next clue, the hint) is
   encrypted with the answer to the current clue. The public repo therefore
   never contains the next location or the next clue in readable form.
   Uses the browser's built-in Web Crypto (PBKDF2 + AES-GCM). No libraries. */

const HuntCrypto = (() => {
  const ITERATIONS = 120000;
  /* Must match the names in mascots.js. */
  const MASCOTS = [
    "cup", "matcha", "taro", "strawberry", "milktea", "fruit",
    "donut", "cupcake", "icecream", "cookie", "macaron",
    "latte", "espresso", "iced", "croissant", "bean", "crab"
  ];
  const webcrypto = globalThis.crypto || require("node:crypto").webcrypto;
  const subtle = webcrypto.subtle;
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  /* "Café Latte!" -> "cafelatte". Case, accents, spaces and punctuation
     are ignored so players are not punished for typing style. */
  function normalize(text) {
    return String(text)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}\p{M}]/gu, "");
  }

  function toB64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }

  function fromB64(str) {
    const s = atob(str);
    const bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return bytes;
  }

  async function deriveKey(answer, salt) {
    const base = await subtle.importKey(
      "raw", enc.encode(normalize(answer)), "PBKDF2", false, ["deriveKey"]
    );
    return subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encrypt(answer, obj) {
    const salt = webcrypto.getRandomValues(new Uint8Array(16));
    const iv = webcrypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(answer, salt);
    const ct = new Uint8Array(
      await subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(obj)))
    );
    const out = new Uint8Array(28 + ct.length);
    out.set(salt, 0);
    out.set(iv, 16);
    out.set(ct, 28);
    return toB64(out);
  }

  /* Returns the decrypted object, or null if the answer is wrong. */
  async function decrypt(answer, blob) {
    try {
      const raw = fromB64(blob);
      const key = await deriveKey(answer, raw.slice(0, 16));
      const pt = await subtle.decrypt({ name: "AES-GCM", iv: raw.slice(16, 28) }, key, raw.slice(28));
      return JSON.parse(dec.decode(pt));
    } catch (e) {
      return null;
    }
  }

  /* A stop can accept several spellings; each has its own blob. */
  async function tryDecrypt(blobs, answer) {
    if (!normalize(answer)) return null;
    for (const blob of blobs) {
      const result = await decrypt(answer, blob);
      if (result) return result;
    }
    return null;
  }

  function clueOf(stop) {
    return {
      clue: stop.clue,
      hint: stop.hint || "",
      mascot: MASCOTS.includes(stop.mascot) ? stop.mascot : "" // empty: the site's default mascot
    };
  }

  /* Turns the readable source (see tool.html) into the encrypted clues.js data. */
  async function buildHunt(src) {
    if (!src || !Array.isArray(src.stops) || src.stops.length === 0) {
      throw new Error('Add at least one entry to "stops".');
    }
    if (!src.finish || !src.finish.title || !src.finish.text) {
      throw new Error('"finish" needs a "title" and "text".');
    }

    src.stops.forEach((s, i) => {
      const n = "Stop " + (i + 1);
      if (!s.clue) throw new Error(n + ' is missing "clue".');
      const answers = s.answers || (s.answer ? [s.answer] : []);
      if (!answers.length || answers.some(a => !normalize(a))) {
        throw new Error(n + ' needs at least one non-empty answer in "answers".');
      }
      if (!/^https:\/\//.test(s.mapsUrl || "")) {
        throw new Error(n + ' needs a "mapsUrl" starting with https://');
      }
      if (s.mascot && !MASCOTS.includes(s.mascot)) {
        throw new Error(n + ': mascot must be one of ' + MASCOTS.join(", ") + ".");
      }
    });

    const stops = [];
    for (let i = 0; i < src.stops.length; i++) {
      const s = src.stops[i];
      const next = src.stops[i + 1];
      const payload = {
        mapsUrl: s.mapsUrl,
        next: next ? clueOf(next) : null,
        finish: next ? null : { title: src.finish.title, text: src.finish.text }
      };
      const answers = s.answers || [s.answer];
      const blobs = [];
      for (const a of answers) blobs.push(await encrypt(a, payload));
      stops.push(blobs);
    }

    return { first: clueOf(src.stops[0]), stops };
  }

  return { normalize, encrypt, decrypt, tryDecrypt, buildHunt, MASCOTS };
})();

if (typeof module !== "undefined") module.exports = HuntCrypto;
