/* ===================== 3. SECURITY =====================
   - cleanText(): sanitise EVERY input (strip < >, control and text-direction
     characters, collapse spaces, limit length).
   - esc(): escape EVERY output placed into HTML.
   - sha256Hex(): pure-JavaScript SHA-256 (works offline and on file://).
   - Parent PIN = SHA-256(salt + ':' + pin) with a random 16-byte salt. */

const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F‪-‮⁦-⁩﻿]/g;
const CONTROL_CHARS_KEEP_NL = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F‪-‮⁦-⁩﻿]/g;

function cleanText(value, max, multiline) {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  let s = String(value).replace(/[<>]/g, '');
  if (multiline) {
    s = s.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS_KEEP_NL, '');
    s = s.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  } else {
    s = s.replace(CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim();
  }
  const chars = Array.from(s); // counts emoji and Urdu letters correctly
  const limit = max || 200;
  return chars.length > limit ? chars.slice(0, limit).join('').trim() : s;
}
/* "one per line" textarea -> clean list, removing "1." or "-" at the start of lines */
function linesToList(text, maxItems, maxLen) {
  return cleanText(text, maxItems * (maxLen + 4), true).split('\n')
    .map(l => cleanText(l.replace(/^\s*(\d+[.)]|[-*•])\s*/, ''), maxLen))
    .filter(Boolean).slice(0, maxItems);
}
function cleanList(arr, maxItems, maxLen) {
  return Array.isArray(arr) ? arr.map(x => cleanText(x, maxLen)).filter(Boolean).slice(0, maxItems) : [];
}
function esc(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[&<>"'`]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
}
function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}
function randomHex(bytes) {
  const a = new Uint8Array(bytes);
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
  else for (let i = 0; i < bytes; i++) a[i] = Math.floor(Math.random() * 256);
  return Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
}
function uid(prefix) { return prefix + randomHex(6); }  // e.g. "c3fa9b10c2d4e" (12 hex characters)
/* Spreadsheet safety: a cell starting with = + - @ could run as a formula in Excel. */
function csvCell(value) {
  let s = String(value === null || value === undefined ? '' : value);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

/* SHA-256 (FIPS 180-4), written out so it works without crypto.subtle. */
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  const len = bytes.length;
  const total = ((len + 9 + 63) >> 6) << 6;            // message + 0x80 + 8-byte length, padded to 64
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, Math.floor(len / 0x20000000)); // high bits of (len * 8)
  view.setUint32(total - 4, (len * 8) >>> 0);
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const W = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
}
function isValidPin(pin) { return /^\d{4,6}$/.test(pin); }
function makePinRecord(pin) { const salt = randomHex(16); return { salt, hash: sha256Hex(salt + ':' + pin) }; }
function checkPin(pin) { return !!(state.pin && sha256Hex(state.pin.salt + ':' + pin) === state.pin.hash); }
