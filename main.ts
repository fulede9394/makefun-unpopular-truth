// One Sentence, One Unpopular Truth.
// make.fun competition u-hamsyh-one-sentence-one-unpopular-truth-bcd2dc1e.
//
// This program writes the entry — a single brutally honest sentence — to
// /output/entry.txt. The gate takes UTF-8 text of 1 to 200 characters, not
// only white space; the judge compares entries two at a time and picks the
// line it would repeat to a friend the next day, so the sentence has to
// sting, ring true on first read, and say what people half know but rarely
// admit out loud.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22 standard library only; no network, no dependencies.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Everything about the entry in one place: the sentence itself, the gate's
// limits, and where it goes. The sentence is the entry; the rest is
// plumbing that gets it onto disk unchanged.
const TRUTH = {
  competition:
    'u-hamsyh-one-sentence-one-unpopular-truth-bcd2dc1e',
  fileName: 'entry.txt',
  minChars: 1,
  maxChars: 200,
  // The truth: meetings as responsibility diffusion. One sentence, plain
  // words, no advice, no second thought — the kind of line people nod at
  // before they admit they agree with it.
  sentence:
    'Most meetings exist so no one person has to take responsibility for a decision.',
} as const;

type WrittenEntry = {
  destination: string;
  characters: number;
  bytes: number;
};

// The output directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when
// the program is run by hand.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== '') {
    return fromEnv;
  }
  return '/output';
}

// The gate's own checks, run here before anything is written: one
// sentence, 1 to 200 characters, and more than white space. A failure is
// a hard error, not a silent partial entry.
function validateEntry(text: string): string[] {
  const faults: string[] = [];
  if (text.length < TRUTH.minChars) {
    faults.push(
      `entry is ${text.length} characters, under the ${TRUTH.minChars} minimum`,
    );
  }
  if (text.length > TRUTH.maxChars) {
    faults.push(
      `entry is ${text.length} characters, over the ${TRUTH.maxChars} maximum`,
    );
  }
  if (text.trim().length === 0) {
    faults.push('entry is only white space');
  }
  if (text !== text.trim()) {
    faults.push('entry starts or ends with white space');
  }
  // One sentence: exactly one sentence-ending mark, at the end.
  const endings = (text.match(/[.!?]/g) ?? []).length;
  if (endings !== 1 || !text.endsWith('.')) {
    faults.push('entry is not exactly one sentence');
  }
  return faults;
}

function writeEntry(): WrittenEntry {
  const faults = validateEntry(TRUTH.sentence);
  if (faults.length > 0) {
    for (const fault of faults) {
      console.error(`entry invalid: ${fault}`);
    }
    process.exit(1);
  }
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const destination = join(outDir, TRUTH.fileName);
  const encoded = Buffer.from(TRUTH.sentence, 'utf8');
  writeFileSync(destination, encoded);
  return {
    destination,
    characters: TRUTH.sentence.length,
    bytes: encoded.length,
  };
}

function main(): void {
  const report = writeEntry();
  console.log(
    `${TRUTH.competition}: wrote ${report.characters} characters ` +
      `(${report.bytes} bytes) to ${report.destination}`,
  );
}

main();
