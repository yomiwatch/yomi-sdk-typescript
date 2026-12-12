import { afterEach, describe, expect, it, vi } from "vitest";
import type { Decision } from "../api/types";
import type { Lang } from "../i18n/translate";
import { createPlayerFormat, formatTime } from "./format";

/** A fake i18n: t returns the key, with its params appended. */
function fake(lang: Lang = "en") {
  return {
    lang: () => lang,
    t: (key: string, params?: Record<string, string | number>) => (params ? `${key} ${JSON.stringify(params)}` : key),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("createPlayerFormat", () => {
  const f = createPlayerFormat(fake());

  it("language names, in the UI language", () => {
    expect(f.languageName("eng")).toBe("English");
    expect(f.languageName("en")).toBe("English");
    expect(createPlayerFormat(fake("nl")).languageName("en")).toBe("Engels");
    expect(f.languageName(undefined)).toBe("player.unknownLanguage");
    expect(f.languageName("")).toBe("player.unknownLanguage");
  });

  it("an unknown or invalid language code is shown as is", () => {
    expect(f.languageName("xx")).toBe("xx");
    expect(f.languageName("not a code!")).toBe("not a code!");
  });

  it("without Intl.DisplayNames the code is shown", () => {
    vi.stubGlobal("Intl", { ...Intl, DisplayNames: undefined });
    expect(f.languageName("en")).toBe("en");
  });

  it("channels and codecs", () => {
    expect(f.channelsLabel(1)).toBe("player.channels.mono");
    expect(f.channelsLabel(2)).toBe("player.channels.stereo");
    expect(f.channelsLabel(6)).toBe("5.1");
    expect(f.channelsLabel(8)).toBe("7.1");
    expect(f.channelsLabel(3)).toBe('player.channels.n {"n":3}');
    expect(f.codecLabel("EAC3")).toBe("Dolby Digital Plus");
    expect(f.codecLabel("weird")).toBe("WEIRD");
  });

  it("audio: channels and codec", () => {
    expect(f.audioDetail({ index: 1, codec: "eac3", language: "en", channels: 6, default: true })).toEqual(["5.1", "Dolby Digital Plus"]);
    expect(f.audioDetail({ index: 1, codec: "aac", language: "en", channels: 2, default: true })).toEqual(["player.channels.stereo", "AAC"]);
  });

  it("subtitles: image note, title, a forced flag or nothing", () => {
    const s = { index: 2, codec: "subrip", language: "en", image: false, default: false, forced: false };
    expect(f.subtitleDetail(s)).toEqual({ text: "" });
    expect(f.subtitleDetail({ ...s, forced: true })).toEqual({ text: "player.forced", forced: true });
    expect(f.subtitleDetail({ ...s, title: "SDH", forced: true })).toEqual({ text: "SDH" });
    expect(f.subtitleDetail({ ...s, image: true, title: "SDH" })).toEqual({ text: "player.imageSubtitle" });
  });

  it("playback info", () => {
    const d: Decision = { method: "video", videoCodec: "hevc", audioCodec: "copy", audioIndex: 1, audioChannels: 6, subtitle: "burnIn", subtitleIndex: 4, warnings: [] };
    expect(f.playbackInfo(d)).toEqual({ method: "player.method.video", video: ["HEVC", "player.info.transcoded"], audio: ["player.info.original"], subtitles: "player.info.subBurnIn" });
    expect(f.playbackInfo({ ...d, videoCodec: "h264", audioCodec: "eac3", subtitle: "" })).toMatchObject({
      video: ["H.264", "player.info.transcoded"],
      audio: ["E-AC-3", "5.1"],
      subtitles: "player.info.subOff",
    });
    expect(f.playbackInfo({ ...d, videoCodec: "copy", subtitle: "vtt" })).toMatchObject({ video: ["player.info.original"], subtitles: "player.info.subText" });
  });

  it("speed, with a comma in Dutch", () => {
    expect(f.speedLabel(1)).toBe("1×");
    expect(f.speedLabel(1.25)).toBe("1.25×");
    expect(createPlayerFormat(fake("nl")).speedLabel(1.25)).toBe("1,25×");
    expect(createPlayerFormat(fake("nl")).speedLabel(0.75)).toBe("0,75×");
  });
});

describe("formatTime", () => {
  it("formats playback times", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(5)).toBe("0:05");
    expect(formatTime(61.9)).toBe("1:01");
    expect(formatTime(3723)).toBe("1:02:03");
    expect(formatTime(-3)).toBe("0:00");
  });
});
