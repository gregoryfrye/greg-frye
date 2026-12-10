"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * Work opens as a panel over whatever page you're on, from the nav. The URL hash is the state (#work),
 * so the panel can be linked to, the back button closes it, and it works the same on the homepage and on
 * case studies. Esc or the nav link again closes it. (Info is its own page now: /about.)
 */
export type Panel = "work";
const PANELS: Panel[] = ["work"];
const CHANGE = "panelchange";

function read(): Panel | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.slice(1);
  return (PANELS as string[]).includes(hash) ? (hash as Panel) : null;
}
function subscribe(callback: () => void) {
  addEventListener("hashchange", callback);
  addEventListener("popstate", callback);
  addEventListener(CHANGE, callback);
  return () => {
    removeEventListener("hashchange", callback);
    removeEventListener("popstate", callback);
    removeEventListener(CHANGE, callback);
  };
}

export function usePanel(): Panel | null {
  const pathname = usePathname(); // re-read after client navigation to another page
  const panel = useSyncExternalStore(subscribe, read, () => null);
  void pathname;
  return panel;
}

export function closePanel() {
  history.pushState(null, "", window.location.pathname + window.location.search);
  dispatchEvent(new Event(CHANGE));
}

export function Panels({ work }: { work: ReactNode }) {
  const panel = usePanel();
  // Keep the last panel mounted while it fades out.
  const [shown, setShown] = useState<Panel | null>(null);
  useEffect(() => {
    if (panel) setShown(panel);
  }, [panel]);

  // While a panel is open: the page behind doesn't scroll, and Esc closes.
  useEffect(() => {
    if (!panel) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      removeEventListener("keydown", onKey);
    };
  }, [panel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Work"
      data-panel-open={panel ? "" : undefined}
      hidden={!panel && !shown}
      onTransitionEnd={() => {
        if (!panel) setShown(null);
      }}
      className={`panel fixed inset-0 z-10 overflow-y-auto bg-canvas-home transition-opacity motion-normal ease-standard ${
        panel ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="mx-auto w-full max-w-wide px-gutter pt-40 pb-20">
        <h2 className="sr-only">Work</h2>
        <div hidden={shown !== "work"}>{work}</div>
      </div>
    </div>
  );
}
