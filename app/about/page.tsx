import type { Metadata } from "next";
import { InfoPanel } from "@/app/components/info/sections";

export const metadata: Metadata = { title: "About — Greg Frye" };

/**
 * The About page: the full Info spread as its own page (Approach, Working Together with prices, About,
 * portrait, timeline, clients), on the homepage's field. The Info panel shows the same pieces over any
 * page; this is the linkable, scrollable home for them while the page takes shape.
 */
export default function AboutPage() {
  return (
    <main data-canvas="home" className="mx-auto flex w-full max-w-wide flex-1 flex-col gap-20 px-gutter pt-40 pb-20">
      <h1 className="sr-only">About</h1>
      <InfoPanel />
    </main>
  );
}
