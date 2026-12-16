import type { CSSProperties } from "react";

// Brand icon set: 24px grid, 1.6 stroke, round caps. Colour comes from currentColor.
const PATHS = {
  // gear
  jacket: "M9 3l-5 3v5l3 1v9h10v-9l3-1V6l-5-3M9 3c0 2 1.3 3 3 3s3-1 3-3M12 6v15",
  shell: "M5 14a7 7 0 0114 0H5zM12 7V5M12 14v4a1.8 1.8 0 003.6 0",
  gloves: "M8 21v-5l-3-3V8a1.2 1.2 0 012.4 0v3V5a1.2 1.2 0 012.4 0v5V4a1.2 1.2 0 012.4 0v6V6a1.2 1.2 0 012.4 0v9l-2 2v4H8z",
  baselayer: "M8 3l-5 4 2 3 3-1v12h8V9l3 1 2-3-5-4c0 2-1.5 3-4 3S8 5 8 3z",
  boots: "M6 3h6v7l6 3a2 2 0 012 2v3H5V3zM5 17h15M9 7h3",
  mountain: "M2 20l7-12 4 6 2-3 7 9H2zM9 8l1.6 2.6",
  socks: "M8 3h7v9l4 3a3 3 0 01-1.5 5.5c-2 .3-4-.5-5.5-2L8 13V3zM8 7h7",
  sleeping: "M3 8v8M3 14h18v-3a3 3 0 00-3-3H3M3 11h6M21 14v2M7 8a2.2 2.2 0 100-.01",
  snowflake: "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5",
  pack: "M8 6V5a4 4 0 018 0v1M6 8a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H7a1 1 0 01-1-1V8zM9 14h6v4H9z",
  duffel: "M3 10a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8zM8 8V6a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18",
  crampons: "M4 8h16M4 8l1 5h14l1-5M7 13v6M12 13v7M17 13v6M5 5h14",
  iceaxe: "M19 3l-3 1.5 1.5 1.5L15 8.4 8 15.4M4 21l5-5M17 4c-3 0-7 2-9 6l2.5 2.5C14 11.5 16 8 17 4z",
  helmet: "M4 15a8 8 0 0116 0v2H4v-2zM12 7v4M4 17h16",
  climber: "M12 5a2 2 0 100-.01M12 8v6l-3 6M12 14l3 6M12 9l-5 3M12 9l4-3 3-3",
  carabiner: "M9 4h6a5 5 0 015 5v0a5 5 0 01-5 5H9L5 20M9 4a5 5 0 00-5 5v0a5 5 0 005 5",
  thermometer: "M10 14.5V5a2 2 0 014 0v9.5a4 4 0 11-4 0zM12 9v8",
  glasses: "M2 10h20M5 10v3a3 3 0 006 0v-3M13 10v3a3 3 0 006 0v-3M11 11h2",
  poles: "M6 3v18M6 5l-1 3h2l-1-3M18 3v18M18 5l-1 3h2l-1-3M6 21l-1.5 0M18 21l1.5 0",
  headlamp: "M3 10c0-4 4-7 9-7s9 3 9 7M5 10h14v4H5zM12 14v7M9 21h6",
  battery: "M5 8h12a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1V9a1 1 0 011-1zM21 11v2M10 10l-2 3h3l-2 3",
  radio: "M4 9h16a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1v-9a1 1 0 011-1zM6 9l12-5M8 14h5M8 17h5M17 14.5a1.5 1.5 0 100-.01",
  // ui
  calendar: "M4 6h16v14H4V6zM4 10h16M8 3v4M16 3v4",
  pin: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.2 2.2 0 100-.01",
  chat: "M4 5h16v11H9l-5 4V5zM8 10h8",
  check: "M4 12.5l5 5L20 6.5",
  meal: "M3 12h18a9 9 0 01-18 0zM8 8c0-1.4 1-1.8 1-3.2M12 8c0-1.4 1-1.8 1-3.2M16 8c0-1.4 1-1.8 1-3.2",
  water: "M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z",
  checkcircle: "M12 3a9 9 0 100 18 9 9 0 000-18zM8 12.5l3 3 5-6",
  card: "M3 6h18v12H3V6zM3 10h18M7 15h4",
  bank: "M3 9l9-5 9 5H3zM5 9v8M9.5 9v8M14.5 9v8M19 9v8M3 20h18",
  lock: "M6 11h12v9H6v-9zM8.5 11V8a3.5 3.5 0 017 0v3M12 15v2",
  undo: "M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-3",
  mail: "M3 5h18v14H3V5zM3 6l9 7 9-7",
  receipt: "M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21V3zM9 8h6M9 12h6",
  cart: "M3 4h3l2 11h10l2-8H7M10 20a1 1 0 100-.01M17 20a1 1 0 100-.01",
  plane: "M21 4L3 11l6 2.5L11.5 20l2.5-5 5-3.5L21 4zM9 13.5l12-9.5",
  pill: "M10.5 3.5a4.6 4.6 0 016.5 6.5L10 17a4.6 4.6 0 01-6.5-6.5l7-7zM7 7l6.5 6.5",
  temple: "M12 3l1 3h-2l1-3zM8 9a4 4 0 018 0v0H8zM4 21v-8h16v8M4 21h16M10 21v-4h4v4",
  plus: "M12 5v14M5 12h14",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.9L12 3.5z",
  team: "M9 11a3.2 3.2 0 100-6.4A3.2 3.2 0 009 11zM3 20a6 6 0 0112 0M16 5.5a3 3 0 010 5.6M18 20a5.5 5.5 0 00-3-5",
  settings: "M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1",
  warning: "M12 4l9 16H3L12 4zM12 10v4M12 17v.01",
  info: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.01",
  close: "M6 6l12 12M18 6L6 18",
  // browsing
  search: "M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20",
  chevron: "M6 9l6 6 6-6",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  spinner: "M12 3a9 9 0 109 9",
} as const;

export type IconName = keyof typeof PATHS;

export function isIconName(name: string): name is IconName {
  return name in PATHS;
}

interface IconProps {
  name: IconName;
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  filled?: boolean;
}

export default function Icon({ name, size = "1em", className, style, filled }: IconProps) {
  return (
    <svg
      className={`icon-svg${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Stars({ count = 5 }: { count?: number }) {
  return (
    <span className="stars" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }, (_, i) => (
        <Icon key={i} name="star" size="1.05rem" filled />
      ))}
    </span>
  );
}
