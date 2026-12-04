import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { describe, expect, it } from "vitest";
import { DEFAULT_VIDEO_BACKGROUND, frameVideo, probeVideo } from "../src/node/video.js";
import { sampleScreen } from "../scripts/sample-screen.js";
import { layout } from "../src/render/svg.js";

const hasFfmpeg = spawnSync("ffmpeg", ["-version"]).status === 0 && spawnSync("ffprobe", ["-version"]).status === 0;

/** A 1s, 10fps synthetic "recording" at a real device resolution. */
function recording(width: number, height: number): string {
  const dir = mkdtempSync(path.join(tmpdir(), "openbezels-video-test-"));
  const still = path.join(dir, "still.png");
  const png = new Resvg(sampleScreen(width, height), { font: { loadSystemFonts: false } }).render().asPng();
  writeFileSync(still, png);
  const clip = path.join(dir, "clip.mp4");
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", "-loop", "1", "-i", still, "-t", "1", "-vf", "fps=10",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", clip,
  ]);
  return clip;
}

describe.skipIf(!hasFfmpeg)("probeVideo", () => {
  it("reads size, fps and duration from the container", async () => {
    const info = await probeVideo(recording(1206, 2622));
    expect(info).toMatchObject({ width: 1206, height: 2622, fps: 10, duration: 1, hasAudio: false });
  });

  it("says plainly when ffmpeg isn't installed, rather than a raw ENOENT", async () => {
    const clip = recording(100, 100); // made before PATH is cleared, so ffmpeg is still reachable for this
    const real = process.env["PATH"];
    try {
      process.env["PATH"] = "";
      await expect(probeVideo(clip)).rejects.toThrow(/isn't on the PATH/);
    } finally {
      process.env["PATH"] = real;
    }
  });
});

describe.skipIf(!hasFfmpeg)("frameVideo", () => {
  it("frames a recording in the detected device, at the device's size", async () => {
    const clip = recording(1206, 2622);
    const out = clip.replace(".mp4", "_framed.mp4");
    const result = await frameVideo(clip, out, {});
    expect(result.detection.device.id).toMatch(/^iphone-1[78]-pro$/);
    const expected = layout(result.detection.device, { background: DEFAULT_VIDEO_BACKGROUND });
    const framed = await probeVideo(out);
    expect(framed).toMatchObject({ width: expected.width, height: expected.height, duration: 1 });
  });

  it("rejects an explicit device the recording doesn't fit", async () => {
    const clip = recording(1206, 2622);
    await expect(frameVideo(clip, clip.replace(".mp4", "_x.mp4"), { device: "ipad-pro-13" })).rejects.toThrow(/doesn't fit/);
  });

  it("rejects a transparent background", async () => {
    const clip = recording(1206, 2622);
    await expect(frameVideo(clip, clip.replace(".mp4", "_x.mp4"), { background: "transparent" })).rejects.toThrow(/transparent/);
  });

  it("keeps the audio track when there is one", async () => {
    const clip = recording(1206, 2622);
    const withAudio = clip.replace(".mp4", "_audio.mp4");
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-i", clip, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-shortest",
      "-c:v", "copy", "-c:a", "aac", withAudio,
    ]);
    const out = withAudio.replace(".mp4", "_framed.mp4");
    const result = await frameVideo(withAudio, out, {});
    expect(result.info.hasAudio).toBe(true);
    expect((await probeVideo(out)).hasAudio).toBe(true);
  });
});
