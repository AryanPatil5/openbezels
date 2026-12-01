import { useMemo, useState } from "react";
import { squirclePath } from "openbezels/core";

/** Curvature along a corner that turns a quarter circle: up, hold, down. */
function comb(smoothing: number, size: number) {
  const ramp = smoothing / 2;
  const steps = 320;
  const k = (t: number) => (ramp === 0 ? 1 : Math.min(1, t / ramp, (1 - t) / ramp));
  const area = 1 - ramp;
  let angle = 0;
  let x = 0;
  let y = 0;
  const points = [{ x, y, angle, k: k(0) }];
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const turn = ((k(t) / area) * Math.PI) / 2 / steps;
    x += Math.cos(angle + turn / 2) / steps;
    y += Math.sin(angle + turn / 2) / steps;
    angle += turn;
    points.push({ x, y, angle, k: k((i + 1) / steps) / area });
  }
  const scale = (size * (1 - Math.SQRT1_2)) / points[steps / 2]!.y;
  return points.filter((_, i) => i % 8 === 0).map((p) => ({ ...p, x: p.x * scale, y: p.y * scale, extent: x * scale }));
}

export function Corner() {
  const [smoothing, setSmoothing] = useState(60);
  const s = smoothing / 100;
  const R = 300;
  const teeth = useMemo(() => comb(s, R), [s]);
  const start = 700 - teeth[0]!.extent;
  return (
    <div className="corner">
      <svg viewBox="0 0 820 760" preserveAspectRatio="xMidYMin slice" role="img" aria-label={`A corner with ${smoothing}% of its length spent easing in and out`}>
        <path d={squirclePath(40, 110, 660, 1400, R, s)} fill="var(--bg)" />
        {teeth.map((p, i) => {
          const nx = Math.sin(p.angle);
          const ny = -Math.cos(p.angle);
          const len = p.k * 62;
          const px = start + p.x;
          const py = 110 + p.y;
          return <path key={i} d={`M${px} ${py}l${nx * len} ${ny * len}`} stroke="var(--tooth)" strokeWidth="5" strokeLinecap="round" />;
        })}
      </svg>
      <label className="slider">
        <span>{smoothing === 0 ? "A plain rounded rectangle" : smoothing === 60 ? "What openbezels draws for an iPhone" : `${smoothing}% easing`}</span>
        <input type="range" min="0" max="100" step="5" value={smoothing} onChange={(e) => setSmoothing(Number(e.target.value))} aria-label="Corner easing" />
      </label>
    </div>
  );
}
