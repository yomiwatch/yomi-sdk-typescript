import { describe, expect, it, vi } from "vitest";
import { createCountdown } from "./countdown";

/** A fake clock with timers, advanced by hand. */
function fake() {
  let t = 0;
  let next = 1;
  const timers = new Map<number, { at: number; fn: () => void }>();
  return {
    now: () => t,
    setTimer: (fn: () => void, ms: number) => {
      const id = next++;
      timers.set(id, { at: t + ms, fn });
      return id;
    },
    clearTimer: (h: unknown) => void timers.delete(h as number),
    /** Moves the clock without running timers: a timer that fires late. */
    jump(ms: number) {
      t += ms;
    },
    advance(ms: number) {
      const end = t + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, v]) => v.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        t = due[1].at;
        due[1].fn();
      }
      t = end;
    },
  };
}

function setup(durationMs = 10_000) {
  const f = fake();
  const onDone = vi.fn();
  const c = createCountdown({ durationMs, onDone, now: f.now, setTimer: f.setTimer, clearTimer: f.clearTimer });
  return { f, onDone, c };
}

describe("createCountdown", () => {
  it("runs to done once", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(10_000);
    f.advance(10_000);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(c.progress()).toBe(1);
    expect(c.running()).toBe(false);
  });

  it("pause freezes and resume continues", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(4000);
    c.pause();
    f.advance(30_000);
    expect(c.progress()).toBeCloseTo(0.4);
    expect(onDone).not.toHaveBeenCalled();
    c.run();
    f.advance(5999);
    expect(onDone).not.toHaveBeenCalled();
    f.advance(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("pause just before done never fires", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(9990);
    c.pause();
    f.advance(60_000);
    expect(onDone).not.toHaveBeenCalled();
    expect(c.remainingMs()).toBe(10);
  });

  it("reset restarts", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(5000);
    c.reset();
    expect(c.progress()).toBe(0);
    expect(c.running()).toBe(false);
    f.advance(60_000);
    expect(onDone).not.toHaveBeenCalled();
    c.run();
    f.advance(10_000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("can fire again after done and reset", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(10_000);
    c.reset();
    c.run();
    f.advance(10_000);
    expect(onDone).toHaveBeenCalledTimes(2);
  });

  it("run twice is a no-op", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(3000);
    c.run();
    f.advance(7000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("run after done is a no-op", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.advance(10_000);
    c.run();
    expect(c.running()).toBe(false);
    f.advance(10_000);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("remainingMs matches", () => {
    const { f, c } = setup();
    expect(c.remainingMs()).toBe(10_000);
    c.run();
    f.advance(2500);
    expect(c.remainingMs()).toBe(7500);
    expect(c.progress()).toBeCloseTo(0.25);
    c.pause();
    f.advance(5000);
    expect(c.remainingMs()).toBe(7500);
    f.advance(0);
    c.run();
    f.advance(7500);
    expect(c.remainingMs()).toBe(0);
  });

  it("pause after the time ran out but before the late timer still finishes on run", () => {
    const { f, onDone, c } = setup();
    c.run();
    f.jump(10_500);
    c.pause();
    expect(onDone).not.toHaveBeenCalled();
    c.run();
    expect(onDone).toHaveBeenCalledTimes(1);
    f.advance(60_000);
    c.run();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("a zero duration fires onDone once on run", () => {
    const { f, onDone, c } = setup(0);
    c.run();
    c.run();
    f.advance(1000);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(c.progress()).toBe(1);
  });
});
