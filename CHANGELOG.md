# Changelog

What changed in each release of yomi-sdk-typescript, for developers who use it. New entries go
under [Unreleased]; when you tag a release, rename [Unreleased] to [X.Y.Z] - date and start a new
empty [Unreleased].

## [Unreleased]

## [0.18.0] - 2026-12-17

### Changes & Improvements

- **Watching again resumes.** `resumeAt` (and with it `progressFraction`) now also gives the position of a watched item that was started again, so it resumes where the viewer stopped; a finished item (position at the end, or from 90 % on) still starts at 0.

## [0.17.0] - 2026-12-15

### New Features

- **progressFraction.** `progressFraction(progress)` in `api/items`: how far into a resumable item the viewer is (0..1), for the progress bar above the Continue watching button.

## [0.16.0] - 2026-12-13

### New Features

- **Start without skipping the recap.** `start(id, at, { skipRecap: false })` keeps the position, for resuming after a failure in a recap the viewer went back to.

## [0.15.0] - 2026-12-13

### New Features

- **Start after a recap.** `start()` opens a session right after a certain recap the start position falls in (`startSkip()` tells which); `recapAt` and `createAutoSkip().mark` in `player/segments`.

## [0.14.0] - 2026-12-12

### New Features

- **Related titles.** `tv.related(id)` and the `Related` type: a movie's collection and movies like it (`GET /api/v1/items/{id}/related`).

## [0.13.0] - 2026-12-12

### New Features

- **formatTime.** `formatTime` in `player/format` shows a playback time as 1:02:03 or 38:12.

### Changes & Improvements

- **Stricter player setting types.** `savePlayerSetting` only takes a value that fits its key (`PlayerSettingValues`); `SPEEDS` and `PLAYER_KEYS` are read-only.

## [0.12.0] - 2026-12-12

### New Features

- **Player labels and settings.** `createPlayerFormat` in `player/format` (track names, detail lines, playback info, speed) and `player/settings` (subtitle size and background, speeds, autoplay countdown, stored player settings), shared by the TV and web apps.

## [0.11.1] - 2026-12-12

### Bug Fixes

- **Fixed the autoplay countdown never finishing.** A countdown paused just after its time ran out (or with no duration) now calls onDone when it runs again.

## [0.11.0] - 2026-12-12

### New Features

- **Autoplay countdown.** `createCountdown` in `player/countdown`: a countdown that pauses and resumes where it was, with its progress, for the Next-episode autoplay.

## [0.10.0] - 2026-12-11

### New Features

- **Segments.** `Detail.segments` (intro, recap, credits, preview of the played file) and the player helpers `skippable`, `nextCard` and `createAutoSkip`.

## [0.9.0] - 2026-12-10

### Security

- **Server addresses only over https.** New `secureServerUrl(url, allowHttp?)` in `api/pickBase` returns an address only when it is https, without user name, password, query or fragment. `createConnectFlow` checks the `serverURL` and `lanURL` it gets from Connect: a `serverURL` that is not https ends in the error `https_required` without an exchange, a `lanURL` that is not https is skipped (the new `allowHttp` dep allows http for a development setup). `nextServerUrl` never adopts a reported URL that is not https, and `serverCandidates` leaves out such a LAN URL. Before, the pairing secret and the device token could be sent over plain http when Connect or the server reported an http address.

## [0.8.0] - 2026-12-10

### New Features

- **Larger poster version.** `ImageWidth` gains `500`: servers from this release on keep a 500 wide WebP of every poster next to the 248 one, for sharp posters on high-density screens (e.g. in a `srcset`).

## [0.7.1] - 2026-12-10

### Bug Fixes

- **Typechecks with TypeScript 7.** `pairing/secret` passed a `Uint8Array<ArrayBufferLike>` to `crypto.subtle.digest`, which TypeScript 7's DOM types refuse; an app on TypeScript 7 failed its typecheck in the SDK's source.

## [0.7.0] - 2026-12-10

### New Features

- **Spoiler rule.** `api/items` gains `hidesSpoilers(profile)` and `spoilerHidden(item, hide)`: with "hide spoilers" on, an episode not watched and not started is a spoiler (its still and description stay hidden); never a movie, series or season. Replaces the copies in the TV and web apps.

## [0.6.0] - 2026-12-10

### New Features

- **Genres on screensaver titles.** `Item` gains the optional `genres`, the names of a movie's or series' genres in the server's metadata language (e.g. `["Animatie", "Familie"]`); the server sends it on `screensaver()` items, absent when a title has none or the server is older.

### Changes & Improvements

- **New error code `invalid_track_index`.** `codes` in `i18n/codes.generated.ts` gains the server's `invalid_track_index` (400 when `audioIndex` or `subtitleIndex` is not a whole number or null); apps add an `errors.invalid_track_index` translation.

## [0.5.0] - 2026-12-10

### New Features

- **Screensaver titles.** `createTvApi` gains `screensaver(signal?)`, up to 20 movies and series for a screensaver (mostly not started, new ones first), in a new random order per call; an older server answers 404.

## [0.4.0] - 2026-12-09

### New Features

- **Home rows and collections.** `Home` gains the optional rows `newEpisodes`, `collections` (`CollectionCard[]`), `favorites` and `discover`, and `createTvApi` gains `collection(id, signal?)`, which returns a `Collection` with the movies the profile can see.
- **`Profile.hideSpoilers`.** The profile's "hide spoilers" setting, as the server sends it; absent from an older server.

## [0.3.0] - 2026-12-09

### New Features

- **Mark as watched.** `createTvApi` gains `setWatched(itemId, watched)`, which marks a movie, episode, season or whole series watched or not for the profile.

## [0.2.0] - 2026-12-08

### New Features

- **Per-title track choice.** `createTvApi` gains `trackChoice(itemId, { audioLanguage,
  subtitleLanguage })` and `clearTrackChoice(itemId)`, which save and clear the audio and subtitle
  choice for one title on the server.
- **`Detail.tracks`.** The tracks the server would pick now (`audioIndex`, `subtitleIndex`,
  `source: "title" | "profile"`); absent on an older server.

### Changes & Improvements

- **Breaking: the server picks the tracks.** `createPlayback().start()` no longer applies the
  tracks remembered on the device; it leaves `audioIndex` and `subtitleIndex` out and the server
  picks them (per-title choice, then profile default). Save a user's choice with
  `api.trackChoice` instead of `rememberTracks`.
- **`PlayRequest.audioIndex` and `subtitleIndex` are optional.** Absent = the server picks;
  `subtitleIndex: -1` = no subtitles; `null` keeps its v0.1.0 meaning.
- **`changeTracks` turns subtitles off with -1.** A `null` subtitle is sent as `-1`, and the
  chosen tracks are kept across seeks and recoveries.
- **Deprecated: device-side track memory.** `chooseTracks`, `rememberTracks`,
  `rememberedTracks` and `PlaybackDeps.profileId` are no longer used by the session and will be
  removed.

## [0.1.0] - 2026-12-02

First release, moved out of the Yomi TV app under MPL-2.0. Shipped as TypeScript source
(`@yomiwatch/sdk`), with `solid-js` and `hls.js` as peer dependencies.

### New Features

- **API client (`api/`).** Requests and errors for the Yomi server API, items, images, and
  choosing the server address.
- **Pairing (`pairing/`).** Pairing with a server on the home network, or with a code via Yomi
  Connect.
- **Player (`player/`).** Playback with hls.js: sessions, tracks, the timeline, recovery after
  errors and throughput measurement.
- **i18n (`i18n/`).** Translations and the error codes of the server and Connect, generated
  into `codes.generated.ts`.
- **Helpers.** Device playback capabilities (`caps/`), the server API level check
  (`compat.ts`), QR codes (`qr.ts`) and local storage (`storage.ts`).
