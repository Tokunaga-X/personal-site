import { useEffect, useRef, useState, type RefObject } from "react";
import { AGENT_IDS, type AgentId, type AgentState } from "../../data/agents";
import { SEATS } from "./layout";

type Action = "work" | "push" | "rise" | "exit" | "approach" | "talk" | "return" | "enter" | "lower" | "settle";

export type Pose = {
  dx: number;
  dy: number;
  duration: number;
  away: boolean;
  left: boolean;
  action: Action;
  state: AgentState;
};

// The second colleague follows a beat later. Each move keeps its own duration
// even when the other bot changes action midway through a CSS transition.
const steps: [Action, number][] = [
  ["push", 520], ["rise", 660], ["exit", 1050], ["approach", 950],
  ["talk", 4400], ["return", 950], ["enter", 1050], ["lower", 660], ["settle", 520],
];
const meetings = [[525, 565], [639, 585], [795, 630]] as const;
const stagger = 420;
const events = [{ delay: 44000, first: -1, second: -1 }];
steps.forEach(([, duration], index) => {
  events.push({ delay: stagger, first: index, second: index - 1 });
  events.push({ delay: duration - stagger, first: index, second: index });
});
events.push({ delay: stagger, first: -1, second: steps.length - 1 });

export function routine(tick: number) {
  const event = events[tick % events.length];
  const pair = Math.floor(tick / events.length) % meetings.length;
  const [x, y] = meetings[pair];
  const positions = {} as Record<AgentId, Pose>;
  AGENT_IDS.forEach((id, i) => {
    const seat = SEATS[id];
    const right = i === pair + 1;
    const index = right ? event.second : i === pair ? event.first : -1;
    const [action, duration] = steps[index] ?? ["work", 0];
    const meetingDx = x + (right ? 75 : -75) - seat.x - seat.w / 2;
    const exitDx = pair === 0 ? 24 : right ? (pair === 2 ? 0 : -12) : -24;
    const meeting = action === "approach" || action === "talk";
    const aisle = action === "exit" || action === "return";
    const away = meeting || aisle || action === "enter";
    positions[id] = {
      dx: meeting ? meetingDx : aisle ? exitDx : 0,
      dy: meeting ? y - seat.y - 142 : aisle ? 78 : 0,
      duration: away && action !== "talk" ? duration : 0,
      away,
      action,
      left: (action === "exit" && exitDx < 0) || (action === "approach" && meetingDx < exitDx)
        || (action === "talk" && right) || (action === "return" && meetingDx > exitDx)
        || (action === "enter" && exitDx > 0),
      state: action === "work" ? "working" : action === "talk" ? "chatting" : "idle",
    };
  });
  return positions;
}
export function useRoutine(stage: RefObject<HTMLDivElement>, fixed: boolean) {
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(true);
  const remaining = useRef<number | null>(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      setPaused(document.hidden || !visible || motion.matches);
      if (motion.matches) {
        remaining.current = null;
        setTick(0);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    if (stage.current) observer.observe(stage.current);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [stage]);

  useEffect(() => {
    if (paused || fixed) return;
    const phase = tick % events.length;
    const jitter = phase === 0 ? Math.random() * 18000 : 0;
    const delay = remaining.current ?? events[phase].delay + jitter;
    const end = performance.now() + delay;
    let completed = false;
    const timer = window.setTimeout(() => {
      completed = true;
      remaining.current = null;
      setTick(t => t + 1);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      if (!completed && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        remaining.current = Math.max(0, end - performance.now());
      }
    };
  }, [paused, fixed, tick]);

  // CSS animation-play-state doesn't affect the buttons' walking transitions.
  useEffect(() => {
    for (const animation of stage.current?.getAnimations({ subtree: true }) ?? []) {
      if (!(animation instanceof CSSTransition)) continue;
      if (paused) animation.pause();
      else if (animation.playState === "paused") animation.play();
    }
  }, [paused, stage]);

  return { positions: routine(tick), paused };
}
