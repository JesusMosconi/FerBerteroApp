const videoId = /^[A-Za-z0-9_-]{11}$/;

export function normalizeYouTubeUrl(input: string): string | null {
  if (!input.trim()) return null;
  const url = new URL(input);
  if (url.protocol !== "https:") throw new Error("Only HTTPS YouTube links are supported");
  const host = url.hostname.toLowerCase();
  let id: string | null = null;
  if (host === "youtu.be" || host === "www.youtu.be") id = url.pathname.slice(1);
  else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)) {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else if (url.pathname.startsWith("/shorts/")) id = url.pathname.slice(8);
  }
  if (!id || !videoId.test(id)) throw new Error("Invalid YouTube video link");
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youtubeThumbnailUrl(videoUrl: string | null): string | null {
  if (!videoUrl) return null;
  const id = new URL(videoUrl).searchParams.get("v");
  return id && videoId.test(id) ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function parseRestSeconds(rest: string | null): number | null {
  const match = rest?.trim().match(/^(\d{1,4})\s*(?:s|seg|segundos)?$/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  return seconds > 0 && seconds <= 3600 ? seconds : null;
}
