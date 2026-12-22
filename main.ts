// The Funniest One-Line Excuse for Wearing Pajamas All Day
//
// The joke works by escalation: it opens with a denial ("I'm not lazy"),
// then reframes staying in pajamas as a labor dispute. The pajamas did not
// just refuse to come off — they unionized, negotiated a round-the-clock
// shift, and won contractual protection. Swapping them for real clothes is
// no longer a matter of motivation; it would breach the agreement, and the
// only lawful exit is two weeks' notice. Laziness becomes compliance, and
// the wearer is merely honoring a contract they never signed.
//
// The program is deliberately deterministic: the excuse is a constant, it is
// validated before anything is written, and every run produces byte-for-byte
// the same `entry.txt` (the line plus a single trailing newline).

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Hard cap for the bounty: the excuse must stay a single short line. */
const MAX_LENGTH = 180;

/** The entry itself. Kept verbatim; do not reword or re-punctuate. */
const EXCUSE =
  "I'm not lazy — my pajamas unionized, negotiated a 24-hour shift, and now I legally can't replace them with real clothes without giving two weeks' notice.";

/**
 * Reject anything that would break the one-line format before it reaches
 * disk: empty text, embedded line breaks or control characters, stray
 * leading/trailing whitespace, or a line over the length cap.
 */
function validateExcuse(text: string): void {
  if (!text.trim()) {
    throw new Error("Excuse must not be empty.");
  }
  if (text !== text.trim()) {
    throw new Error("Excuse must not have leading or trailing whitespace.");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("Excuse must be a single line.");
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("Excuse must not contain control characters.");
  }
  if (text.length > MAX_LENGTH) {
    throw new Error(
      `Excuse is ${text.length} characters; the limit is ${MAX_LENGTH}.`,
    );
  }
}

/**
 * Pick the output directory: $OUTPUT_DIR wins, then $MAKEFUN_OUTPUT_DIR,
 * then the conventional `/output`. Blank or whitespace-only values are
 * treated as unset so a stray empty export cannot redirect the entry to
 * the current working directory by accident.
 */
function resolveOutputDir(env: NodeJS.ProcessEnv): string {
  for (const candidate of [env.OUTPUT_DIR, env.MAKEFUN_OUTPUT_DIR]) {
    const trimmed = candidate?.trim();
    if (trimmed) {
      return trimmed;
    }
  }
  return "/output";
}

/**
 * Write `entry.txt` atomically: write to a sibling temp file first, then
 * rename over the target. A crash mid-write can never leave a truncated
 * entry behind, and the final bytes are identical on every run.
 */
function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  const temp = join(outputDir, ".entry.txt.tmp");
  writeFileSync(temp, `${text}\n`, "utf8");
  renameSync(temp, target);
  return target;
}

function main(): void {
  validateExcuse(EXCUSE);
  const outputPath = writeEntry(resolveOutputDir(process.env), EXCUSE);
  console.log(`Wrote ${EXCUSE.length}-character excuse to ${outputPath}`);
}

main();
