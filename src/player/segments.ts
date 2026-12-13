// Segments of the played file (intro, recap, credits, preview) and what the
// player does with them: the Skip button, skipping a certain recap by itself,
// and where the Next-episode card goes.

import type { Segment } from "../api/types";

/** Seconds before the end where the Next card goes when no credits are known. */
export const NEXT_FALLBACK_S = 30;
/** Credits that start before this fraction of the duration are not the end credits. */
export const CREDITS_MIN_FRACTION = 0.8;
/** No Skip button in the last second of a segment. */
const SKIP_END_MARGIN_S = 1;

function endOf(s: Segment, durationS: number): number {
  return s.endS ?? durationS;
}

function inside(s: Segment, posS: number, durationS: number): boolean {
  return posS >= s.startS && posS < endOf(s, durationS) - SKIP_END_MARGIN_S;
}

/** The intro or recap the position is in; undefined when none. */
export function skippable(
  segments: Segment[] | undefined,
  posS: number,
  durationS: number,
): Segment | undefined {
  return segments?.find((s) => (s.kind === "intro" || s.kind === "recap") && inside(s, posS, durationS));
}

/** When to show the Next card and when its countdown may run. */
export function nextCard(
  segments: Segment[] | undefined,
  durationS: number,
): { showAt: number; countdownAt: number } {
  const fallback = Math.max(0, durationS - NEXT_FALLBACK_S);
  const credits = segments?.find((s) => s.kind === "credits" && s.startS >= CREDITS_MIN_FRACTION * durationS);
  if (!credits) return { showAt: fallback, countdownAt: fallback };
  return { showAt: credits.startS, countdownAt: credits.auto ? credits.startS : fallback };
}

/** The certain recap (auto) the position is in; undefined when none. */
export function recapAt(
  segments: Segment[] | undefined,
  posS: number,
  durationS: number,
): Segment | undefined {
  return segments?.find((s) => s.kind === "recap" && s.auto && inside(s, posS, durationS));
}

/**
 * Remembers what was skipped by itself this session: check gives the seek
 * target for a certain recap the position is in, once. mark records a recap
 * as already skipped (playback started after it), so check leaves it alone
 * and going back into it plays it.
 */
export function createAutoSkip(): {
  check(segments: Segment[] | undefined, posS: number, durationS: number): number | undefined;
  mark(s: Segment): void;
} {
  const done = new Set<number>();
  return {
    check(segments, posS, durationS) {
      const s = recapAt(segments, posS, durationS);
      if (!s || done.has(s.startS)) return undefined;
      done.add(s.startS);
      return endOf(s, durationS);
    },
    mark(s) {
      done.add(s.startS);
    },
  };
}
