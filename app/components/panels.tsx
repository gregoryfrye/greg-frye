"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

/**
 * Work and Info open the same way: a short dropdown under the nav (the dropdown token, 324px), one
 * sideways row of previews over whatever page you're on. The URL hash is the state (#work, #info), so a
 * dropdown can be linked to and the back button closes it. Esc, a click outside, or the nav link again
 * closes it. The full story lives on the pages the previews link to.
 */
export type Panel = "work" | "info";
const PANELS: Panel[] = ["work", "info"];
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

export function Panels({ work, info }: { work: ReactNode; info: ReactNode }) {
  const panel = usePanel();
  // Keep the last dropdown mounted while it fades out.
  const [shown, setShown] = useState<Panel | null>(null);
  useEffect(() => {
    if (panel) setShown(panel);
  }, [panel]);

  // Esc closes. The page behind keeps scrolling: a dropdown is a preview, not a place.
  useEffect(() => {
    if (!panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [panel]);

  const label = shown === "info" ? "Info" : "Work";
  return (
    <div hidden={!panel && !shown}>
      {/* A click anywhere outside the dropdown closes it. */}
      <div aria-hidden="true" onClick={closePanel} className={`fixed inset-0 z-10 ${panel ? "" : "pointer-events-none"}`} />
      <div
        role="dialog"
        aria-label={label}
        data-panel-open={panel ? "" : undefined}
        onTransitionEnd={() => {
          if (!panel) setShown(null);
        }}
        className={`panel fixed inset-x-0 top-0 z-10 border-b border-border bg-canvas-home pt-masthead transition-opacity motion-normal ease-standard ${
          panel ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="mx-auto h-dropdown w-full max-w-wide px-gutter pb-gutter">
          <h2 className="sr-only">{label}</h2>
          <div hidden={shown !== "work"} className="h-full">
            {work}
          </div>
          <div hidden={shown !== "info"} className="h-full">
            {info}
          </div>
        </div>
      </div>
    </div>
  );
}
