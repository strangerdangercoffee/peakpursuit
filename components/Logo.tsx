// Peak Pursuit brand logo (Sky + Marigold). See docs/brand/BRAND_GUIDE.md.
// The "A" is Ama Dablam with a string of prayer flags as its crossbar.

import { useId } from "react";

/** Ama Dablam outline in the mark's 100 x 88 box (also used by the packing-list PDF). */
export const MOUNTAIN =
  "0,88 8,67.6 14,65 21.2,59.8 27.2,54.6 32,49.4 35.6,41.6 39.2,31.2 42.8,20.8 45.2,11.7 47.6,5.2 50,0 53.6,7.8 57.2,18.2 60.8,28.6 64.4,39 68,46.8 71.6,52 74,50.7 77.6,59.8 81.2,70.2 100,88";

export const BRAND = {
  sky: "#6CB4EE",
  denim: "#1E5C96",
  marigold: "#FFC85C",
  deepMarigold: "#8A5200",
};

type MarkProps = {
  /** Width as a number (px) or any CSS length, e.g. "0.97em". Height follows. */
  size?: number | string;
  mountain?: string;
  label?: string;
};

/** The mountain-and-prayer-flags symbol. */
export function LogoMark({ size = 40, mountain = BRAND.sky, label }: MarkProps) {
  const width = typeof size === "number" ? `${size}px` : size;
  // The string is drawn longer than the slopes. Clip it to the mountain (including
  // the outline stroke) so both ends meet the silhouette.
  const maskId = `pp-mtn-${useId().replace(/:/g, "")}`;
  return (
    <svg
      viewBox="-2 -2 104 92"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: "block", flexShrink: 0, width, height: "auto", aspectRatio: "104 / 92" }}
    >
      <defs>
        <mask id={maskId} maskContentUnits="userSpaceOnUse">
          <polygon points={MOUNTAIN} fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        </mask>
      </defs>
      <polygon points={MOUNTAIN} fill={mountain} stroke={mountain} strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 51 Q50 61 76 51" fill="none" stroke="#FFFFFF" strokeWidth="1.6" mask={`url(#${maskId})`} />
      <rect x="28.5" y="53" width="6" height="8.5" fill={BRAND.denim} stroke="#FFFFFF" strokeWidth="0.9" />
      <rect x="37.7" y="55.2" width="6" height="8.5" fill="#FFF8EE" />
      <rect x="47" y="56" width="6" height="8.5" fill="#C8402F" stroke="#FFFFFF" strokeWidth="0.9" />
      <rect x="56.3" y="55.2" width="6" height="8.5" fill="#2E7D4F" stroke="#FFFFFF" strokeWidth="0.9" />
      <rect x="65.5" y="53" width="6" height="8.5" fill="#F2A922" stroke="#FFFFFF" strokeWidth="0.9" />
    </svg>
  );
}

type LogoProps = {
  /** "simple" = symbol + "Peak Pursuit"; "signature" = PE▲K / PURSUIT. */
  variant?: "simple" | "signature";
  /** Text colour: "light" for dark backgrounds, "dark" for light backgrounds. */
  tone?: "light" | "dark";
  /** Letter size as a number (px) or any CSS length, e.g. "clamp(3rem, 8vw, 6rem)". */
  size?: number | string;
};

export default function Logo({ variant = "simple", tone = "light", size = 28 }: LogoProps) {
  const ink = tone === "light" ? "#FFFFFF" : BRAND.denim;
  const fontSize = typeof size === "number" ? `${size}px` : size;

  if (variant === "signature") {
    return (
      <span className="pp-logo pp-logo-signature" style={{ color: ink, fontSize }}>
        <span className="sr-only">Peak Pursuit</span>
        <span className="pp-logo-word" aria-hidden="true">
          <span>PE</span>
          <LogoMark size="0.97em" />
          <span>K</span>
        </span>
        <span className="pp-logo-sub" aria-hidden="true">
          PURSUIT
        </span>
      </span>
    );
  }

  return (
    <span className="pp-logo pp-logo-simple" style={{ color: ink, fontSize }}>
      <LogoMark size="1.35em" />
      <span className="pp-logo-name">Peak Pursuit</span>
    </span>
  );
}
