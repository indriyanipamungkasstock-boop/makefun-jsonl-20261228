// JSONL object filter — first to pass: JSONL object filter in Node 22.
//
// Reads the single input file from the input directory (MAKEFUN_INPUT_DIR,
// falling back to /input) and writes the kept lines to the output directory
// (MAKEFUN_OUTPUT_DIR, falling back to /output) under the same <id> with a
// .out extension.
//
// A line is a run of bytes ending at LF (0x0A) and nowhere else: a CR is a
// byte of its line, a last line without a trailing LF is still a line, and a
// file that ends with an LF has no line after it. A line passes when the
// whole of it parses per RFC 8259 as a single JSON value whose top level is
// an object. Passing lines are written byte for byte as read, each followed
// by one LF. Anything else is dropped. The output file is always written,
// even when no line passes (including an empty input file). Exit code 0.

const fs = require("node:fs");
const path = require("node:path");

const LF = 0x0a;
const SPACE = 0x20;
const TAB = 0x09;
const CR = 0x0d;
const OPEN_BRACE = 0x7b;

function isJsonWhitespace(byte) {
  return byte === SPACE || byte === TAB || byte === CR;
}

// True when the line's bytes are exactly one JSON value whose top level is
// an object. JSON.parse implements RFC 8259's grammar, so it decides every
// case: duplicate keys, "__proto__", empty objects, lone surrogate halves,
// number forms (1.0, 1e400 pass; 01, +1, NaN fail), raw control characters
// in strings, and trailing content after the value all fall out of it.
function isObjectLine(line) {
  // An object must open with "{" after any JSON whitespace. Anything else
  // cannot be an object, so skip the parse entirely.
  let i = 0;
  while (i < line.length && isJsonWhitespace(line[i])) i++;
  if (i >= line.length || line[i] !== OPEN_BRACE) return false;
  let value;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const names = fs.readdirSync(inputDir);
  const inName = names.find((n) => n.endsWith(".in")) || names[0];
  const id = inName.endsWith(".in") ? inName.slice(0, -3) : inName;
  const data = fs.readFileSync(path.join(inputDir, inName));

  const kept = [];
  // One shared LF buffer: the largest test keeps up to 100,000 lines, and
  // allocating a fresh one-byte Buffer per kept line would be pure waste.
  // (Shared on purpose: a new Buffer per line would cost one allocation
  // per kept line for identical bytes.)
  const lfBuf = Buffer.from([LF]);
  let start = 0;
  // Split on LF only: a CR stays part of its line, and a trailing LF adds no empty line.
  for (let i = 0; i <= data.length; i++) {
    if (i === data.length || data[i] === LF) {
      // A file ending in LF has no line after it; an empty file has none.
      if (i === data.length && start === i) break;
      const line = data.subarray(start, i);
      if (isObjectLine(line)) {
        kept.push(line);
        kept.push(lfBuf);
      }
      start = i + 1;
    }
  }

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), Buffer.concat(kept));
}

main();
