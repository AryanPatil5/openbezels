/** An original, text-free app screen at any size. Asymmetric so a flip or a wrong turn shows. */
export function sampleScreen(w: number, h: number): string {
  const u = Math.min(w, h) / 100;
  const pad = 7 * u;
  const cols = w > h ? 3 : 2;
  const gap = 4 * u;
  const cell = (w - 2 * pad - gap * (cols - 1)) / cols;
  const tints = ["#f4c95d", "#e76f51", "#2a9d8f", "#4361ee", "#b5179e", "#90be6d"];
  const top = 78 * u;
  let tiles = "";
  for (let y = top, i = 0; y < h; y += cell * 1.15 + gap)
    for (let c = 0; c < cols; c++, i++) {
      const x = pad + c * (cell + gap);
      tiles +=
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell * 1.15}" rx="${5 * u}" fill="#fff"/>` +
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell * 0.78}" rx="${5 * u}" fill="${tints[i % tints.length]}"/>` +
        `<rect x="${x + 4 * u}" y="${y + cell * 0.86}" width="${cell * 0.55}" height="${3.4 * u}" rx="${1.7 * u}" fill="#23262e"/>` +
        `<rect x="${x + 4 * u}" y="${y + cell * 0.99}" width="${cell * 0.35}" height="${2.8 * u}" rx="${1.4 * u}" fill="#b9bec8"/>`;
    }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7cfa"/><stop offset="1" stop-color="#8fd3f4"/></linearGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="#eef0f5"/>` +
    `<rect width="${w}" height="${68 * u}" fill="url(#g)"/>` +
    `<rect x="${pad}" y="${30 * u}" width="${46 * u}" height="${7 * u}" rx="${3.5 * u}" fill="#fff"/>` +
    `<rect x="${pad}" y="${41 * u}" width="${30 * u}" height="${4 * u}" rx="${2 * u}" fill="#fff" fill-opacity=".7"/>` +
    `<circle cx="${w - pad - 6 * u}" cy="${35 * u}" r="${6 * u}" fill="#fff" fill-opacity=".9"/>` +
    tiles +
    `</svg>`
  );
}
