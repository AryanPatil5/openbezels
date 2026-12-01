import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import { frameDetailed, type Framed, type FrameOptions } from "./frame.js";
import { BezelFolder } from "./bezels.js";
import { Compositor } from "./raster.js";

const IMAGE = /\.(png|jpe?g|webp)$/i;

export interface Job {
  input: string;
  output: string;
}

export type Outcome = Job & (({ error?: undefined } & Omit<Framed, "png">) | { error: Error; detection?: undefined; shot?: undefined; bezel?: undefined });

async function walk(dir: string, skip: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .filter((e) => !e.name.startsWith("."))
      .map((e) => {
        const full = path.join(dir, e.name);
        // An output folder inside the input would otherwise be framed again.
        if (e.isDirectory()) return path.resolve(full) === skip ? [] : walk(full, skip);
        return e.isFile() && IMAGE.test(e.name) ? [full] : [];
      }),
  );
  return nested.flat().sort();
}

const exists = (p: string) => stat(p).catch(() => undefined);

/** Work out what to frame and where each result goes. */
export async function planJobs(input: string, out?: string): Promise<Job[]> {
  const info = await exists(input);
  if (!info) throw new Error(`No such file or folder: ${input}`);

  if (!info.isDirectory()) {
    if (!IMAGE.test(input)) throw new Error(`Not a PNG, JPEG or WebP image: ${input}`);
    const { dir, name } = path.parse(input);
    const output =
      out === undefined ? path.join(dir, `${name}_framed.png`)
      : /\.png$/i.test(out) ? out
      : path.join(out, `${name}.png`);
    return [checked({ input, output })];
  }

  const target = out ?? `${path.resolve(input)}-framed`;
  const files = await walk(input, path.resolve(target));
  if (files.length === 0) throw new Error(`No PNG, JPEG or WebP images in ${input}`);
  // shot.png and shot.jpg would both become shot.png.
  const taken = new Map<string, number>();
  const base = (f: string) => path.relative(input, f).replace(IMAGE, "");
  for (const f of files) taken.set(base(f), (taken.get(base(f)) ?? 0) + 1);
  return files.map((f) => {
    const name = taken.get(base(f))! > 1 ? `${base(f)}-${path.extname(f).slice(1).toLowerCase()}` : base(f);
    return checked({ input: f, output: path.join(target, `${name}.png`) });
  });
}

function checked(job: Job): Job {
  if (path.resolve(job.input) === path.resolve(job.output))
    throw new Error(`That would overwrite ${job.input}. Choose another --out.`);
  return job;
}

/** Run `work` over every item, several at a time. */
export async function pool<T>(items: readonly T[], work: (item: T, index: number) => Promise<void>): Promise<void> {
  let next = 0;
  const worker = async () => {
    for (let i = next++; i < items.length; i = next++) await work(items[i]!, i);
  };
  await Promise.all(Array.from({ length: Math.min(items.length, availableParallelism(), 8) }, worker));
}

/** Frame every job, several at a time. One bad image doesn't stop the rest. */
export async function runJobs(jobs: Job[], options: Omit<FrameOptions, "input">): Promise<Outcome[]> {
  const compositor = new Compositor();
  // Read the folder once for the whole batch.
  if (typeof options.bezels === "string") options = { ...options, bezels: new BezelFolder(options.bezels) };
  const outcomes: Outcome[] = new Array(jobs.length);
  await pool(jobs, async (job, i) => {
    try {
      const { png, ...rest } = await frameDetailed({ ...options, input: job.input }, compositor);
      await mkdir(path.dirname(path.resolve(job.output)), { recursive: true });
      await writeFile(job.output, png);
      outcomes[i] = { ...job, ...rest };
    } catch (e) {
      outcomes[i] = { ...job, error: e instanceof Error ? e : new Error(String(e)) };
    }
  });
  return outcomes;
}
