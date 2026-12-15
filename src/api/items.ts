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

/** Playable position: a saved, unfinished position, else 0. */
export function resumeAt(p: Progress | undefined): number {
  return p && !p.watched && p.positionS > 0 ? p.positionS : 0;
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
