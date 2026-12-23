import { useEffect, useRef, type RefObject } from "react";
import { VIEW } from "./layout";
import { drawBirds, drawPagoda } from "./lakeScenery";

// All coordinates use the same 1280 × 720 view as the office. Only these
// two panes contain open water. Keep the mullion and both banks in front.
const lake = { x: 374, y: 186, w: 364, h: 94 };
const scene = { x: lake.x, y: 76, w: 560, h: 204 };
const panes = `
  M375 223 L436 220 510 220 495 215 520 207 546 205
  V271 L531 273 523 265 518 260 507 260 498 268 489 258 480 259
  471 266 461 254 457 256 449 245 442 250 436 254 425 249 421 245
  409 242 404 232 396 227 386 232 375 225 Z
  M562 204 L589 204 604 199 600 195 626 190 628 187 647 187 637 191
  656 195 648 199 678 202 700 203 734 202 726 212 715 210 706 215
  702 221 704 228 693 222 684 230 673 229 661 236 647 232 639 238
  630 250 620 250 610 257 601 260 593 270 582 272 576 271 562 276 Z
`;
const fleet = [
  // x/y mark the waterline in the original. Each route starts and ends under trees.
  { x: 587, y: 216, w: 16, h: 6, from: 454, to: 748, seconds: 169, slope: .035, bend: .00012 },
  { x: 582, y: 237, w: 26, h: 9, from: 697, to: 356, seconds: 119, slope: .053, bend: .00032 },
  { x: 519, y: 244, w: 31, h: 10, from: 382, to: 661, seconds: 89, slope: .021, bend: .0008 },
];
type Boat = typeof fleet[number];
type Context = CanvasRenderingContext2D;
const resolution = 2;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function buffer(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w * resolution;
  canvas.height = h * resolution;
  return canvas;
}

// Sample the loaded day/night artwork once, at its actual srcset resolution.
// Interpolate between the two ends of each scanline to recover the water
// under the painted boat. Keep the original hull and reflection separately.
function separateBoat(photo: HTMLImageElement, boat: Boat, dark: boolean) {
  const { x, y, w, h } = boat;
  const water = buffer(w, h * 2);
  const sprite = buffer(w, h * 2);
  const ctx = water.getContext("2d");
  const ink = sprite.getContext("2d");
  if (!ctx || !ink) return null;

  const width = water.width;
  // With srcset, naturalWidth is density-corrected. Use destination coordinates
  // so that the browser maps either source to exactly the same room geometry.
  ctx.drawImage(photo, (w / 2 - x) * resolution, (h - y) * resolution,
    VIEW.w * resolution, VIEW.h * resolution);
  const surface = ctx.getImageData(0, 0, width, water.height);
  const vessel = ink.createImageData(width, water.height);
  const pixels = surface.data;
  for (let row = 0; row < water.height; row++) {
    const left = row * width * 4;
    const right = left + (width - 1) * 4;
    pixels[left + 3] = pixels[right + 3] = 0;
    for (let col = 1; col < width - 1; col++) {
      const i = left + col * 4;
      const u = col / (width - 1);
      let contrast = 0;
      for (let c = 0; c < 3; c++) {
        const background = pixels[left + c] * (1 - u) + pixels[right + c] * u;
        contrast = Math.max(contrast, background - pixels[i + c]);
        vessel.data[i + c] = pixels[i + c];
        pixels[i + c] = background;
      }
      const edge = Math.min(col, width - 1 - col, row, water.height - 1 - row);
      pixels[i + 3] = 255 * clamp(edge / 4);
      // Estimate coverage from the dark silhouette and remove the original
      // water tint from translucent pixels before they travel across the lake.
      const alpha = clamp((contrast - 3) / (dark ? 17 : 42));
      vessel.data[i + 3] = pixels[i + 3] * alpha;
      if (alpha > 0 && alpha < 1) {
        for (let c = 0; c < 3; c++) {
          const tint = pixels[i + c];
          vessel.data[i + c] = tint + (vessel.data[i + c] - tint) / alpha;
        }
      }
    }
  }
  ctx.putImageData(surface, 0, 0);
  ink.putImageData(vessel, 0, 0);
  return { water, sprite };
}

function drawBoat(ctx: Context, boat: Boat, sprite: HTMLCanvasElement, time: number, dark: boolean) {
  const { x, w, h, from, to, seconds } = boat;
  // The westbound boat coasts near the middle pane, so the two nearest
  // boats don't both disappear behind the window frame on arrival.
  const cycle = time / seconds;
  const drift = from > to ? .096 * Math.sin(2 * Math.PI * cycle) : 0;
  const progress = ((x - from) / (to - from) + cycle - drift) % 1;
  const dx = from + (to - from) * progress - x;
  const y = boat.y + dx * (boat.slope + dx * boat.bend);
  const phase = x + time * (2.6 - w * .025);
  const swell = Math.sin(phase) + .42 * Math.sin(phase * 1.63);
  const stern = Math.sign(from - to);
  ctx.save();
  ctx.translate(x + dx, y + swell * h * .038);

  // The wake fans out behind the moving stern and dissipates with distance.
  ctx.save();
  ctx.scale(stern * w / 30, w / 30);
  const foam = ctx.createLinearGradient(7, 0, 37, 0);
  foam.addColorStop(0, dark ? "#bac3ec55" : "#f1fdff9c");
  foam.addColorStop(1, dark ? "#bac3ec00" : "#f1fdff00");
  ctx.strokeStyle = foam;
  ctx.lineWidth = .8;
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(8, 0);
    ctx.bezierCurveTo(16, side * 3, 24, side * 2, 37, side * (5 + .7 * Math.sin(phase)));
  }
  ctx.stroke();
  ctx.restore();

  // Keep hull and reflection on one sampling grid. Resampling one-pixel
  // strips separately opens bright seams as the boat rolls past a pixel.
  ctx.rotate(.017 * Math.cos(phase));
  ctx.drawImage(sprite, -w / 2, -h, w, 2 * h);
  ctx.fillStyle = dark ? "#8589b62e" : "#e0f4fc42";
  for (let i = 0; i < 3; i++) {
    const wave = Math.sin(phase + i * 2.4);
    ctx.beginPath();
    ctx.ellipse(w * .18 * wave, h * (.18 + .16 * i), w * (.2 + .09 * wave), .35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (dark && w > 20) {
    ctx.fillStyle = "#ffce80";
    ctx.shadowColor = "#ffae53";
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(stern * 5, -3.7, .72, 0, 2 * Math.PI);
    ctx.fill();
    for (let i = 1; i < 6; i++) {
      const glint = Math.sin(phase + i * 2.4);
      ctx.globalAlpha = (.38 + .14 * glint) * (1 - i / 6);
      ctx.beginPath();
      ctx.ellipse(stern * 5 + glint, i * 1.25, 1.2 + .6 * glint, .4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Fixed, non-repeating spacing prevents random sparkle between frames.
// Distant crests are shorter and closer together than those near the sill.
const ripples = Array.from({ length: 260 }, (_, i) => {
  const depth = ((i * .61803399) % 1) ** 1.25;
  const x = lake.x + ((i * 127.31) % lake.w);
  return {
    x,
    sun: Math.exp(-(((x - 616) / 51) ** 2)),
    y: lake.y + depth * lake.h,
    length: (4 + (i * 7.79) % 13) * (.48 + depth),
    speed: .85 + (i * .137) % .86,
    phase: i * 2.4,
    depth,
  };
});

function drawRipples(ctx: Context, time: number, dark: boolean) {
  ctx.save();
  for (const r of ripples) {
    const phase = time * r.speed + r.phase;
    const crest = .5 + .5 * Math.sin(phase);
    const x = r.x + 5 * Math.sin(phase * .57);
    const y = r.y - (.7 + r.depth * 1.5) * Math.cos(phase);
    const width = r.length * (.35 + .65 * crest);
    ctx.globalAlpha = (.04 + .13 * crest) * crest;
    ctx.fillStyle = dark ? "#11142e" : "#467697";
    ctx.beginPath();
    ctx.ellipse(x, y + .8, width, .38 + r.depth * .34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark ? "#efb8bd" : "#f5ffff";
    ctx.globalAlpha = (.17 + .24 * r.sun) * crest ** 3 * (dark ? .43 : 1);
    ctx.beginPath();
    ctx.ellipse(x, y, width * .85, .28 + r.depth * .28, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

type Props = { photo: RefObject<HTMLImageElement>; dark: boolean; paused: boolean };

export default function WestLake({ photo, dark, paused }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const image = photo.current;
    const ctx = canvas.current?.getContext("2d");
    if (!image || !ctx || paused) return;
    let frame = 0;
    const mask = new Path2D(panes);
    const start = () => {
      cancelAnimationFrame(frame);
      if (!image.naturalWidth || !image.currentSrc.includes(dark ? "room-dark" : "room-light")) return;
      const layers = fleet.map(boat => separateBoat(image, boat, dark));
      let previous = 0;
      const render = (now: number) => {
        frame = requestAnimationFrame(render);
        // Allow for sub-millisecond jitter at 60 and 120 Hz.
        if (now - previous < 1000 / 30 - .5) return;
        if (previous) elapsed.current += Math.min(now - previous, 100) / 1000;
        previous = now;
        ctx.setTransform(resolution, 0, 0, resolution, -scene.x * resolution, -scene.y * resolution);
        ctx.clearRect(scene.x, scene.y, scene.w, scene.h);
        if (!dark) drawBirds(ctx, elapsed.current);
        drawPagoda(ctx, elapsed.current, dark);
        ctx.save();
        ctx.clip(mask);
        layers.forEach((layer, i) => {
          const { x, y, w, h } = fleet[i];
          if (layer) ctx.drawImage(layer.water, x - w / 2, y - h, w, 2 * h);
        });
        drawRipples(ctx, elapsed.current, dark);
        layers.forEach((layer, i) => {
          if (layer) drawBoat(ctx, fleet[i], layer.sprite, elapsed.current, dark);
        });
        ctx.restore();
      };
      frame = requestAnimationFrame(render);
    };
    image.addEventListener("load", start);
    if (image.complete) start();
    return () => {
      image.removeEventListener("load", start);
      cancelAnimationFrame(frame);
    };
  }, [photo, dark, paused]);

  return (
    <canvas key={String(dark)} ref={canvas} aria-hidden="true" width={scene.w * resolution} height={scene.h * resolution}
      style={{
        position: "absolute", pointerEvents: "none",
        left: `${scene.x / VIEW.w * 100}%`, top: `${scene.y / VIEW.h * 100}%`,
        width: `${scene.w / VIEW.w * 100}%`, height: `${scene.h / VIEW.h * 100}%`,
      }} />
  );
}
