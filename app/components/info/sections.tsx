import Link from "next/link";
import { Arrow } from "@/app/components/ui/arrow";
import { INLINE_LINK } from "@/app/components/ui/inline-link";
import { Years } from "@/app/components/ui/years";
import { getAllRoles, getClientList } from "@/lib/content";

/**
 * The Info pieces, shared by the About page (all of them) and the homepage hub (Approach). Labels in ink; text in the deck size, a step softer, with key phrases at full ink.
 */

export function Approach() {
  return (
    <section aria-labelledby="approach" className="flex flex-col gap-item">
      <h3 id="approach" className="type-label text-ink">Approach</h3>
      <p className="type-deck text-muted-home">
        Every engagement starts with <span className="text-ink">listening</span>: to a company&rsquo;s creators,
        crew, and community, to find the world they already share. From that I build{" "}
        <span className="text-ink">a simple, strong core</span>, drawing on art, anthropology, nature, history,
        philosophy, mythology, and the moment we&rsquo;re in, then test it against real decisions in weekly sprints.
        The goal is <span className="text-ink">a company that is what it says it is.</span>
      </p>
    </section>
  );
}

const FORMATS = [
  { name: "Brand", line: "Identity and narrative systems with a simple, strong core.", price: "$15–20k" },
  { name: "Web", line: "Websites, designed and built end to end.", price: "$20–25k" },
  { name: "Product", line: "Product design and prototyping, through to working software.", price: "$25–30k" },
];

export function WorkingTogether() {
  return (
    <section aria-labelledby="working-together" className="flex flex-col gap-item">
      <h3 id="working-together" className="type-label text-ink">Working Together</h3>
      <ul className="flex flex-col border-t border-border">
        {FORMATS.map((format) => (
          <li key={format.name} className="flex flex-col gap-item border-b border-border py-item">
            <div className="flex items-baseline justify-between gap-gutter type-deck text-ink">
              <span>{format.name}</span>
              <span className="whitespace-nowrap">from {format.price}</span>
            </div>
            <p className="type-body text-muted-home">{format.line}</p>
          </li>
        ))}
      </ul>
      <p className="type-body text-muted-home">
        Each project is a flat fee, with scope, deliverables, and timeline set up front, and worked in weekly sprints.
        Fractional leadership and embedded roles are scoped by the month.
      </p>
    </section>
  );
}

export function AboutText() {
  return (
    <section aria-labelledby="about" className="flex flex-col gap-item">
      <h3 id="about" className="type-label text-ink">About</h3>
      <p className="type-deck text-muted-home">
        I was raised by a single mother on Sesame Street, the Beatles, and hip hop, which may explain why I left the
        woods of New Hampshire{" "}
        <img src="/images/film/sm/000622630031.jpg" alt="Neon sneakers on moss" className="inline-photo" /> for
        Brooklyn&rsquo;s brownstones. I&rsquo;ve made music and traveled the world{" "}
        <img src="/images/film/sm/29510010.jpg" alt="Olive trees from above, long shadows on dirt" className="inline-photo" />.
        Now I&rsquo;m putting down roots{" "}
        <img src="/images/film/sm/000622630002.jpg" alt="Hen and chicks in the weeds by a wall" className="inline-photo" />:
        growing weed, tending a garden, and playing pickup soccer.
      </p>
    </section>
  );
}

export function Portrait({ className = "" }: { className?: string }) {
  return (
    // Needs the photographer's name as a credit before it goes live.
    <figure className={`flex flex-col gap-item ${className}`}>
      <img
        src="/images/portraits/greg-greenhouse.jpg"
        alt="Greg in an orange vest, standing among harvest bins in a greenhouse"
        className="w-full"
      />
      <figcaption className="type-caption text-muted-home">Hudson Cannabis, 2023.</figcaption>
    </figure>
  );
}

/** The jobs, one line each: years, then title and company, then where. */
export function Timeline() {
  const roles = getAllRoles();
  return (
    <ol aria-label="Roles" className="flex flex-col border-t border-border">
      {roles.map((role) => (
        <li key={role.slug} className="grid grid-cols-4 gap-x-gutter border-b border-border py-item type-caption">
          <Years years={role.years} className="text-ink" />
          <p className="col-span-2 text-ink">
            <span className="block">{role.title}</span>
            {role.companyUrl ? (
              <a href={role.companyUrl} className={INLINE_LINK}>
                {role.company}
              </a>
            ) : (
              role.company
            )}
          </p>
          <span className="text-muted-home">{role.location}</span>
        </li>
      ))}
    </ol>
  );
}

/** The client list, authored in content/client-list.mdx: A to Z, linking out where there's a site. */
export function ClientList() {
  const clients = getClientList();
  return (
    <p aria-label="Clients" className="type-caption text-muted-home">
      {clients.map((item, i) => (
        <span key={item.name}>
          {item.url ? (
            <a href={item.url} className={INLINE_LINK}>
              {item.name}
            </a>
          ) : (
            item.name
          )}
          {i < clients.length - 1 && ", "}
        </span>
      ))}
    </p>
  );
}

/**
 * The About page's spread (WIP). From lg: timeline and clients (4 of 12), the portrait (2), then
 * Approach, Working Together and About (6). md: two halves, the portrait under the text. Phones: text,
 * portrait, timeline.
 */
export function InfoPanel() {
  return (
    <div className="grid grid-cols-1 items-start gap-x-gutter gap-y-section md:grid-cols-2 lg:grid-cols-12">
      <div className="flex flex-col gap-section md:col-start-2 md:row-start-1 lg:col-span-6 lg:col-start-7">
        <Approach />
        <WorkingTogether />
        <AboutText />
      </div>
      <Portrait className="w-1/2 md:col-start-2 md:row-start-2 md:w-full lg:col-span-2 lg:col-start-5 lg:row-start-1" />
      <div className="flex flex-col gap-block md:col-start-1 md:row-span-2 md:row-start-1 lg:col-span-4 lg:col-start-1 lg:row-span-1">
        <Timeline />
        <ClientList />
      </div>
    </div>
  );
}

/**
 * The Info dropdown: the About page in brief, one sideways row at the dropdown's height. Portrait,
 * approach, formats and prices, then the way in to the full page.
 */
export function InfoPreview() {
  const tile = "flex h-full shrink-0 snap-start flex-col gap-item overflow-hidden border border-border p-inline";
  return (
    <ul aria-label="Info" className="flex h-full snap-x snap-mandatory gap-gutter overflow-x-auto overscroll-x-contain">
      <li className="h-full shrink-0 snap-start">
        <img
          src="/images/portraits/greg-greenhouse.jpg"
          alt="Greg in an orange vest, standing among harvest bins in a greenhouse"
          className="h-full w-auto"
        />
      </li>
      <li className={`${tile} aspect-5/4`}>
        <h3 className="type-label text-ink">Approach</h3>
        <p className="type-body text-muted-home">
          Every engagement starts with <span className="text-ink">listening</span> to a company&rsquo;s creators, crew,
          and community. From that I build <span className="text-ink">a simple, strong core</span> and test it in weekly
          sprints, toward <span className="text-ink">a company that is what it says it is.</span>
        </p>
      </li>
      <li className={`${tile} aspect-5/4`}>
        <h3 className="type-label text-ink">Working Together</h3>
        <ul className="flex flex-col border-t border-border">
          {FORMATS.map((format) => (
            <li key={format.name} className="flex items-baseline justify-between gap-gutter border-b border-border py-item type-body text-ink">
              <span>{format.name}</span>
              <span className="whitespace-nowrap text-muted-home">from {format.price}</span>
            </li>
          ))}
        </ul>
        <p className="type-caption text-muted-home">Flat fees, weekly sprints. Fractional roles by the month.</p>
      </li>
      <li className="h-full shrink-0 snap-start">
        <Link href="/about" className="group flex aspect-5/8 h-full flex-col justify-end border border-border p-inline no-underline">
          <span className="type-label text-ink underline decoration-transparent underline-offset-4 transition-colors motion-fast ease-standard group-hover:decoration-ink">
            More About Greg <Arrow />
          </span>
        </Link>
      </li>
    </ul>
  );
}
