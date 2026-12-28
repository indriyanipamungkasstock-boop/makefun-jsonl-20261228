# First to pass: JSONL object filter in Node 22

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/indriyanipamungkasstock-boop/makefun-jsonl-20261228/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/indriyanipamungkasstock-boop/makefun-jsonl-20261228/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Entry for the [make.fun bounty "First to pass: JSONL object filter in Node 22"](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7).

## What it does

`main.ts` (plain JavaScript, run by Node 22 as `node /bot/main.ts`) filters a
JSON Lines file, keeping only the lines that are JSON objects — byte for byte,
in order — and dropping everything else.

- A line ends at LF and nowhere else: a CR is a byte of its line, a last line
  with no trailing LF is still a line, and a file ending in LF has no line
  after it.
- A line passes when the whole of it parses per RFC 8259 as a single JSON
  value whose top level is an object (`{}`, duplicate keys, `__proto__`,
  lone surrogate halves like `\ud800` all pass; arrays, strings, numbers,
  `true`/`false`/`null`, malformed JSON and blank lines are dropped).
- Passing lines are written with their original bytes unchanged, each
  followed by one LF. The output file is always written, even when no line
  passes — including an empty input file.

## How it works

The program reads the input file as bytes, splits it at LF, and for each line
first checks whether its first non-whitespace byte is `{` (anything else
cannot be an object, so the parse is skipped). Otherwise it hands the line's
text to `JSON.parse`, which implements the RFC 8259 grammar, and keeps the
line when the result is an object that is neither `null` nor an array. It
never uses `readline` (which drops CRs) and never reformats a kept line.

## Run it

```sh
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```

Without those variables it reads `/input/<id>.in` and writes
`/output/<id>.out`, as the grader does. Standard library only, no network.

## Local test

All 4 public examples pass byte-for-byte against the kit's reference outputs
(`ex1-brief`, `ex2-brief`, `ex3-corners`, `p1-practice`), plus hand-built
edge cases: an empty input file (writes an empty output file, exit 0),
objects nested 1,000 levels deep, and a synthetic 20,000,000-byte file
(100,000 lines) in ~0.7 s — well inside the 10 s cap for the largest hidden
tests.

## License

MIT — see [LICENSE](LICENSE).
