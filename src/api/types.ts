// TypeScript mirrors of the Yomi server JSON (yomi-server catalog.go, tv.go, tv_play.go)
// and the Yomi Connect protocol. Image fields are server-relative paths ("" when absent).

export interface Images {
  poster: string;
  backdrop: string;
  logo: string;
  still: string;
}

export interface Progress {
  positionS: number;
  durationS: number;
  watched: boolean;
}

export type ItemKind = "movie" | "series" | "season" | "episode";

export interface Item {
  id: number;
  kind: ItemKind | (string & {});
  title: string;
  year?: number;
  overview?: string;
  season?: number;
  episode?: number;
  parentId?: number;
  seriesId?: number;
  seriesTitle?: string;
  addedAt: number;
  images: Images;
  progress?: Progress;
  favorite: boolean;
  /** The names of a movie's or series' TMDB genres in the server's metadata language; only on `screensaver()` items, absent when it has none or the server is older. */
  genres?: string[];
  seasonCount?: number;
  episodeCount?: number;
  watchedCount?: number;
}

export interface AudioTrack {
  index: number;
  codec: string;
  language?: string;
  title?: string;
  channels: number;
  default: boolean;
}

export interface SubtitleTrack {
  index: number;
  codec: string;
  language?: string;
  title?: string;
  image: boolean;
  default: boolean;
  forced: boolean;
}

/** The picture of the file that is played (GET /items/{id}). */
export interface VideoInfo {
  width: number;
  height: number;
  /** "hdr10", "hlg", "dv", "dv-hdr10"; absent for SDR. */
  hdr?: string;
}

export type SegmentKind = "intro" | "recap" | "credits" | "preview";

/** GET /items/{id}: of the played file. endS null = to the end. auto: certain, the player may act by itself. */
export interface Segment {
  kind: SegmentKind;
  startS: number;
  endS: number | null;
  auto: boolean;
}

export interface Detail extends Item {
  durationS?: number;
  /** Of the played file; for a series of the next episode's file. Absent on an older server or without a usable file. */
  video?: VideoInfo;
  /** Of the played file (movie, episode). Absent on an older server or without a usable file. */
  segments?: Segment[];
  /** The effective age rating of the movie or series; absent when unknown. */
  rating?: number;
  /** The rating's label in the server's rating country ("12", "PG-13"). */
  ratingLabel?: string;
  audio?: AudioTrack[];
  subtitles?: SubtitleTrack[];
  /** The tracks the server would pick now; absent on an older server. */
  tracks?: { audioIndex: number; subtitleIndex: number | null; source: "title" | "profile" };
  seasons?: Item[];
  episodes?: Item[];
  nextEpisode?: Item;
}

export interface ListQuery {
  kind: "movie" | "series";
  filter: "all" | "unwatched";
  sort: "recent" | "title";
  offset: number;
  limit: number;
}

export interface ListResult {
  total: number;
  items: Item[];
}

export interface Home {
  continueWatching: Item[];
  recentlyAdded: Item[];
  /** Series with an episode added after the profile watched the series' last one. Absent from an older server. */
  newEpisodes?: Item[];
  /** Collections with movies the profile can see. Absent from an older server. */
  collections?: CollectionCard[];
  /** The profile's favorites. Absent from an older server. */
  favorites?: Item[];
  /** Titles the profile has not started. Absent from an older server. */
  discover?: Item[];
}

/** A collection (TMDB "belongs to collection") on the home screen. Image paths are "" when there is none. */
export interface CollectionCard {
  id: number;
  name: string;
  images: { poster: string; backdrop: string };
  /** The number of its movies the profile can see. */
  count: number;
}

/** GET /collections/{id}: the collection and its movies the profile can see, by release year then title. */
export interface Collection {
  id: number;
  name: string;
  overview: string;
  images: { poster: string; backdrop: string };
  items: Item[];
}

/** GET /items/{id}/related: the movie's collection (absent when none or nothing else visible) and movies like it. */
export interface Related {
  collection?: { id: number; name: string; items: Item[] };
  similar: Item[];
}

export interface Profile {
  id: number;
  name: string;
  color: string;
  hasPin: boolean;
  /** Episodes the profile has not started show no still or description. Absent from an older server. */
  hideSpoilers?: boolean;
}

export interface ServerInfo {
  name: string;
  version: string;
  profiles: Profile[];
  /** The server's public and LAN addresses; absent on an older server, empty when the LAN name is off. */
  url?: string;
  lanUrl?: string;
  /** The profile this TV is locked to (it lists only that profile); null or absent when not locked. */
  lockedProfileId?: number | null;
  /** The server's API level; absent on an older server, which counts as 1 (see compat.ts). */
  apiLevel?: number;
  /** A heads-up from the server; null or absent when there is none. */
  notice?: ServerNotice | null;
}

/** This TV app stops working with the server from `date` (YYYY-MM-DD); the owner has to update Yomi first. */
export interface ServerNotice {
  kind: "server_too_old_soon";
  date: string;
}

export interface Capabilities {
  video: string[];
  audio: string[];
  hdr10: boolean;
  hlg: boolean;
  dolbyVision: boolean;
  maxWidth: number;
}

export interface PlayRequest {
  itemId: number;
  startSeconds: number;
  /** Absent = the server picks (title choice, then profile default); null = the file's default track; else that track. */
  audioIndex?: number | null;
  /** Absent = the server picks; -1 = no subtitles; null = none, as v0.1.0; else that track. */
  subtitleIndex?: number | null;
  /** The viewer's measured download throughput in kbit/s; omitted when unknown. */
  bandwidthKbps?: number;
}

export interface Decision {
  method: "remux" | "audio" | "video";
  videoCodec: string;
  audioCodec: string;
  audioIndex: number;
  audioChannels: number;
  subtitle: "" | "vtt" | "burnIn";
  subtitleIndex: number;
  warnings: { code: string; message: string }[];
  /** Set when the stream is limited to a quality step for the connection, else null. */
  quality?: { height: number; kbps: number } | null;
}

export interface PlaySubtitle {
  index: number;
  language: string;
  title?: string;
  url: string;
}

export interface PlayResponse {
  sessionId: string;
  playlistUrl: string;
  startSeconds: number;
  /** Requested future server field: where the stream really starts. */
  actualStartSeconds?: number;
  durationS: number;
  decision: Decision;
  subtitles: PlaySubtitle[];
}

export interface PairStart {
  code: string;
  pollToken: string;
  expiresAt: string;
}

export interface PairPoll {
  /** Empty until the pairing is claimed. */
  serverURL: string;
  /** The LAN address, when the server has one. */
  lanURL?: string;
}
