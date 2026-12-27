import { useEffect } from "react";
import { subscribePageScroll } from "./pageScroll";

/** Ease discrete wheel notches. Leave precise scrolling, zoom, nested lists
 * and keyboard/anchor navigation to the browser. */
function easeWheel() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let target = 0;
  let position = 0;
  let lastTime = 0;
  let preciseUntil = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function tick(now: number) {
    if (Math.abs(window.scrollY - position) > 1 || reduced.matches) return cancel();
    // Use elapsed time rather than a frame count, including after a dropped frame.
    const dt = Math.max(1, now - lastTime);
    lastTime = now;
    position += (target - position) * (1 - Math.exp(-dt / 68));
    if (Math.abs(target - position) < .8) position = target;
    window.scrollTo({ top: position, behavior: "instant" });
    frame = position === target ? 0 : requestAnimationFrame(tick);
  }

  function wheel(e: WheelEvent) {
    const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE;
    const dy = lines ? e.deltaY * 32 : e.deltaY;
    // At fractional display scaling a wheel notch can be fractional in CSS
    // pixels. Keep a touchpad fling native even as its deltas grow larger.
    const pixels = dy * devicePixelRatio;
    if (!lines && (Math.abs(dy) < 48 || e.deltaX ||
        (!Number.isInteger(dy) && Math.abs(pixels - Math.round(pixels)) > .001))) {
      preciseUntil = e.timeStamp + 160;
    }
    if (reduced.matches || e.defaultPrevented || !e.cancelable ||
        e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.deltaX ||
        (!lines && (e.deltaMode !== 0 || e.timeStamp < preciseUntil)) ||
        document.body.style.overflow === "hidden" ||
        (e.target instanceof Element && e.target.closest('[role="dialog"], textarea, select, [contenteditable]'))) {
      return cancel();
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (!frame || Math.sign(target - position) !== Math.sign(dy)) {
      target = position = window.scrollY;
    }
    e.preventDefault();
    target = Math.max(0, Math.min(max, target + dy));
    if (!frame) {
      lastTime = performance.now() - 6;
      frame = requestAnimationFrame(tick);
    }
  }

  const interrupts = ["pointerdown", "touchstart", "keydown", "hashchange", "resize"];
  window.addEventListener("wheel", wheel, { passive: false });
  interrupts.forEach(event => window.addEventListener(event, cancel, { passive: true }));
  return () => {
    cancel();
    window.removeEventListener("wheel", wheel);
    interrupts.forEach(event => window.removeEventListener(event, cancel));
  };
}

export function useScrollScenes() {
  useEffect(() => {
    const hero = document.getElementById("hero");
    const stage = hero?.querySelector<HTMLElement>(".hero-scene");
    if (!hero || !stage) return;
    const stopWheel = easeWheel();
    const native = CSS.supports("animation-timeline: view()");
    const chapters = Array.from(document.querySelectorAll<HTMLElement>(".manifesto, .agents-intro, .poster-reel"));
    const unsubscribe = subscribePageScroll(({ y, heroHeight, viewport }) => {
      stage.classList.toggle("is-cue-done", y > 8);
      if (native) return;
      // Older browsers scrub the same paused keyframes via a negative delay.
      const boxes = chapters.map(chapter => chapter.getBoundingClientRect());
      const travel = heroHeight - stage.offsetHeight;
      if (travel > 0) stage.style.setProperty("--seek", String(Math.min(1, y / travel)));
      boxes.forEach((box, i) => {
        const progress = (viewport - box.top) / (viewport + box.height);
        chapters[i].style.setProperty("--seek", String(Math.max(0, Math.min(1, progress))));
      });
    });
    return () => {
      unsubscribe();
      stopWheel();
    };
  }, []);
}
