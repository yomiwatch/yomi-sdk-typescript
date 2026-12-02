# yomi-sdk-typescript

The TypeScript SDK for Yomi, shared by the [Yomi TV app](https://github.com/yomiwatch/yomi-tv)
and the web app of [yomi-server](https://github.com/yomiwatch/yomi-server):

| Folder | What |
|---|---|
| `api/` | the client for the server API: requests, errors, items, images, choosing the server address |
| `pairing/` | pairing with a server, on the home network or with a code via Yomi Connect |
| `player/` | playback with hls.js: sessions, tracks, the timeline, recovery after errors, throughput |
| `i18n/` | translations and the error codes of the server and Connect |
| `caps/` | what the device can play |
| `compat.ts`, `qr.ts`, `storage.ts` | the server API level check, QR codes, local storage |

It is shipped as TypeScript source; the app that uses it builds it (Vite or another bundler
with `moduleResolution: bundler`). Peer dependencies: `solid-js` (the player session uses its
signals) and `hls.js`. `src/boundary.test.ts` keeps it that way.

```sh
npm install github:yomiwatch/yomi-sdk-typescript#v0.1.0
```

```ts
import { request } from "@yomiwatch/sdk/api/http";
import { createI18n } from "@yomiwatch/sdk/i18n/translate";
```

## Development

Requires Node 24.

```sh
npm install
npm test             # vitest (jsdom); tests never use the real network
npm run typecheck
```

`src/i18n/codes.generated.ts` holds the error codes a TV can meet: those of the server (the
shared and TV sections of yomi-server's `internal/apierr/codes.go`) and of Connect (`TVCodes`
in yomi-connect-sdk-go's `protocol/protocol.go`). Each code has one source. After a change in
either, regenerate it from the checkouts next to this one and commit the result:

```sh
npm run gen-codes    # or set YOMI_SERVER_DIR and YOMI_CONNECT_SDK_DIR
```

CI checks it against the `main` of both repositories on every push and once a day, so a new
code shows up here before a user meets it untranslated. A new code then goes: server (or
Connect SDK) → `gen-codes` and a release of this SDK → a translation in the apps.

## License

[Mozilla Public License 2.0](LICENSE). You may use this SDK in any app, open or closed; changes
to the files of this SDK itself must be shared under the same license. MPL-2.0 is compatible
with the (A)GPL, so it can be used in yomi-server (AGPL-3.0).
