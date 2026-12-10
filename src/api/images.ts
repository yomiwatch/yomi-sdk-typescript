import type { TvApi } from "./tv";

/** The widths the server keeps WebP versions of (poster 500 and 248, still 960, …). */
export type ImageWidth = 1920 | 960 | 640 | 500 | 300 | 248;

/** Absolute image URL with the wanted width, or null when the item has no such image. */
export function imageUrl(api: Pick<TvApi, "absolute">, path: string, width: ImageWidth): string | null {
  return path ? `${api.absolute(path)}?w=${width}` : null;
}
