// Last-Line Deduper: for every distinct line of the input, keep exactly one
// copy — the one at the line's LAST occurrence — and write the kept lines in
// the order of those last places, each ended by one LF.
// Run as: node main.ts   (reads /input/<id>.in, writes /output/<id>.out)
//
// Pass 2: decode the input once, walk it backwards with a C-level lastIndexOf,
// hash each line string once (Set.add with a size test), and emit a single
// output write of the kept lines back-to-front. Lines are compared as decoded
// strings, which for valid UTF-8 is exactly byte equality (U+2028 etc. are
// ordinary characters: only LF ends a line).

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const LF = '\n';
const LF_CODE = 0x0a;

/** Keep the last occurrence of every distinct line, in order of last place. */
function dedupeLast(buf: Buffer): Buffer {
  const n = buf.length;
  if (n === 0) return Buffer.alloc(0);

  // Decode once. Every line cut happens at a LF byte, which never appears
  // inside a UTF-8 sequence, so char indices slice cleanly at line boundaries.
  const text = buf.toString('utf8');
  const len = text.length;

  const seen = new Set<string>();
  const kept: string[] = []; // kept lines, found in decreasing order of last place

  // `end` is the exclusive end of the current line's content. The file ends
  // with one LF, so the first line's content ends before that final LF.
  let end = text.charCodeAt(len - 1) === LF_CODE ? len - 1 : len;
  for (;;) {
    const sep = text.lastIndexOf(LF, end - 1);
    const start = sep + 1; // 0 for the first line of the file (sep === -1)
    const line = text.slice(start, end);
    const before = seen.size;
    seen.add(line);
    if (before !== seen.size) kept.push(line); // first time seen walking backwards == last occurrence
    if (sep < 0) break;
    end = sep; // content ends where the separator LF stands
  }

  let total = 0;
  for (let k = 0; k < kept.length; k++) total += Buffer.byteLength(kept[k]) + 1;
  const out = Buffer.allocUnsafeSlow(total);
  let o = 0;
  // `kept` was filled walking backwards; write back-to-front for increasing order of last place.
  for (let k = kept.length - 1; k >= 0; k--) {
    o += out.write(kept[k], o, 'utf8');
    out[o++] = LF_CODE;
  }
  return out;
}

const files = readdirSync(INPUT_DIR);
for (const name of files) {
  const buf = readFileSync(`${INPUT_DIR}/${name}`);
  const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
  writeFileSync(`${OUTPUT_DIR}/${outName}`, dedupeLast(buf));
}
