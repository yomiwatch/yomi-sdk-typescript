import { describe, expect, it } from "vitest";
import { backdropPath, displayTitle, hidesSpoilers, minutesLeft, progressFraction, resumeAt, spoilerHidden } from "./items";
import type { Item } from "./types";

const item = (over: Partial<Item>): Item => ({
  id: 1,
  kind: "movie",
  title: "T",
  addedAt: 0,
  images: { poster: "", backdrop: "", logo: "", still: "" },
  favorite: false,
  ...over,
});

describe("items", () => {
  it("resumeAt gives a saved unfinished position, else 0", () => {
    expect(resumeAt({ positionS: 30, durationS: 100, watched: false })).toBe(30);
    expect(resumeAt({ positionS: 0, durationS: 100, watched: false })).toBe(0);
    expect(resumeAt(undefined)).toBe(0);
  });
  it("resumeAt resumes a watched item started again, not a finished one", () => {
    expect(resumeAt({ positionS: 30, durationS: 100, watched: true })).toBe(30);
    expect(resumeAt({ positionS: 100, durationS: 100, watched: true })).toBe(0); // finished
    expect(resumeAt({ positionS: 93, durationS: 100, watched: true })).toBe(0); // older server
    expect(resumeAt({ positionS: 0, durationS: 0, watched: true })).toBe(0); // marked watched
  });
  it("progressFraction is how far in a resumable item is, else 0", () => {
    expect(progressFraction({ positionS: 30, durationS: 120, watched: false })).toBe(0.25);
    expect(progressFraction({ positionS: 130, durationS: 120, watched: false })).toBe(1);
    expect(progressFraction({ positionS: 30, durationS: 120, watched: true })).toBe(0.25);
    expect(progressFraction({ positionS: 120, durationS: 120, watched: true })).toBe(0);
    expect(progressFraction({ positionS: 0, durationS: 120, watched: false })).toBe(0);
    expect(progressFraction({ positionS: 30, durationS: 0, watched: false })).toBe(0);
    expect(progressFraction(undefined)).toBe(0);
  });
  it("minutesLeft rounds up", () => {
    expect(minutesLeft({ positionS: 0, durationS: 61, watched: false })).toBe(2);
  });
  it("displayTitle uses the series title for an episode", () => {
    expect(displayTitle(item({ kind: "episode", seriesTitle: "S", title: "E" }))).toBe("S");
    expect(displayTitle(item({}))).toBe("T");
  });
  it("backdropPath falls back to the still for an episode", () => {
    expect(backdropPath(item({ kind: "episode", images: { poster: "", backdrop: "", logo: "", still: "s" } }))).toBe("s");
  });
  it("hidesSpoilers follows the profile, off when absent", () => {
    const p = { id: 1, name: "A", color: "amber", hasPin: false };
    expect(hidesSpoilers({ ...p, hideSpoilers: true })).toBe(true);
    expect(hidesSpoilers({ ...p, hideSpoilers: false })).toBe(false);
    expect(hidesSpoilers(p)).toBe(false);
    expect(hidesSpoilers(null)).toBe(false);
  });
  it("spoilerHidden: only episodes not watched and not started, with the setting on", () => {
    const ep = (progress?: Item["progress"]) => item({ kind: "episode", progress });
    expect(spoilerHidden(ep(), true)).toBe(true);
    expect(spoilerHidden(ep({ positionS: 0, durationS: 100, watched: false }), true)).toBe(true);
    expect(spoilerHidden(ep({ positionS: 10, durationS: 100, watched: false }), true)).toBe(false);
    expect(spoilerHidden(ep({ positionS: 0, durationS: 100, watched: true }), true)).toBe(false);
    expect(spoilerHidden(ep(), false)).toBe(false);
    expect(spoilerHidden(item({}), true)).toBe(false);
  });
});
