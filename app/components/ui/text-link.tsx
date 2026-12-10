import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./arrow";

/** A label-sized link with a trailing arrow ("More Information →"). */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^(https?:\/\/|mailto:)/.test(href);
  const className =
    "type-label text-ink underline decoration-transparent underline-offset-4 transition-colors motion-fast ease-standard hover:decoration-ink";
  const body = (
    <>
      {children} <Arrow external={external} />
    </>
  );
  // External links and the in-page Work panel (#work) are plain anchors: a hash change has to reach the
  // browser so the panel opens.
  return external || href.startsWith("#") ? (
    <a href={href} className={className}>
      {body}
    </a>
  ) : (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}
