/** Positions in the 1280×720 room bitmap, measured on the empty room and chair positions. */

export const VIEW = { w: 1280, h: 720 };

export type Box = { x: number; y: number; w: number; h: number };

/** Hover/click targets, sized to each seated bot and its chair so the name tag sits right below the chair base. */
export const SEATS = {
  site: { id: "site" as const, x: 356, y: 268, w: 94, h: 176 },
  general: { id: "general" as const, x: 528, y: 300, w: 96, h: 180 },
  x: { id: "x" as const, x: 700, y: 344, w: 90, h: 168 },
  trading: { id: "trading" as const, x: 844, y: 388, w: 92, h: 180 },
};

// Local y-coordinate of the keys, shared by seated sprites and empty desks.
export const KEY_Y = { site: 78, general: 81, x: 63, trading: 75 };

export const RACK_HITS: Record<"hostinger" | "tencent", Box> = {
  hostinger: { x: 992, y: 158, w: 118, h: 300 },
  tencent: { x: 1104, y: 196, w: 96, h: 268 },
};

/**
 * Foreground chair backrest + front armrest cutouts, extracted pixel-exact from
 * the 2560×1440 room bitmaps (public/studio/room/desk-*-*.webp). Drawn above
 * the cast so each bot is cradled inside its office chair while breathing,
 * typing, leaning, or hopping.
 */
export const DESKS: Partial<Record<"site" | "general" | "x" | "trading", Box>> = {
  site: { x: 354, y: 324, w: 90, h: 126 },
  general: { x: 526, y: 358, w: 90, h: 126 },
  x: { x: 698, y: 390, w: 90, h: 126 },
  trading: { x: 842, y: 445, w: 90, h: 126 },
};
