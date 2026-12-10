import { describe, expect, it, vi } from "vitest";
import { ApiError, NetworkError } from "./errors";
import { LAN_TIMEOUT_MS, nextServerUrl, pickBase, secureServerUrl, serverCandidates } from "./pickBase";

const PUBLIC = "https://abc.yomi.direct:8098";
const LAN = "https://lan.abc.yomi.direct:8098";

describe("pickBase", () => {
  it("uses the first base that answers", async () => {
    const timeouts: number[] = [];
    const probe = vi.fn(async (_b: string, ms: number) => (timeouts.push(ms), "ok"));
    expect(await pickBase([LAN, PUBLIC], probe)).toEqual({ base: LAN, value: "ok" });
    expect(timeouts).toEqual([LAN_TIMEOUT_MS]);
    expect(LAN_TIMEOUT_MS).toBe(3000);
  });

  it("moves on only after a network error", async () => {
    const err = new ApiError(401, "unauthorized");
    const probe = vi.fn(async () => {
      throw err;
    });
    await expect(pickBase([LAN, PUBLIC], probe)).rejects.toBe(err);
    expect(probe).toHaveBeenCalledTimes(1);
  });

  it("moves on to the public URL after a network error on the LAN", async () => {
    const probe = vi.fn(async (b: string) => {
      if (b === LAN) throw new NetworkError();
      return 7;
    });
    expect(await pickBase([LAN, PUBLIC], probe)).toEqual({ base: PUBLIC, value: 7 });
  });

  it("throws the last network error when none answer", async () => {
    const timeouts: number[] = [];
    const last = new NetworkError("last");
    const probe = vi.fn(async (b: string, ms: number) => {
      timeouts.push(ms);
      throw b === LAN ? new NetworkError("first") : last;
    });
    await expect(pickBase([LAN, PUBLIC], probe)).rejects.toBe(last);
    expect(timeouts).toEqual([3000, 15000]);
  });
});

describe("serverCandidates", () => {
  it("puts the stored LAN URL first", () => {
    expect(serverCandidates(PUBLIC, LAN)).toEqual([LAN, PUBLIC]);
  });
  it("derives the LAN name for a yomi.direct host", () => {
    expect(serverCandidates(PUBLIC)).toEqual([LAN, PUBLIC]);
    expect(serverCandidates(PUBLIC, "")).toEqual([LAN, PUBLIC]);
  });
  it("leaves custom URLs and port-less URLs alone", () => {
    expect(serverCandidates("https://media.example")).toEqual(["https://media.example"]);
    expect(serverCandidates("https://abc.yomi.direct")).toEqual(["https://abc.yomi.direct"]);
    expect(serverCandidates("http://192.168.1.5:8098")).toEqual(["http://192.168.1.5:8098"]);
  });
  it("does not repeat a LAN URL equal to the public one", () => {
    expect(serverCandidates(PUBLIC, PUBLIC)).toEqual([PUBLIC]);
  });
  it("leaves out a stored LAN URL that is not https", () => {
    expect(serverCandidates("https://media.example", "http://192.168.1.5:8098")).toEqual(["https://media.example"]);
    expect(serverCandidates(PUBLIC, "http://192.168.1.5:8098")).toEqual([LAN, PUBLIC]);
  });
});

describe("secureServerUrl", () => {
  it("keeps an https address as it is", () => {
    expect(secureServerUrl(PUBLIC)).toBe(PUBLIC);
    expect(secureServerUrl("https://media.example")).toBe("https://media.example");
    expect(secureServerUrl("https://media.example/yomi")).toBe("https://media.example/yomi");
  });
  it("refuses plain http unless allowed", () => {
    expect(secureServerUrl("http://192.168.1.5:8080")).toBeNull();
    expect(secureServerUrl("http://192.168.1.5:8080", true)).toBe("http://192.168.1.5:8080");
  });
  it("refuses other schemes, credentials, a query or fragment, and no address", () => {
    for (const u of [
      "ftp://media.example",
      "javascript:alert(1)",
      "file:///etc/passwd",
      "https://user:pw@media.example",
      "https://media.example?x=1",
      "https://media.example?",
      "https://media.example#a",
      "not a url",
      "",
      null,
      undefined,
    ]) {
      expect(secureServerUrl(u, true)).toBeNull();
    }
  });
});

describe("nextServerUrl", () => {
  const EXT = "https://abc.yomi.direct:9443";
  it("adopts a new external port", () => {
    expect(nextServerUrl(PUBLIC, LAN, EXT, LAN)).toBe(EXT);
    expect(nextServerUrl(PUBLIC, null, EXT, LAN)).toBe(EXT);
  });
  it("keeps a stored external port over the TV-port fallback", () => {
    expect(nextServerUrl(EXT, LAN, PUBLIC, LAN)).toBe(EXT);
    expect(nextServerUrl("https://abc.yomi.direct", LAN, PUBLIC, LAN)).toBe("https://abc.yomi.direct");
  });
  it("adopts the TV port when the stored URL was on the old TV port", () => {
    const lan2 = "https://lan.abc.yomi.direct:8099";
    expect(nextServerUrl(PUBLIC, LAN, "https://abc.yomi.direct:8099", lan2)).toBe("https://abc.yomi.direct:8099");
  });
  it("adopts another host and anything without a LAN name", () => {
    expect(nextServerUrl(EXT, LAN, "https://media.example", "")).toBe("https://media.example");
    expect(nextServerUrl(EXT, LAN, "https://xyz.yomi.direct:8098", "https://lan.xyz.yomi.direct:8098")).toBe("https://xyz.yomi.direct:8098");
    expect(nextServerUrl(EXT, LAN, PUBLIC, "")).toBe(PUBLIC);
  });
  it("never adopts a reported URL that is not https", () => {
    expect(nextServerUrl(EXT, LAN, "http://abc.yomi.direct:9443", LAN)).toBe(EXT);
    expect(nextServerUrl(EXT, LAN, "javascript:alert(1)", LAN)).toBe(EXT);
  });
  it("treats a reported LAN URL that is not https as none", () => {
    expect(nextServerUrl(EXT, LAN, PUBLIC, "http://lan.abc.yomi.direct:8098")).toBe(PUBLIC);
  });
});
