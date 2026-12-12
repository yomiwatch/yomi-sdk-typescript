// The player's settings vocabulary, shared by the TV and web apps: the choices, how to step
// through them, and how they are stored.
import type { KeyValueStore } from "../storage";

/** Seconds the Next-episode autoplay counts down. */
export const AUTOPLAY_COUNTDOWN_S = 10;

export const SUBTITLE_SIZES = ["small", "normal", "large"] as const;
export type SubtitleSize = (typeof SUBTITLE_SIZES)[number];
export const SUBTITLE_BACKGROUNDS = ["none", "box"] as const;
export type SubtitleBackground = (typeof SUBTITLE_BACKGROUNDS)[number];
export const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

/** The next value after `v` in `list`, wrapping around. */
export function cycle<T>(list: readonly T[], v: T): T {
  return list[(list.indexOf(v) + 1) % list.length];
}

/** Storage keys (the store adds its own prefix, e.g. yomi.subtitleSize). */
export const PLAYER_KEYS = { subtitleSize: "subtitleSize", subtitleBackground: "subtitleBackground", autoplay: "autoplay" } as const;

/** The stored value when it is one of `values`, else `fallback` (an old or broken value). */
function stored<T extends string>(store: KeyValueStore, key: string, values: readonly T[], fallback: T): T {
  const v = store.get(key);
  return values.includes(v as T) ? (v as T) : fallback;
}

export interface PlayerSettingValues {
  subtitleSize: SubtitleSize;
  subtitleBackground: SubtitleBackground;
  autoplay: boolean;
}

export function readPlayerSettings(store: KeyValueStore): PlayerSettingValues {
  return {
    subtitleSize: stored(store, PLAYER_KEYS.subtitleSize, SUBTITLE_SIZES, "normal"),
    subtitleBackground: stored(store, PLAYER_KEYS.subtitleBackground, SUBTITLE_BACKGROUNDS, "none"),
    autoplay: store.get(PLAYER_KEYS.autoplay) !== "off",
  };
}

/** Stores one setting; autoplay as "on" / "off". */
export function savePlayerSetting<K extends keyof PlayerSettingValues>(store: KeyValueStore, key: K, value: PlayerSettingValues[K]): void {
  store.set(PLAYER_KEYS[key], typeof value === "boolean" ? (value ? "on" : "off") : value);
}
