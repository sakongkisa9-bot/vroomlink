import { describe, expect, it } from "vitest";
import { videoEmbedUrl } from "@/lib/video-embed";

describe("videoEmbedUrl", () => {
  it.each([
    [
      "https://www.youtube.com/watch?v=abcdefghijk",
      "https://www.youtube-nocookie.com/embed/abcdefghijk",
    ],
    [
      "https://youtu.be/abcdefghijk",
      "https://www.youtube-nocookie.com/embed/abcdefghijk",
    ],
    [
      "https://drive.google.com/file/d/drive-file-id/view",
      "https://drive.google.com/file/d/drive-file-id/preview",
    ],
    [
      "https://www.instagram.com/reel/AbCd123/",
      "https://www.instagram.com/p/AbCd123/embed",
    ],
    [
      "https://www.tiktok.com/@seller/video/123456789",
      "https://www.tiktok.com/player/v1/123456789",
    ],
  ])("converts supported video link %s", (source, expected) => {
    expect(videoEmbedUrl(source)).toBe(expected);
  });

  it("leaves unrecognized or invalid links as external links", () => {
    expect(videoEmbedUrl("https://example.com/video")).toBeNull();
    expect(videoEmbedUrl("not a url")).toBeNull();
    expect(videoEmbedUrl("https://www.youtube.com/watch?v=short")).toBeNull();
  });
});
