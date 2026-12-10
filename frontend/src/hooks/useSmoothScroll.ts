import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "motion/react";

let activeLenis: Lenis | null = null;

export function useSmoothScroll(): void {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      syncTouch: false,
    });

    activeLenis = lenis;

    return () => {
      lenis.destroy();
      activeLenis = null;
    };
  }, [reduced]);
}

export function scrollToSection(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;

  if (activeLenis) {
    activeLenis.scrollTo(element, { duration: 1.1 });
    return;
  }

  element.scrollIntoView({ block: "start" });
}
