/** The sample screenshot: an original tide app, drawn to whatever size it's asked for. */

const C = { sea: "#0f4c5c", foam: "#e9f5f2", sand: "#f7efe2", ink: "#12303a", coral: "#fb6f52", sun: "#ffc857", mist: "#9fc7c4" };

const FONT = `font-family="Inter Variable, Inter, system-ui, sans-serif"`;

export function sampleScreen(w: number, h: number): string {
  const wide = w > h * 1.15;
  const tiny = Math.min(w, h) < 520;
  const u = tiny ? Math.min(w, h) / 38 : wide ? Math.min(h / 66, (w * 0.4) / 78) : w / Math.min(100, (w / h) * 100 + 48) / 1.06;
  const pad = (tiny ? 3 : 6) * u;
  const t = (x: number, y: number, size: number, text: string, more = "") =>
    `<text x="${x}" y="${y}" font-size="${size * u}" ${FONT} ${more}>${text}</text>`;
  const top = (tiny ? 6 : wide ? 7 : 16) * u;
  const heroH = tiny ? h : wide ? h : h * 0.52;
  const heroW = wide ? w * 0.6 : w;

  const wave = (base: number, amp: number, phase: number, color: string) => {
    let d = `M0 ${h}`;
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * heroW;
      d += `L${x.toFixed(1)} ${(base + Math.sin((i / 60) * Math.PI * 2.6 + phase) * amp).toFixed(1)}`;
    }
    return `<path d="${d}L${heroW} ${h}Z" fill="${color}"/>`;
  };

  const hero =
    `<rect width="${heroW}" height="${heroH}" fill="${C.sea}"/>` +
    `<circle cx="${heroW * (tiny ? 0.86 : 0.76)}" cy="${top + (tiny ? 3 : 9) * u}" r="${(tiny ? 3.2 : 7) * u}" fill="${C.sun}"/>` +
    `<g clip-path="url(#hero)">` +
    wave(heroH * 0.62, 3 * u, 0.4, "#1b6b78") +
    wave(heroH * 0.74, 2.6 * u, 2.1, "#2f8f92") +
    wave(heroH * 0.86, 2.2 * u, 3.6, C.mist) +
    `</g>` +
    t(pad, top + 4 * u, tiny ? 4 : 5, "Harlow Bay", `fill="${C.foam}" font-weight="500"`) +
    t(pad, top + (tiny ? 13 : 19) * u, tiny ? 8.5 : 13, "High", `fill="#fff" font-weight="700" letter-spacing="${-0.4 * u}"`) +
    t(pad, top + (tiny ? 21.5 : 32) * u, tiny ? 8.5 : 13, "at 4:12", `fill="#fff" font-weight="700" letter-spacing="${-0.4 * u}"`) +
    (tiny ? "" : t(pad, top + 40 * u, 5, "Rising, 3.1 m", `fill="${C.foam}" font-weight="500"`));

  let list = "";
  if (!tiny) {
    const x0 = wide ? heroW + pad : pad;
    const x1 = w - pad;
    const y0 = wide ? top + 4 * u : heroH + 11 * u;
    const rows: [string, string, string, string][] = [
      ["Low", "10:26 am", "0.6 m", C.mist],
      ["High", "4:12 pm", "3.1 m", C.coral],
      ["Low", "10:48 pm", "0.8 m", C.mist],
      ["High", "4:57 am", "3.3 m", C.sun],
      ["Low", "11:13 am", "0.5 m", C.mist],
      ["High", "5:31 pm", "3.0 m", C.coral],
    ];
    list += t(x0, y0, 6.4, "Today and tomorrow", `fill="${C.ink}" font-weight="700" letter-spacing="${-0.12 * u}"`);
    const step = 13 * u;
    rows.forEach(([name, time, height, color], i) => {
      const y = y0 + 5 * u + i * step;
      if (y + 11 * u > h - 2 * u) return;
      const width = (parseFloat(height) / 3.3) * 22 * u;
      list +=
        `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${11 * u}" rx="${3.2 * u}" fill="#fff"/>` +
        t(x0 + 4 * u, y + 7.1 * u, 4.8, name, `fill="${C.ink}" font-weight="600"`) +
        t(x0 + 18 * u, y + 7.1 * u, 4.8, time, `fill="${C.ink}" fill-opacity=".72"`) +
        (wide ? "" : `<rect x="${x1 - 19 * u - width * 0.55}" y="${y + 3.9 * u}" width="${width * 0.55}" height="${3.2 * u}" rx="${1.6 * u}" fill="${color}"/>`) +
        t(x1 - 4 * u, y + 7.1 * u, 4.8, height, `fill="${C.ink}" font-weight="600" text-anchor="end"`);
    });
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs><clipPath id="hero"><rect width="${heroW}" height="${heroH}"/></clipPath></defs>` +
    `<rect width="${w}" height="${h}" fill="${C.sand}"/>${hero}${list}</svg>`
  );
}

export const sampleUrl = (w: number, h: number) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sampleScreen(w, h))}`;
