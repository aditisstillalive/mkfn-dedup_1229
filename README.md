# mkfn-dedup_1229

[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/aditisstillalive/mkfn-dedup_1229/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/aditisstillalive/mkfn-dedup_1229/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Last-Line Deduper: fastest Node 22 dedup. Entry for the make.fun bounty
u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.

For every distinct line of a text file, keep exactly one copy — the one at
the line's LAST occurrence — and write the kept lines in the order of those
last places, each ended by one LF. Bytes are compared exactly (no trimming,
no case-folding, no Unicode normalization; U+2028/U+2029/U+0085 and the like
are ordinary characters — only LF ends a line).

## Run it

```sh
# place one <id>.in file in /input, then:
node main.ts
# writes the answer to /output/<id>.out
```

`main.ts` reads the only file in `/input` and writes one file to `/output`,
using Node.js built-ins only (`node:fs`), with no child processes. The run is
deterministic: two runs write identical bytes.
