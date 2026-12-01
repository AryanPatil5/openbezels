import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { canTurn, detectDevice, layout, type Device, type StoreTarget } from "openbezels/core";
import { DeviceFrame } from "openbezels/react";
import { devices, everything, frameFor, generics } from "./site";
import { emptySvg, framedPng, storePng, targetsFor, type Look, type Placed } from "./lib/canvas";
import { sampleUrl } from "./lib/sample";
import { zip } from "./lib/zip";

interface Shot {
  key: number;
  name: string;
  url: string;
  width: number;
  height: number;
  image: HTMLImageElement;
  /** Frame chosen for it. */
  device: string;
  note: string;
}

const BACKDROPS = [
  { id: "transparent", label: "Transparent", css: "#351a2b" },
  { id: "#f6e3da", label: "Shell", css: "#f6e3da" },
  { id: "#351a2b", label: "Aubergine", css: "#351a2b" },
  { id: "#0f4c5c", label: "Sea", css: "#0f4c5c" },
  { id: "#ffc857", label: "Sun", css: "#ffc857" },
  { id: "#fb6f52,#ffc857", label: "Sunrise", css: "linear-gradient(135deg,#fb6f52,#ffc857)" },
];

let nextKey = 0;

async function readShot(file: File): Promise<Shot> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error(`${file.name} isn't an image this browser can read.`);
  }
  const { naturalWidth: width, naturalHeight: height } = image;
  const found = detectDevice(width, height);
  const others = found.candidates.slice(1).map((d) => d.displayName);
  const note =
    found.match === "generic"
      ? `${width} × ${height} matches no device we know, so it got a ${found.device.displayName.toLowerCase()}.`
      : others.length
        ? `${width} × ${height} fits ${found.device.displayName}, and also ${others.join(", ")}.`
        : `${width} × ${height} is ${found.device.displayName}.`;
  return { key: nextKey++, name: file.name.replace(/\.[^.]+$/, ""), url, width, height, image, device: found.device.id, note };
}

function save(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

async function sampleImage(width: number, height: number) {
  const image = new Image();
  image.src = sampleUrl(width, height);
  await image.decode();
  // An SVG image has no fixed size in every browser, so pin it to pixels.
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(image, 0, 0, width, height);
  return canvas;
}

export interface ToolProps {
  /** Frame to start on. */
  preset: string;
  /** Keep to the preset instead of detecting. */
  pinned?: boolean;
}

export function Tool({ preset, pinned = false }: ToolProps) {
  const [shots, setShots] = useState<Shot[]>([]);
  const [active, setActive] = useState(0);
  const [idle, setIdle] = useState(preset);
  const [finishes, setFinishes] = useState<Record<string, string>>({ "iphone-18-pro": "silver" });
  const [style, setStyle] = useState<Look["style"]>("device");
  const [background, setBackground] = useState("transparent");
  const [title, setTitle] = useState("");
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [moved, setMoved] = useState(false);
  const [leaving, setLeaving] = useState<{ device: Device; key: string }>();
  const input = useRef<HTMLInputElement>(null);

  const shot = shots[active];
  const id = shot?.device ?? idle;
  const device = frameFor(id, shot);
  const finish = finishes[id] ?? device.finishes[0]!.id;
  const turned = (d: Device, s: { width: number; height: number }) => canTurn(d) && s.width > s.height !== d.screen.width > d.screen.height && s.width !== s.height;
  const landscape = shot ? turned(device, shot) : false;
  const screen = landscape ? { width: device.screen.height, height: device.screen.width } : device.screen;
  const cropped = shot && Math.abs(shot.width / shot.height / (screen.width / screen.height) - 1) > 0.01;

  // Links carry the look, so a shared one opens the same way.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const d = q.get("device");
    const start = d && everything.some((x) => x.id === d) && !pinned ? d : preset;
    if (start !== preset) setIdle(start);
    const f = q.get("finish");
    if (f && frameFor(start).finishes.some((x) => x.id === f)) setFinishes({ [start]: f });
    if (q.get("style") === "frameless") setStyle("frameless");
    const b = q.get("bg");
    if (b && BACKDROPS.some((x) => x.id === b)) setBackground(b);
  }, [preset, pinned]);

  const add = useCallback(
    async (files: Iterable<File>) => {
      const all = [...files];
      if (all.length === 0) return;
      const read = await Promise.allSettled(all.map(readShot));
      const good = read.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      const bad = read.flatMap((r) => (r.status === "rejected" ? [(r.reason as Error).message] : []));
      setMoved(true);
      if (pinned) for (const s of good) s.device = preset;
      setShots((old) => {
        if (good.length) setActive(old.length);
        return [...old, ...good];
      });
      setMessage(bad.join(" "));
    },
    [pinned, preset],
  );

  useEffect(() => {
    let depth = 0;
    const has = (e: DragEvent) => e.dataTransfer?.types.includes("Files");
    const enter = (e: DragEvent) => has(e) && (e.preventDefault(), depth++, setOver(true));
    const move = (e: DragEvent) => has(e) && e.preventDefault();
    const leave = (e: DragEvent) => has(e) && --depth <= 0 && ((depth = 0), setOver(false));
    const drop = (e: DragEvent) => {
      if (!has(e)) return;
      e.preventDefault();
      depth = 0;
      setOver(false);
      void add(e.dataTransfer!.files);
    };
    const paste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/"));
      if (files.length) void add(files);
    };
    addEventListener("dragenter", enter);
    addEventListener("dragover", move);
    addEventListener("dragleave", leave);
    addEventListener("drop", drop);
    addEventListener("paste", paste);
    return () => {
      removeEventListener("dragenter", enter);
      removeEventListener("dragover", move);
      removeEventListener("dragleave", leave);
      removeEventListener("drop", drop);
      removeEventListener("paste", paste);
    };
  }, [add]);

  const choose = (next: string) => {
    if (next === id) return;
    setMoved(true);
    setLeaving({ device, key: `${id}-${Date.now()}` });
    setTimeout(() => setLeaving(undefined), 320);
    if (shot) setShots((all) => all.map((s, i) => (i === active ? { ...s, device: next } : s)));
    else setIdle(next);
  };
  const step = (by: number) => {
    const at = everything.findIndex((d) => d.id === id);
    choose(everything[(at + by + everything.length) % everything.length]!.id);
  };

  const look = (d: Device): Look => ({ style, background, finish: finishes[d.id] ?? d.finishes[0]!.id });
  const placed = async (): Promise<(Placed & { name: string })[]> => {
    if (shots.length === 0) {
      const { width, height } = device.screen;
      return [{ image: await sampleImage(width, height), device, landscape: false, name: "sample" }];
    }
    return shots.map((s) => {
      const d = frameFor(s.device, s);
      return { image: s.image, device: d, landscape: turned(d, s), name: s.name };
    });
  };
  const run = async (label: string, work: () => Promise<void>) => {
    setBusy(label);
    setMessage("");
    try {
      await document.fonts.ready;
      await work();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  };
  const unique = (names: string[]) => {
    const seen = new Map<string, number>();
    return names.map((n) => {
      const c = seen.get(n) ?? 0;
      seen.set(n, c + 1);
      return c ? `${n}-${c + 1}` : n;
    });
  };

  const downloadPng = () =>
    run("png", async () => {
      const all = await placed();
      const names = unique(all.map((p) => p.name));
      const files: { name: string; blob: Blob }[] = [];
      for (const [i, p] of all.entries()) files.push({ name: `${names[i]}-${p.device.id}.png`, blob: await framedPng(p, look(p.device)) });
      if (files.length === 1) save(files[0]!.blob, files[0]!.name);
      else save(await zip(files), "openbezels.zip");
      setMessage(files.length === 1 ? `Saved ${files[0]!.name}.` : `Saved ${files.length} framed screenshots.`);
    });

  const downloadStores = () =>
    run("stores", async () => {
      const all = await placed();
      const names = unique(all.map((p) => p.name));
      const files: { name: string; blob: Blob }[] = [];
      const single = new Set<string>();
      for (const [i, p] of all.entries())
        for (const target of targetsFor(p.device)) {
          if (target.maxCount === 1) {
            if (single.has(target.id)) continue;
            single.add(target.id);
          }
          const blob = await storePng(p, target, look(p.device), title);
          files.push({ name: `${target.folder}/${names[i]}.${blob.type === "image/jpeg" ? "jpg" : "png"}`, blob });
        }
      save(await zip(files), "openbezels-store.zip");
      setMessage(`Saved ${files.length} store image${files.length === 1 ? "" : "s"}.`);
    });

  const targets = useMemo(() => {
    const list = new Map<string, StoreTarget>();
    for (const d of shots.length ? shots.map((s) => frameFor(s.device, s)) : [device]) for (const t of targetsFor(d)) list.set(t.id, t);
    return [...list.values()];
  }, [shots, device]);

  const share = async () => {
    const q = new URLSearchParams({ device: id, finish, ...(style === "frameless" && { style }), ...(background !== "transparent" && { bg: background }) });
    const url = `${location.origin}${location.pathname}?${q}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage(shots.length ? "Link copied. It carries the frame and colors, never your screenshot." : "Link copied.");
    } catch {
      setMessage(url);
    }
  };

  const frame = (d: Device, f: string, src: string, live: boolean) => {
    const s = live && landscape ? { width: d.screen.height, height: d.screen.width } : d.screen;
    const box = layout(d, { landscape: live && landscape, style });
    return (
      <DeviceFrame
        device={d.id}
        finish={f}
        src={src}
        width={shot && d.platform === "generic" ? shot.width : s.width}
        height={shot && d.platform === "generic" ? shot.height : s.height}
        {...(d.chrome && { url: "example.com" })}
        landscape={live && landscape}
        alt={live ? (shot ? `${shot.name}, framed in ${d.displayName}` : `A tide app framed in ${d.displayName}`) : ""}
        style={style}
        css={{ width: `min(100cqw, ${(box.width / box.height) * 100}cqh)` }}
        imgProps={{ className: "cover", draggable: false }}
      />
    );
  };

  const backdrop = BACKDROPS.find((b) => b.id === background)!;
  return (
    <div className="tool">
      <div className={`stage${over ? " over" : ""}`} style={{ background: backdrop.css }} data-dark={!["#f6e3da", "#ffc857", "#fb6f52,#ffc857"].includes(background) || undefined}>
        {leaving && (
          <div className="mount out" key={leaving.key} aria-hidden="true">
            {frame(leaving.device, finishes[leaving.device.id] ?? leaving.device.finishes[0]!.id, shot?.url ?? sampleUrl(leaving.device.screen.width, leaving.device.screen.height), false)}
          </div>
        )}
        <div className={`mount in${moved ? "" : " still"}`} key={`${id}-${shot?.key ?? "sample"}`}>
          {frame(device, finish, shot?.url ?? sampleUrl(device.screen.width, device.screen.height), true)}
        </div>
        <button type="button" className="step prev" onClick={() => step(-1)} aria-label="Previous frame">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
        </button>
        <button type="button" className="step next" onClick={() => step(1)} aria-label="Next frame">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" /></svg>
        </button>
        <button type="button" className="dropnote" onClick={() => input.current?.click()}>
          {over ? "Let go to frame it" : shot ? "Drop, paste or add more" : "Drop a screenshot, or choose one"}
        </button>
      </div>

      <div className="controls">
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-testid="file" onChange={(e) => (void add([...(e.target.files ?? [])]), (e.target.value = ""))} />
        <div className="row first">
          <button type="button" className="button" onClick={() => input.current?.click()}>
            Choose screenshots
          </button>
          <p className="private">Nothing is uploaded. Your screenshots never leave this browser.</p>
        </div>

        {shots.length > 1 && (
          <ul className="shots" aria-label="Your screenshots">
            {shots.map((s, i) => (
              <li key={s.key}>
                <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} aria-label={`${s.name}, ${frameFor(s.device, s).displayName}`}>
                  <img src={s.url} alt="" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="grid">
          <label className="field">
            <span>Frame</span>
            <select value={id} onChange={(e) => choose(e.target.value)} data-testid="device">
              <optgroup label="Devices">{devices.map((d) => <option key={d.id} value={d.id}>{d.displayName}</option>)}</optgroup>
              <optgroup label="Any screenshot">{generics.map((d) => <option key={d.id} value={d.id}>{d.displayName}</option>)}</optgroup>
            </select>
          </label>
          <label className="field">
            <span>Finish</span>
            <select value={finish} disabled={style === "frameless"} onChange={(e) => setFinishes({ ...finishes, [id]: e.target.value })} data-testid="finish">
              {device.finishes.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <fieldset className="field">
            <legend>Style</legend>
            <div className="segments">
              {(["device", "frameless"] as const).map((s) => (
                <label key={s}>
                  <input type="radio" name="style" checked={style === s} onChange={() => setStyle(s)} />
                  <span>{s === "device" ? "Device" : "Frameless"}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="field">
            <legend>Background</legend>
            <div className="swatches">
              {BACKDROPS.map((b) => (
                <label key={b.id} title={b.label}>
                  <input type="radio" name="background" checked={background === b.id} onChange={() => setBackground(b.id)} aria-label={b.label} />
                  <span className={b.id === "transparent" ? "clear" : ""} style={b.id === "transparent" ? undefined : { background: b.css }} />
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field wide">
            <span>Headline for store images (optional)</span>
            <input type="text" value={title} maxLength={90} placeholder="Know the tide before you go" onChange={(e) => setTitle(e.target.value)} />
          </label>
        </div>

        <div className="row actions">
          <button type="button" className="button" onClick={downloadPng} disabled={Boolean(busy)} data-testid="png">
            {busy === "png" ? "Drawing…" : shots.length > 1 ? `Download ${shots.length} PNGs` : "Download PNG"}
          </button>
          <button type="button" className="button second" onClick={downloadStores} disabled={Boolean(busy) || targets.length === 0} data-testid="stores">
            {busy === "stores" ? "Drawing…" : `All store sizes (${targets.length})`}
          </button>
          <button type="button" className="button quiet" onClick={() => save(new Blob([emptySvg(device, look(device))], { type: "image/svg+xml" }), `${id}.svg`)}>
            Empty frame SVG
          </button>
          <button type="button" className="button quiet" onClick={share}>
            Share
          </button>
        </div>
        <p className="status" role="status">
          {message || (shot ? `${shot.note}${cropped ? " It's cropped to fit this frame." : ""}` : targets.length ? `Store sizes: ${targets.map((t) => t.label).join(", ")}.` : "This frame has no store sizes of its own.")}
        </p>
      </div>
    </div>
  );
}
