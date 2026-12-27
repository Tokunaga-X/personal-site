import { useEffect } from "react";

const EASING = "cubic-bezier(0.16, 1, 0.3, 1)";
const THRESHOLD = 0.08;

export function useReveal(language: string) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reveals = new Map<Element, Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (!entry.isIntersecting) {
            reveals.get(el)?.cancel();
            reveals.delete(el);
            return;
          }
          if (entry.intersectionRatio < THRESHOLD || reveals.has(el)) return;

          // Keep the slide from pushing a barely visible target out of the viewport.
          const offset = Math.min(14, entry.intersectionRect.height / 2);
          const animation = el.animate(
            [
              { opacity: 0.8, transform: `translateY(${offset}px)` },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 540, easing: EASING }
          );
          reveals.set(el, animation);
        });
      },
      { threshold: THRESHOLD }
    );

    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
      reveals.forEach((animation) => animation.cancel());
    };
  }, [language]);
}
