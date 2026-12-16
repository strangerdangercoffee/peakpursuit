import type { Trek } from "@/data/treks/types";
import { num } from "@/lib/treks";
import { convertText } from "@/lib/unitsCore";

const FT_PER_M = 3.28084;

interface Props {
  trek: Trek;
  /** Highlights this day's dot (trek page itinerary + map). */
  activeDay?: number | null;
  /** Makes dots clickable. */
  onSelectDay?: (day: number) => void;
  /** Display units. Data stays metric. */
  units?: "metric" | "imperial";
}

/** Overnight altitude by day, drawn as inline SVG. */
export default function AltitudeChart({ trek: t, activeDay = null, onSelectDay, units = "metric" }: Props) {
  const days = t.itinerary || [];
  const k = units === "imperial" ? FT_PER_M : 1;
  const u = units === "imperial" ? " ft" : "m";
  const pts = days
    .filter((d): d is typeof d & { sleepAlt: number } => typeof d.sleepAlt === "number")
    .map((d) => ({ ...d, v: d.sleepAlt * k }));
  if (pts.length < 2 || days.length < 2) return null;

  const W = 800, H = 250, pl = 66, pr = 18, pt = 30, pb = 36;
  const maxV = (t.maxAlt || 0) * k;
  const sleepMax = Math.max(...pts.map((p) => p.v));
  const sleepMin = Math.min(...pts.map((p) => p.v));
  const top = Math.max(maxV, sleepMax);
  // Pick a round grid step that gives 3–7 lines in either unit.
  const span = top - sleepMin;
  const step = [250, 500, 1000, 2000, 2500, 5000, 10000].find((s) => span / s <= 6) ?? 10000;
  const lo = Math.max(0, Math.floor((sleepMin - step * 0.25) / step) * step);
  const hi = Math.ceil((top + step * 0.3) / step) * step;
  const n = days.length;
  const X = (day: number) => pl + ((day - 1) / (n - 1)) * (W - pl - pr);
  const Y = (a: number) => pt + (1 - (a - lo) / (hi - lo)) * (H - pt - pb);
  const lab = (v: number) => `${num(Math.round(v))}${u}`;

  const grid: number[] = [];
  for (let g = Math.ceil(lo / step) * step; g <= hi; g += step) grid.push(g);
  const every = Math.ceil(n / 14);
  const xLabels: number[] = [];
  for (let d = 1; d <= n; d++) if (d === 1 || d === n || d % every === 0) xLabels.push(d);

  const line = pts.map((p) => `${X(p.day).toFixed(1)},${Y(p.v).toFixed(1)}`).join(" ");
  const area = `${X(pts[0].day).toFixed(1)},${Y(lo).toFixed(1)} ${line} ${X(pts[pts.length - 1].day).toFixed(1)},${Y(lo).toFixed(1)}`;

  const showMaxLine = !!t.maxAlt && maxV > sleepMax + 60 * k;
  const peak = pts.find((p) => p.v === sleepMax)!;

  return (
    <svg
      className="alt-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Overnight altitude by day, from ${lab(sleepMin)} to ${lab(sleepMax)}`}
    >
      {grid.map((g) => (
        <g key={g}>
          <line className="alt-grid" x1={pl} x2={W - pr} y1={Y(g).toFixed(1)} y2={Y(g).toFixed(1)} />
          <text className="alt-axis" x={pl - 8} y={(Y(g) + 4).toFixed(1)} textAnchor="end">{lab(g)}</text>
        </g>
      ))}
      <polygon className="alt-area" points={area} />
      <polyline className="alt-line" points={line} />
      {showMaxLine ? (
        <>
          <line className="alt-max" x1={pl} x2={W - pr} y1={Y(maxV).toFixed(1)} y2={Y(maxV).toFixed(1)} />
          <text className="alt-max-label" x={W - pr} y={(Y(maxV) - 6).toFixed(1)} textAnchor="end">
            Highest point: {convertText(t.maxAltName || "", units)} {lab(maxV)}
          </text>
        </>
      ) : (
        <text
          className="alt-max-label"
          x={X(peak.day).toFixed(1)}
          y={(Y(sleepMax) - 10).toFixed(1)}
          textAnchor={peak.day > n * 0.7 ? "end" : "middle"}
        >
          Highest sleep: {lab(sleepMax)}
        </text>
      )}
      {activeDay != null && activeDay >= 1 && activeDay <= n && (
        <line className="alt-active-line" x1={X(activeDay).toFixed(1)} x2={X(activeDay).toFixed(1)} y1={pt} y2={H - pb} />
      )}
      {pts.map((p) => (
        <circle
          key={p.day}
          className={`alt-dot${p.day === activeDay ? " alt-dot-active" : ""}${onSelectDay ? " alt-dot-btn" : ""}`}
          cx={X(p.day).toFixed(1)}
          cy={Y(p.v).toFixed(1)}
          r={p.day === activeDay ? 6.5 : 3.6}
          onClick={onSelectDay ? () => onSelectDay(p.day) : undefined}
        >
          <title>{`Day ${p.day}: ${p.title} — sleep at ${lab(p.v)}`}</title>
        </circle>
      ))}
      {xLabels.map((d) => (
        <text key={d} className="alt-axis" x={X(d).toFixed(1)} y={H - 12} textAnchor="middle">Day {d}</text>
      ))}
    </svg>
  );
}
