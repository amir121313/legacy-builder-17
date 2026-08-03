/**
 * Banned copy guard for the Legacy of Zahra UK build.
 *
 * These are compliance patterns, not style preferences. None of them may reach
 * a rendered page. The list is consumed by a development only scan that reads
 * the rendered text and the document head, and reports matches to the console.
 * The scan never alters rendered output.
 */

import { willServiceApproved } from "@/config/flags";

export type BannedPattern = {
  /** Human readable label used in the console report. */
  label: string;
  /** Case insensitive matcher. */
  pattern: RegExp;
};

const ALWAYS_BANNED: BannedPattern[] = [
  { label: "free will", pattern: /free will/gi },
  { label: "free 15", pattern: /free 15/gi },
  { label: "15-minute consultation", pattern: /15-minute consultation/gi },
  { label: "consultation", pattern: /consultation/gi },
  { label: "no obligation", pattern: /no obligation/gi },
  { label: "no cost", pattern: /no cost/gi },
  { label: "tax savings", pattern: /tax savings/gi },
  { label: "cryptocurrency", pattern: /cryptocurrency/gi },
  { label: "crypto", pattern: /crypto/gi },
  { label: "guaranteed", pattern: /guaranteed/gi },
  { label: "we recommend you give", pattern: /we recommend you give/gi },
];

/**
 * "legally valid" is only permitted inside an approved Will service surface,
 * so it is banned while willServiceApproved is false.
 */
const SERVICE_GATED: BannedPattern[] = [{ label: "legally valid", pattern: /legally valid/gi }];

export const BANNED_COPY_PATTERNS: BannedPattern[] = [
  ...ALWAYS_BANNED,
  ...(willServiceApproved ? [] : SERVICE_GATED),
];

export type BannedCopyMatch = {
  label: string;
  source: string;
  context: string;
};

function contextAround(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 30);
  const end = Math.min(text.length, index + length + 30);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

/** Finds every banned pattern in the given text. Read only. */
export function findBannedCopy(text: string, source: string): BannedCopyMatch[] {
  const matches: BannedCopyMatch[] = [];
  if (!text) return matches;
  for (const { label, pattern } of BANNED_COPY_PATTERNS) {
    const rx = new RegExp(
      pattern.source,
      pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`,
    );
    let m: RegExpExecArray | null;
    while ((m = rx.exec(text)) !== null) {
      matches.push({ label, source, context: contextAround(text, m.index, m[0].length) });
      if (m.index === rx.lastIndex) rx.lastIndex += 1;
    }
  }
  return matches;
}

/**
 * Development only scan of the rendered body text and the head meta contents.
 * Reports to the console and returns the matches. Never mutates the DOM.
 */
export function scanRenderedCopyForBannedTerms(): BannedCopyMatch[] {
  if (typeof document === "undefined") return [];

  const bodyText = document.body?.innerText ?? "";
  const headText = Array.from(document.head?.querySelectorAll("meta, title") ?? [])
    .map((el) =>
      el.tagName === "TITLE"
        ? (el.textContent ?? "")
        : `${el.getAttribute("name") ?? el.getAttribute("property") ?? "meta"}: ${el.getAttribute("content") ?? ""}`,
    )
    .join("\n");

  const matches = [...findBannedCopy(bodyText, "body"), ...findBannedCopy(headText, "head")];

  for (const match of matches) {
    console.error(
      `[banned copy] "${match.label}" found in the rendered ${match.source}. Context: "${match.context}"`,
    );
  }

  return matches;
}
