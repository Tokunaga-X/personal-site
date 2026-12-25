import type { AgentId } from "../../data/agents";

export const VIEW = { w: 1280, h: 720 };
export type Box = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };

// Body origins at keyboard height. The shared bench runs along the room's
// isometric x-axis. The gap between the two tables is the window aisle.
export const SEATS: Record<AgentId, Point> = {
  trading: { x: 409, y: 349 },
  site: { x: 650, y: 372 },
  general: { x: 790, y: 431 },
  x: { x: 930, y: 490 },
};

export const RACK_HITS: Record<"hostinger" | "tencent", Box> = {
  hostinger: { x: 992, y: 158, w: 118, h: 300 },
  tencent: { x: 1104, y: 196, w: 96, h: 268 },
};
