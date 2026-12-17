import type { Item, Profile, Progress } from "./types";

/** Whole minutes left, rounded up; never negative. */
export function minutesLeft(p: Progress): number {
  return Math.max(0, Math.ceil((p.durationS - p.positionS) / 60));
}

/** How far into an item the viewer is, 0..1, for a progress bar: 0 unless it can be resumed (resumeAt). */
export function progressFraction(p: Progress | undefined): number {
  if (!p || resumeAt(p) === 0 || p.durationS <= 0) return 0;
  return Math.min(1, p.positionS / p.durationS);
}

/** Title shown for an item: the series title for an episode, else its own title. */
export function displayTitle(item: Item): string {
  return item.kind === "episode" ? item.seriesTitle || item.title : item.title;
}

/** Backdrop path; an episode without one falls back to its still. */
export function backdropPath(item: Item): string {
  return item.images.backdrop || (item.kind === "episode" ? item.images.still : "");
}

/** From this fraction of the duration on an item counts as watched (the server's rule). */
const WATCHED_FRACTION = 0.9;

/**
 * Playable position: a saved, unfinished position, else 0. Also for an item watched before and
 * started again (the server keeps a finished item's position at its end); a watched item's position
 * from 90 % on counts as finished, as older servers left it there.
 */
export function resumeAt(p: Progress | undefined): number {
  if (!p || p.positionS <= 0) return 0;
  if (p.watched && p.positionS >= WATCHED_FRACTION * p.durationS) return 0;
  return p.positionS;
}

/** The profile's "hide spoilers" setting; absent (an older server) means off. */
export function hidesSpoilers(p: Profile | null | undefined): boolean {
  return p?.hideSpoilers === true;
}

/**
 * With "hide spoilers" on: an episode not watched and not started is a spoiler, so its still and
 * description stay hidden. Never a movie, series or season.
 */
export function spoilerHidden(item: Item, hide: boolean): boolean {
  if (!hide || item.kind !== "episode") return false;
  const p = item.progress;
  return !p || (!p.watched && p.positionS <= 0);
}
