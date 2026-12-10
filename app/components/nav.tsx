"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { closePanel, usePanel, type Panel } from "@/app/components/panels";

/**
 * Work opens its panel over the current page (see panels.tsx) and reads "Close" while open. Info goes to
 * the About page, in ink while you're on it. The name in the middle goes home and closes the panel.
 */
export function Nav() {
  const panel = usePanel();
  const pathname = usePathname();
  const toggle = (name: Panel) => (event: React.MouseEvent) => {
    if (panel === name) {
      event.preventDefault();
      closePanel();
    }
  };
  const link = (name: Panel) =>
    `whitespace-nowrap type-label no-underline hover:text-ink ${panel === name ? "text-ink" : "text-muted"}`;

  return (
    <nav className="fixed inset-x-0 top-0 z-20 bg-canvas/85 py-nav backdrop-blur-sm">
      <div className="mx-auto grid max-w-wide grid-cols-3 items-center gap-gutter px-gutter">
        <a href="#work" aria-expanded={panel === "work"} onClick={toggle("work")} className={`col-start-1 justify-self-start ${link("work")}`}>
          {panel === "work" ? "Close" : "Work"}
        </a>
        <Link
          href="/"
          onClick={() => panel && closePanel()}
          className="col-start-2 justify-self-center whitespace-nowrap type-label text-ink no-underline"
        >
          Greg Frye
        </Link>
        <Link
          href="/about"
          onClick={() => panel && closePanel()}
          aria-current={pathname === "/about" ? "page" : undefined}
          className={`col-start-3 justify-self-end whitespace-nowrap type-label no-underline hover:text-ink ${pathname === "/about" ? "text-ink" : "text-muted"}`}
        >
          Info
        </Link>
      </div>
    </nav>
  );
}
