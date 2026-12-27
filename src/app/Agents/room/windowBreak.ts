import { useEffect, useRef, useState } from "react";
import type { AgentId } from "../../data/agents";
import { SEATS, type Point } from "./layout";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const heading = (a: Point, b: Point) => Math.atan2(b.x - a.x, (b.y - a.y) / .62);
const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, (b.y - a.y) / .62);
const turn = (a: number, b: number, t: number) => a + Math.atan2(Math.sin(b-a), Math.cos(b-a)) * t;

export type Pose = {
  id: AgentId;
  x: number;
  y: number;
  scale: number;
  chair: number;
  rise: number;
  hands: number;
  yaw: number;
  look: number;
  tilt: number;
  swing: number;
  feet: Point[];
};

const lanes: Record<AgentId, [number, number][]> = {
  trading: [[447,476], [512,495], [562,460], [581,404], [586,330]],
  site: [[669,510], [632,532], [554,503], [556,441], [570,383], [532,319]],
  general: [[806,569], [773,593], [676,556], [559,497], [557,432], [573,373], [594,327]],
  x: [[947,622], [907,649], [802,618], [682,563], [556,501], [560,423], [580,374], [575,323]],
};

// Sample the aisle in floor coordinates. Arc length, rather than the number of
// control points, determines cadence. End every walk with both feet planted.
function route(id: AgentId) {
  const seat = SEATS[id];
  const start = { x: seat.x - 12, y: seat.y + 84 };
  const points = [start, ...lanes[id].map(([x,y]) => ({x,y}))];
  const samples = [{ ...start, d: 0 }];
  let total = 0;
  for (let i=0; i<points.length-1; i++) {
    const a = points[i-1] || points[i], b = points[i], c = points[i+1], d = points[i+2] || c;
    for (let k=1; k<=32; k++) {
      const t = k/32;
      const axis = (key: keyof Point) => {
        const m = (c[key]-a[key])/2, n = (d[key]-b[key])/2;
        return lerp(b[key], c[key], smooth(t)) + t*(1-t)*((1-t)*m-t*n);
      };
      const p = { x: axis("x"), y: axis("y") };
      total += dist(samples[samples.length-1], p);
      samples.push({ ...p, d: total });
    }
  }
  const steps = Math.round(total / 27);
  function sample(f: number) {
    const length = clamp(f)*total;
    const i = Math.max(1, samples.findIndex(p => p.d >= length));
    const a = samples[i-1], b = samples[i];
    const t = (length - a.d) / (b.d - a.d);
    return { x: lerp(a.x,b.x,t), y: lerp(a.y,b.y,t) };
  }
  // Take the tangent over two steps either side of each bend.
  const span = 2 / steps;
  const direction = (f: number) => heading(sample(f-span), sample(f+span));
  // The desk is the reference plane. Match the static cast at both ends.
  const depth = start.y - sample(1).y;
  const scaleAt = (y: number) => 1-.12*smooth((start.y-y)/depth);
  return { sample, direction, scaleAt, steps, duration: (steps+1)*.29 };
}

const routes = { trading: route("trading"), site: route("site"), general: route("general"), x: route("x") };
const riseTime = 2.08;
const pauseTime = 5.4;
export const seatedYaw = .72;
export const duration = (id: AgentId) => 2*(routes[id].duration + riseTime) + pauseTime;

export function windowPose(id: AgentId, time: number): Pose {
  const { sample, direction, scaleAt, steps, duration: walkTime } = routes[id];
  const left = duration(id)-time;
  const local = Math.min(time,left);
  const returning = left < time;
  const chair = smooth((local-.32)/1.06);
  const rise = smooth((local-.67)/.86);
  const hands = smooth(local/.54);
  const pull = smooth((local-.27)/.65);
  const walk = clamp((local-riseTime)/walkTime);
  const beat = walk*(steps+1);
  // Ease the half-strides at either end, leaving a uniform middle speed.
  const progress = (beat < 1 ? beat*beat/2 : beat > steps ?
    steps - (steps+1-beat)**2/2 : beat-.5) / steps;
  const p = sample(progress);
  const scale = scaleAt(p.y);
  const atLake = local-riseTime-walkTime;
  const watch = smooth((atLake+.3)/.95);
  // The return starts with a deliberate pivot, before the first stride.
  // Lead is measured in real time, even though the path runs in reverse.
  const yawAt = (t: number, offset = 0) => {
    const pivot = smooth((local+offset-.96)/1.12);
    const lake = returning ? smooth((atLake+offset)/1.36) : smooth((atLake+offset+.38)/.94);
    const travel = direction(t) + (returning ? Math.PI : 0);
    return turn(turn(seatedYaw,travel,pivot),Math.PI,lake);
  };
  const yaw = yawAt(progress);
  const anticipation = returning ? -.21 : .21;
  const ahead = yawAt(clamp(progress+anticipation/walkTime),anticipation);
  const lead = Math.atan2(Math.sin(ahead-yaw),Math.cos(ahead-yaw));
  const strength = smooth(beat)*smooth(steps+1-beat);
  const swing = Math.cos(beat*Math.PI)*strength;
  const sway = swing*1.4;
  const lift = Math.sin(beat*Math.PI)**2*strength;
  const breath = watch*Math.sin((time-riseTime-walkTime)*2.2);
  const x = p.x + 12 - 22*pull + 10*rise + 4*Math.sin(Math.PI*rise) + sway*Math.cos(yaw);
  const y = p.y - 84 + 15*pull - 20*rise + 89*(1-scale) - 1.65*lift + breath;
  const feet = [-1,1].map((side,i) => {
    // Each shoe remains fixed in world space while the other takes its step.
    const step = Math.floor((beat-i)/2)*2+i;
    const u = clamp(beat-step);
    const from = Math.max(0,step-1)/steps, to = Math.min(steps,step+1)/steps;
    const t = lerp(from,to,smooth(u));
    const foot = sample(t);
    // Shift weight from shoe to shoe during the two stationary turns.
    const pivot = returning ? (atLake > 0 ? atLake/1.36 : (riseTime-local)/1.12) : 0;
    const weight = Math.sin(Math.PI*clamp(pivot));
    const angle = yawAt(t,side*.17*weight);
    const height = Math.sin(Math.PI*u)*8 + 5*weight*Math.max(0,side*Math.cos(Math.PI*pivot));
    return {
      x: (foot.x-x)/scale + side*11*Math.cos(angle),
      y: (foot.y-y)/scale - side*7*Math.sin(angle) - height - 6,
    };
  });
  const gaze = watch * Math.sin(Math.PI*2*(time-riseTime-walkTime)/pauseTime)
    * (returning ? smooth((atLake-1.35)/.85) : 1);
  return { id,x,y,scale,chair,rise,hands,yaw,feet,swing: returning ? -swing : swing,
    look: yaw + .72*Math.tanh(lead/.72) + gaze*.46,
    tilt: (1-rise)*pull*5 + swing*.85 + gaze*2.4 - watch*2 + lead*3 };
}

const order: AgentId[] = ["trading", "site", "general", "x"];
// Seconds at the desks between one return and the next departure.
const rests = [24, 32, 22, 30];

export function useWindowBreak(paused: boolean) {
  const [pose,setPose] = useState<Pose | null>(null);
  const timer = useRef({ index: 0, time: -4.5 });
  useEffect(() => {
    if (paused) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const clock = timer.current;
      clock.time += Math.min(.06, Math.max(0, (now-last)/1000));
      last = now;
      const id = order[clock.index];
      if (clock.time >= duration(id)) {
        setPose(null);
        clock.time = -rests[clock.index];
        clock.index = (clock.index+1)%order.length;
      } else if (clock.time >= 0) {
        setPose(windowPose(id,clock.time));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused]);
  return pose;
}
