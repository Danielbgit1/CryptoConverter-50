import { useEffect } from "react";
import "../vendor/scrollcraft/scrollcraft.js";

declare global {
  interface Window {
    ScrollCraft: {
      mount: (root: HTMLElement) => { layout: () => void; destroy: () => void };
    };
  }
}

export function useScrollcraft() {
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;

    const scroll = window.ScrollCraft.mount(root);
    const observer = new ResizeObserver(scroll.layout);
    observer.observe(root);

    return () => {
      observer.disconnect();
      scroll.destroy();
    };
  }, []);
}
