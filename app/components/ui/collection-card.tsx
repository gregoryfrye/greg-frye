import { Tag } from "./tag";
import Link from "next/link";
import { Arrow } from "./arrow";
import { Years } from "./years";

export type CollectionCardData = {
  key: string;
  /** Collection label, e.g. "Client", "Artifact" (COLLECTION_LABEL). */
  label: string;
  years?: string;
  title: string;
  summary: string;
  imageSrc?: string;
  href?: string;
  external?: boolean;
  /**
   * Set by the card's type: "small" for artifacts (one column), medium (the
   * default) for projects, "large" for clients (half the row from md).
   */
  size?: "small" | "large";
  /** In a fixed-height row (the nav's dropdown): fill the height, the image cropped to what's left. */
  fill?: boolean;
};

/**
 * A card for anything pulled onto the homepage, from any level of the
 * content model: boxed collection label, date top right (recency), image at
 * its natural height, title with an arrow. Hugs its content. A small card (an artifact) is half as wide;
 * the tag is tight enough that its date still fits beside the label, and wraps under it if not.
 */
export function CollectionCard({ label, years, title, summary, imageSrc, href, external, size, fill }: Omit<CollectionCardData, "key">) {
  const small = size === "small";
  const body = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-item">
        <Tag>{label}</Tag>
        {years && <Years years={years} className="whitespace-nowrap text-right type-caption text-ink" />}
      </div>
      {imageSrc ? (
        // Plain <img>: natural aspect ratio, served at size by the content-images route.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageSrc} alt="" loading="lazy" decoding="async" className={fill ? "min-h-0 w-full flex-1 bg-placeholder object-cover" : "h-auto w-full bg-placeholder"} />
      ) : (
        <p className={`type-body text-muted ${fill ? "min-h-0 flex-1 overflow-hidden" : ""}`}>{summary}</p>
      )}
      <span className="shrink-0 type-label text-ink underline decoration-transparent underline-offset-4 transition-colors motion-fast ease-standard group-hover:decoration-ink">
        {title} <Arrow external={external} />
      </span>
    </>
  );
  // On the homepage's doubled grid (2 / 4 / 6): small spans one column, medium two, large the full row
  // on tablets (4) and half the row (3) from md.
  const span = fill ? "h-full w-full" : small ? "col-span-1" : size === "large" ? "col-span-2 sm:col-span-4 md:col-span-3" : "col-span-2";
  const className = `group flex flex-col gap-inline border border-border p-inline no-underline ${span}`;
  if (href && external) return <a href={href} className={className}>{body}</a>;
  if (href) return <Link href={href} className={className}>{body}</Link>;
  return <div className={className}>{body}</div>;
}
