// A countdown that can be paused and resumed where it was. The Next-episode
// card uses it for autoplay: the app draws the fill from progress() and runs
// or pauses it from its player state. Pure logic: no DOM, no framework.

export interface Countdown {
  /** Runs (or resumes) the countdown; no-op when running or done. */
  run(): void;
  /** Freezes it where it is; no-op when not running. */
  pause(): void;
  /** Back to the start, not running. */
  reset(): void;
  /** 0…1 of the duration that has passed. */
  progress(): number;
  /** Milliseconds left. */
  remainingMs(): number;
  running(): boolean;
}

export function createCountdown(opts: {
  durationMs: number;
  onDone: () => void;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (h: unknown) => void;
}): Countdown {
  const { durationMs, onDone } = opts;
  const now = opts.now ?? (() => (typeof performance !== "undefined" ? performance.now() : Date.now()));
  const setTimer = opts.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = opts.clearTimer ?? ((h) => clearTimeout(h as ReturnType<typeof setTimeout>));

  let elapsedMs = 0; // passed before the current run
  let startedAt = 0; // when the current run began
  let handle: unknown;
  let isRunning = false;
  let done = false;

  const elapsed = () => Math.min(durationMs, elapsedMs + (isRunning ? now() - startedAt : 0));

  function finish() {
    handle = undefined;
    isRunning = false;
    done = true;
    elapsedMs = durationMs;
    onDone();
  }

  return {
    run() {
      if (isRunning || done) return;
      if (elapsedMs >= durationMs) return finish(); // time ran out while paused, or no duration
      isRunning = true;
      startedAt = now();
      handle = setTimer(finish, durationMs - elapsedMs);
    },
    pause() {
      if (!isRunning) return;
      elapsedMs = elapsed();
      isRunning = false;
      clearTimer(handle);
      handle = undefined;
    },
    reset() {
      if (handle !== undefined) clearTimer(handle);
      handle = undefined;
      isRunning = false;
      done = false;
      elapsedMs = 0;
    },
    progress: () => (durationMs <= 0 ? 1 : elapsed() / durationMs),
    remainingMs: () => durationMs - elapsed(),
    running: () => isRunning,
  };
}
