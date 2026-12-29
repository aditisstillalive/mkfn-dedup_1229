// Last-Line Deduper (optimized): keep the last occurrence of every distinct
// line, in order of last place. Runs on raw Buffer bytes: one forward pass to
// find line starts, then a backward walk with an open-addressing hash table
// (Int32Array). Each line's bytes are hashed (packed value for short lines,
// FNV-1a otherwise, then a 32-bit mix so keys spread across the table); only
// on a key collision are the bytes compared. Kept lines are copied into one
// output Buffer with a single writeFileSync.
// Run as: node main.ts   (reads /input/<id>.in, writes /output/<id>.out)

const fs = require('fs');

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const LF = 0x0a; // '\n'

// 32-bit spread: golden-ratio multiply scatters clustered keys (short-line
// packed values bunch in low bits, which would otherwise degenerate linear
// probing into long chains).
function spread32(k) {
  return (k * 0x9e3779b1) | 0;
}

function dedupeLast(buf) {
  const n = buf.length;
  if (n === 0) return Buffer.alloc(0);

  // ---- forward pass: collect line start positions ----
  const starts = [];
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (buf[i] === LF) { starts.push(start); start = i + 1; }
  }
  const lineCount = starts.length; // file ends with one LF, so one start per line
  const nMinus1 = n - 1;

  // ---- open-addressing hash table, load factor <= 0.5 ----
  let capacity = 1;
  while (capacity < 2 * lineCount) capacity <<= 1;
  const mask = capacity - 1;
  const HT_KEY = new Int32Array(capacity);   // mixed hash key of the line stored here
  const HT_VAL = new Int32Array(capacity);   // line index + 1; 0 == empty slot

  // ---- backward walk: first time seen walking backward == last occurrence ----
  const keptStart = [];
  const keptEnd = [];
  for (let i = lineCount - 1; i >= 0; i--) {
    const s = starts[i];
    const e = (i + 1 < lineCount) ? starts[i + 1] - 1 : nMinus1;
    const len = e - s;

    // hash the line bytes, then spread so keys scatter across the table
    let key;
    if (len <= 4) {
      let p = 0;
      for (let j = s; j < e; j++) p = (p << 8) | buf[j];
      key = p;
    } else {
      let h = 0x811c9dc5, j = s;
      for (; j + 4 <= e; j += 4) h = (Math.imul(h ^ buf.readUInt32BE(j), 0x01000193) | 0);
      for (; j < e; j++) h = (Math.imul(h, 0x01000193) ^ buf[j]) | 0;
      key = h;
    }
    key = spread32(key);

    // open addressing: probe / insert; byte-compare only on key collision
    let pos = key & mask;
    let isDup = false;
    for (;;) {
      const val = HT_VAL[pos];
      if (val === 0) { // empty slot -> this is a new (last) occurrence
        HT_KEY[pos] = key;
        HT_VAL[pos] = i + 1;
        break;
      }
      if (HT_KEY[pos] === key) {
        const prev = val - 1;
        const ps = starts[prev];
        const pe = (prev + 1 < lineCount) ? starts[prev + 1] - 1 : nMinus1;
        if (pe - ps === len) {
          let equal = true;
          for (let j = 0; j < len; j++) {
            if (buf[ps + j] !== buf[s + j]) { equal = false; break; }
          }
          if (equal) { isDup = true; break; }
        }
      }
      pos = (pos + 1) & mask;
    }
    if (!isDup) {
      keptStart.push(s);
      keptEnd.push(e);
    }
  }

  // ---- write kept lines forward (reverse of the backward collection order) ----
  const kcount = keptStart.length;
  let total = 0;
  for (let k = kcount - 1; k >= 0; k--) total += (keptEnd[k] - keptStart[k]) + 1;
  const out = Buffer.allocUnsafeSlow(total);
  let o = 0;
  for (let k = kcount - 1; k >= 0; k--) {
    o += buf.copy(out, o, keptStart[k], keptEnd[k]);
    out[o++] = LF;
  }
  return out;
}

const files = fs.readdirSync(INPUT_DIR);
for (const name of files) {
  const buf = fs.readFileSync(INPUT_DIR + '/' + name);
  const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
  fs.writeFileSync(OUTPUT_DIR + '/' + outName, dedupeLast(buf));
}
