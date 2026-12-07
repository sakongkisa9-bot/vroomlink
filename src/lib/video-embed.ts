export function videoEmbedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");

    if (host === "youtube.com" || host === "m.youtube.com") {
      const videoId =
        url.searchParams.get("v") ??
        url.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1];
      return videoId && /^[\w-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : null;
    }
    if (host === "youtu.be") {
      const videoId = url.pathname.slice(1).split("/")[0];
      return videoId && /^[\w-]{11}$/.test(videoId)
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : null;
    }
    if (host === "drive.google.com") {
      const fileId = url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1];
      return fileId
        ? `https://drive.google.com/file/d/${fileId}/preview`
        : null;
    }
    if (host === "instagram.com") {
      const postId = url.pathname.match(
        /^\/(?:p|reel|reels|tv)\/([\w-]+)/,
      )?.[1];
      return postId ? `https://www.instagram.com/p/${postId}/embed` : null;
    }
    if (host === "tiktok.com") {
      const videoId = url.pathname.match(/\/video\/(\d+)/)?.[1];
      return videoId ? `https://www.tiktok.com/player/v1/${videoId}` : null;
    }
    return null;
  } catch {
    return null;
  }
}
