import assert from "node:assert/strict";
import test from "node:test";
import { normalizeYouTubeUrl, parseRestSeconds, youtubeThumbnailUrl } from "../src/modules/exercises/media";
import { remainingMilliseconds } from "../src/modules/exercises/rest-clock";

test("exercise video accepts only a canonical YouTube video link", () => {
  assert.equal(normalizeYouTubeUrl("https://youtu.be/abcdefghijk"), "https://www.youtube.com/watch?v=abcdefghijk");
  assert.equal(normalizeYouTubeUrl("https://www.youtube.com/watch?v=abcdefghijk&t=3"), "https://www.youtube.com/watch?v=abcdefghijk");
  assert.equal(normalizeYouTubeUrl(""), null);
  assert.throws(() => normalizeYouTubeUrl("https://example.com/watch?v=abcdefghijk"));
  assert.equal(youtubeThumbnailUrl("https://www.youtube.com/watch?v=abcdefghijk"), "https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg");
});

test("rest countdown follows elapsed wall time after delayed callbacks", () => {
  assert.equal(remainingMilliseconds(10_000, 1_000), 9_000);
  assert.equal(remainingMilliseconds(10_000, 8_500), 1_500);
  assert.equal(remainingMilliseconds(10_000, 12_000), 0);
});

test("rest timer reads seconds without changing legacy rest notes", () => {
  assert.equal(parseRestSeconds("90"), 90);
  assert.equal(parseRestSeconds("90 s"), 90);
  assert.equal(parseRestSeconds("45s"), 45);
  assert.equal(parseRestSeconds("as needed"), null);
});
