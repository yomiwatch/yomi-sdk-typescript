// Labels for the player UI: track names, detail lines and the playback info. The texts come
// from the app's catalog (keys player.*), so the app passes its i18n.
import type { AudioTrack, Decision, SubtitleTrack } from "../api/types";
import type { I18n } from "../i18n/translate";

/** A playback time as 1:02:03 or 38:12. */
export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

type DisplayNamesCtor = new (l: string[], o: { type: "language" }) => { of(code: string): string | undefined };

const CODECS: Record<string, string> = {
  eac3: "Dolby Digital Plus",
  ac3: "Dolby Digital",
  truehd: "Dolby TrueHD",
  dts: "DTS",
  aac: "AAC",
  flac: "FLAC",
  opus: "Opus",
  mp3: "MP3",
  vorbis: "Vorbis",
};

export interface PlayerFormat {
  /** "English" for "eng"/"en"; the code itself when the name is unknown. */
  languageName(code: string | undefined): string;
  channelsLabel(n: number): string;
  codecLabel(codec: string): string;
  /** The second line under an audio track's language, as Meta parts: channels and codec. */
  audioDetail(a: AudioTrack): string[];
  /** The second line under a subtitle track: a note, the track's title, or a "Forced" flag; empty for none. */
  subtitleDetail(s: SubtitleTrack): { text: string; forced?: boolean };
  /** The PLAYBACK INFO lines for a decision; video and audio as Meta parts. */
  playbackInfo(d: Decision): { method: string; video: string[]; audio: string[]; subtitles: string };
  /** 0.75× / 1× / 1,25× in the UI language. */
  speedLabel(r: number): string;
}

export function createPlayerFormat(i18n: Pick<I18n, "lang" | "t">): PlayerFormat {
  const { lang, t } = i18n;

  function languageName(code: string | undefined): string {
    if (!code) return t("player.unknownLanguage");
    const DisplayNames = (Intl as unknown as { DisplayNames?: DisplayNamesCtor }).DisplayNames;
    try {
      const name = DisplayNames ? new DisplayNames([lang()], { type: "language" }).of(code) : undefined;
      if (name && name !== code && name !== "root") return name.charAt(0).toLocaleUpperCase() + name.slice(1);
    } catch {
      /* an invalid code: show it as is */
    }
    return code;
  }

  function channelsLabel(n: number): string {
    if (n === 1) return t("player.channels.mono");
    if (n === 2) return t("player.channels.stereo");
    if (n === 6) return "5.1";
    if (n === 8) return "7.1";
    return t("player.channels.n", { n });
  }

  function codecLabel(codec: string): string {
    return CODECS[codec.toLowerCase()] ?? codec.toUpperCase();
  }

  function audioDetail(a: AudioTrack): string[] {
    return [channelsLabel(a.channels), codecLabel(a.codec)];
  }

  function subtitleDetail(s: SubtitleTrack): { text: string; forced?: boolean } {
    if (s.image) return { text: t("player.imageSubtitle") };
    if (s.title) return { text: s.title };
    if (s.forced) return { text: t("player.forced"), forced: true };
    return { text: "" };
  }

  function playbackInfo(d: Decision): { method: string; video: string[]; audio: string[]; subtitles: string } {
    const video =
      d.videoCodec === "copy"
        ? [t("player.info.original")]
        : [d.videoCodec === "hevc" ? "HEVC" : "H.264", t("player.info.transcoded")];
    const audio =
      d.audioCodec === "copy"
        ? [t("player.info.original")]
        : [d.audioCodec === "eac3" ? "E-AC-3" : "AAC", channelsLabel(d.audioChannels)];
    const subtitles =
      d.subtitle === "vtt" ? t("player.info.subText") : d.subtitle === "burnIn" ? t("player.info.subBurnIn") : t("player.info.subOff");
    return { method: t(`player.method.${d.method}`), video, audio, subtitles };
  }

  function speedLabel(r: number): string {
    return `${r.toLocaleString(lang() === "nl" ? "nl-NL" : "en-US")}×`;
  }

  return { languageName, channelsLabel, codecLabel, audioDetail, subtitleDetail, playbackInfo, speedLabel };
}
