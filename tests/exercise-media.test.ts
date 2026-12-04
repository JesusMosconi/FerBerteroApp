import assert from "node:assert/strict";
import test from "node:test";
import { normalizeYouTubeUrl, parseRestSeconds, youtubeThumbnailUrl } from "../src/modules/exercises/media";

test("exercise video accepts only a canonical YouTube video link", () => {
  assert.equal(normalizeYouTubeUrl("https://youtu.be/abcdefghijk"), "https://www.youtube.com/watch?v=abcdefghijk");
  assert.equal(normalizeYouTubeUrl("https://www.youtube.com/watch?v=abcdefghijk&t=3"), "https://www.youtube.com/watch?v=abcdefghijk");
  assert.equal(normalizeYouTubeUrl(""), null);
  assert.throws(() => normalizeYouTubeUrl("https://example.com/watch?v=abcdefghijk"));
  assert.equal(youtubeThumbnailUrl("https://www.youtube.com/watch?v=abcdefghijk"), "https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg");
});

test("rest timer reads seconds without changing legacy rest notes", () => {
  assert.equal(parseRestSeconds("90"), 90);
  assert.equal(parseRestSeconds("90 s"), 90);
  assert.equal(parseRestSeconds("45s"), 45);
  assert.equal(parseRestSeconds("as needed"), null);
});
