import { describe, expect, it } from "vitest";
import type { Segment } from "../api/types";
import { createAutoSkip, nextCard, skippable } from "./segments";

const intro: Segment = { kind: "intro", startS: 0, endS: 60, auto: false };

describe("skippable", () => {
  it("returns the intro the position is in", () => {
    expect(skippable([intro], 10, 1000)).toBe(intro);
  });
  it("gives no button in the last second", () => {
    expect(skippable([intro], 59.5, 1000)).toBeUndefined();
  });
  it("never offers credits, preview or an absent list", () => {
    const credits: Segment = { kind: "credits", startS: 900, endS: null, auto: true };
    expect(skippable([credits], 950, 1000)).toBeUndefined();
    expect(skippable(undefined, 10, 1000)).toBeUndefined();
  });
  it("treats a null end as the end of the file", () => {
    const recap: Segment = { kind: "recap", startS: 0, endS: null, auto: false };
    expect(skippable([recap], 10, 100)).toBe(recap);
    expect(skippable([recap], 99.5, 100)).toBeUndefined();
  });
});

describe("nextCard", () => {
  it("uses the start of certain credits for both", () => {
    const c: Segment = { kind: "credits", startS: 900, endS: null, auto: true };
    expect(nextCard([c], 1000)).toEqual({ showAt: 900, countdownAt: 900 });
  });
  it("lets the countdown wait for the end with uncertain credits", () => {
    const c: Segment = { kind: "credits", startS: 900, endS: null, auto: false };
    expect(nextCard([c], 1000)).toEqual({ showAt: 900, countdownAt: 970 });
  });
  it("falls back to 30 s before the end", () => {
    expect(nextCard(undefined, 1000)).toEqual({ showAt: 970, countdownAt: 970 });
  });
  it("ignores credits before 80 % of the duration", () => {
    const c: Segment = { kind: "credits", startS: 700, endS: null, auto: true };
    expect(nextCard([c], 1000)).toEqual({ showAt: 970, countdownAt: 970 });
  });
  it("counts credits followed by a preview from the credits start", () => {
    const c: Segment = { kind: "credits", startS: 900, endS: 950, auto: true };
    const p: Segment = { kind: "preview", startS: 950, endS: null, auto: false };
    expect(nextCard([c, p], 1000)).toEqual({ showAt: 900, countdownAt: 900 });
  });
});

describe("createAutoSkip", () => {
  const recap: Segment = { kind: "recap", startS: 0, endS: 90, auto: true };
  it("skips a certain recap once", () => {
    const a = createAutoSkip();
    expect(a.check([recap], 5, 1000)).toBe(90);
    expect(a.check([recap], 5, 1000)).toBeUndefined();
  });
  it("leaves an uncertain recap", () => {
    expect(createAutoSkip().check([{ ...recap, auto: false }], 5, 1000)).toBeUndefined();
  });
  it("leaves an intro", () => {
    expect(createAutoSkip().check([{ ...intro, auto: true }], 5, 1000)).toBeUndefined();
  });
});
