/**
 * Frame a screen recording. Needs `ffmpeg` and `ffprobe` on the PATH — they
 * aren't bundled, so nothing closed-source ships with this package. The device
 * frame itself is still drawn entirely in code: ffmpeg only scales the input
 * video and composites it between two PNGs this library renders.
 */
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { detectDevice, fitDevice, type Detection } from "../detect.js";
import type { GenericOptions } from "../generic.js";
import { finishFor, getFinish } from "../render/svg.js";
import { renderLayers, type CompositeOptions } from "./raster.js";

const run = promisify(execFile);

/** Video has no alpha channel, so a frame needs a real color behind it. */
export const DEFAULT_VIDEO_BACKGROUND = "#000000";

export interface VideoInfo {
  width: number;
  height: number;
  /** Frames per second, as decoded from the container. */
  fps: number;
  /** Seconds. Missing when the file doesn't say, such as a live-recorded stream. */
  duration?: number;
  hasAudio: boolean;
}

async function tool(name: "ffmpeg" | "ffprobe", args: string[]): Promise<string> {
  try {
    const { stdout } = await run(name, args, { maxBuffer: 64 * 1024 * 1024 });
    return stdout;
  } catch (e) {
    const err = e as NodeJS.ErrnoException & { stderr?: string };
    if (err.code === "ENOENT")
      throw new Error(`"${name}" isn't on the PATH. Framing a video needs ffmpeg installed (ffmpeg.org/download.html).`);
    throw new Error(`${name} failed: ${(err.stderr ?? err.message).trim().split("\n").at(-1)}`);
  }
}

const fraction = (text: string): number => {
  const [n, d = "1"] = text.split("/");
  return Number(n) / Number(d);
};

/** Reads size, frame rate, duration and whether there's an audio track. */
export async function probeVideo(input: string): Promise<VideoInfo> {
  const json = await tool("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", input]);
  const parsed = JSON.parse(json) as {
    streams: { codec_type: string; width?: number; height?: number; r_frame_rate?: string; duration?: string }[];
    format: { duration?: string };
  };
  const video = parsed.streams.find((s) => s.codec_type === "video");
  if (!video || !video.width || !video.height) throw new Error(`${input} has no video stream ffprobe can read.`);
  const duration = Number(video.duration ?? parsed.format.duration);
  return {
    width: video.width,
    height: video.height,
    fps: video.r_frame_rate ? fraction(video.r_frame_rate) : 30,
    ...(Number.isFinite(duration) && duration > 0 && { duration }),
    hasAudio: parsed.streams.some((s) => s.codec_type === "audio"),
  };
}

export interface VideoOptions extends GenericOptions {
  device?: string;
  devices?: readonly string[];
  finish?: string;
  background?: string;
  padding?: number;
  shadow?: boolean;
  style?: "device" | "frameless";
  landscape?: boolean;
}

export interface FramedVideo {
  output: string;
  detection: Detection;
  shot: { width: number; height: number };
  info: VideoInfo;
}

/** Screen recording in, framed video out. Both are file paths; ffmpeg reads and writes them directly. */
export async function frameVideo(input: string, output: string, options: VideoOptions = {}): Promise<FramedVideo> {
  const { device: name, devices, finish: choice, background, padding, shadow, landscape, style, radius, cutout, url } = options;
  if (background === "transparent") throw new Error("Video can't have a transparent background. Choose a color or gradient.");
  const info = await probeVideo(input);
  const { width, height } = info;
  const generic = {
    ...(radius !== undefined && { radius }),
    ...(cutout !== undefined && { cutout }),
    ...(url !== undefined && { url }),
  };
  const detection = name ? fitDevice(name, width, height, generic) : detectDevice(width, height, { ...generic, ...(devices && { prefer: devices }) });
  if (landscape !== undefined && width !== height && landscape !== width > height)
    throw new Error(
      `The video is ${width > height ? "landscape" : "portrait"} (${width} x ${height}), but ` +
        `${landscape ? "landscape" : "portrait"} was asked for. Frames never turn the video itself.`,
    );
  const finish = finishFor(detection.device, choice);
  getFinish(detection.device, finish);
  const render: CompositeOptions = {
    landscape: detection.landscape,
    ...(finish !== undefined && { finish }),
    background: background ?? DEFAULT_VIDEO_BACKGROUND,
    ...(padding !== undefined && { padding }),
    ...(shadow !== undefined && { shadow }),
    ...(style !== undefined && { style }),
    ...(style === "frameless" && radius !== undefined && { radius }),
  };
  const layers = await renderLayers(detection.device, render);
  const dir = await mkdtemp(path.join(tmpdir(), "openbezels-video-"));
  try {
    const under = path.join(dir, "under.png");
    const over = path.join(dir, "over.png");
    const mask = path.join(dir, "mask.png");
    await Promise.all([writeFile(under, layers.under), writeFile(over, layers.over), writeFile(mask, layers.mask)]);
    const { screen } = layers;
    const filter = [
      `[0:v]scale=${screen.width}:${screen.height}:flags=lanczos,format=rgba[scaled]`,
      `[3:v]format=rgba,alphaextract[maskalpha]`,
      `[scaled][maskalpha]alphamerge[masked]`,
      `[1:v][masked]overlay=${screen.x}:${screen.y}:format=auto[withscreen]`,
      `[withscreen][2:v]overlay=0:0:format=auto[outv]`,
    ].join(";");
    const audio = info.hasAudio ? ["-map", "0:a?", "-c:a", "copy"] : [];
    // The three looped PNGs never end on their own, so -shortest alone isn't enough:
    // cap the output at the source clip's own length whenever ffprobe reported one.
    const length = info.duration !== undefined ? ["-t", String(info.duration)] : [];
    await tool("ffmpeg", [
      "-y",
      "-i", input,
      "-framerate", String(info.fps), "-loop", "1", "-i", under,
      "-framerate", String(info.fps), "-loop", "1", "-i", over,
      "-framerate", String(info.fps), "-loop", "1", "-i", mask,
      "-filter_complex", filter,
      "-map", "[outv]", ...audio,
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
      "-movflags", "+faststart", "-shortest", ...length,
      output,
    ]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
  return { output, detection, shot: { width, height }, info };
}
