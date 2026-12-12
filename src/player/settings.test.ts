import { describe, expect, it } from "vitest";
import type { KeyValueStore } from "../storage";
import { AUTOPLAY_COUNTDOWN_S, PLAYER_KEYS, SPEEDS, SUBTITLE_BACKGROUNDS, SUBTITLE_SIZES, cycle, readPlayerSettings, savePlayerSetting } from "./settings";

function memory(initial: Record<string, string> = {}): KeyValueStore {
  const m = new Map(Object.entries(initial));
  return { get: (k) => m.get(k) ?? null, set: (k, v) => void m.set(k, v), remove: (k) => void m.delete(k) };
}

describe("player settings", () => {
  it("vocabulary", () => {
    expect(AUTOPLAY_COUNTDOWN_S).toBe(10);
    expect(SUBTITLE_SIZES).toEqual(["small", "normal", "large"]);
    expect(SUBTITLE_BACKGROUNDS).toEqual(["none", "box"]);
    expect(SPEEDS).toEqual([0.75, 1, 1.25, 1.5]);
    expect(PLAYER_KEYS).toEqual({ subtitleSize: "subtitleSize", subtitleBackground: "subtitleBackground", autoplay: "autoplay" });
  });

  it("cycle wraps and an unknown value starts at the first", () => {
    expect(cycle(SPEEDS, 1)).toBe(1.25);
    expect(cycle(SPEEDS, 1.5)).toBe(0.75);
    expect(cycle(SUBTITLE_SIZES, "large")).toBe("small");
    expect(cycle(SUBTITLE_SIZES, "huge" as never)).toBe("small");
  });

  it("defaults for nothing stored", () => {
    expect(readPlayerSettings(memory())).toEqual({ subtitleSize: "normal", subtitleBackground: "none", autoplay: true });
  });

  it("garbage or old values give the defaults", () => {
    const s = memory({ subtitleSize: "gigantic", subtitleBackground: "outline", autoplay: "maybe" });
    expect(readPlayerSettings(s)).toEqual({ subtitleSize: "normal", subtitleBackground: "none", autoplay: true });
  });

  it("save and read round trip", () => {
    const s = memory();
    savePlayerSetting(s, "subtitleSize", "large");
    savePlayerSetting(s, "subtitleBackground", "box");
    savePlayerSetting(s, "autoplay", false);
    expect(s.get("autoplay")).toBe("off");
    expect(readPlayerSettings(s)).toEqual({ subtitleSize: "large", subtitleBackground: "box", autoplay: false });
    savePlayerSetting(s, "autoplay", true);
    expect(s.get("autoplay")).toBe("on");
    expect(readPlayerSettings(s).autoplay).toBe(true);
  });
});

describe("savePlayerSetting types", () => {
  it("only takes a value that fits the key", () => {
    const store = memory();
    // @ts-expect-error a boolean is not a subtitle size
    savePlayerSetting(store, "subtitleSize", true);
    // @ts-expect-error autoplay is a boolean
    savePlayerSetting(store, "autoplay", "x");
    savePlayerSetting(store, "autoplay", false);
    expect(store.get("autoplay")).toBe("off");
  });
});
