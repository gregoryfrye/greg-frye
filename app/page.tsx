import { CollectionCard, type CollectionCardData } from "@/app/components/ui/collection-card";
import { NumberedList } from "@/app/components/ui/numbered-list";
import { TextLink } from "@/app/components/ui/text-link";
import { Years } from "@/app/components/ui/years";
import { INLINE_LINK } from "@/app/components/ui/inline-link";
import { Globe } from "@/app/components/ui/globe";
import { caseStudiesLive } from "@/lib/site";
import { getMoonPhaseName } from "@/lib/moon";
import { getKingstonWeather } from "@/lib/weather";
import {
  COLLECTION_LABEL,
  getActiveItems,
  getAllRoles,
  getArtifactCardImage,
  getClientImages,
  getClientList,
  getCurrentRole,
  getFeaturedOnHome,
  getProjectCardImage,
  getSkillBySlug,
  getSkillCardImage,
  type FeaturedEntity,
} from "@/lib/content";

/** Alphabetize names the way a shelf does: a leading "The" doesn't count. */

/** Where a client's work links: its case study, or its own site while case studies are in revision. */
function clientLink(client: { slug: string; url?: string }): { href?: string; external: boolean } {
  if (caseStudiesLive || !client.url) return { href: caseStudiesLive ? `/work/${client.slug}` : undefined, external: false };
  return { href: client.url, external: true };
}

function toCardData(item: FeaturedEntity): CollectionCardData | null {
  switch (item.kind) {
    case "client": {
      const image = getClientImages(item.client.slug)[0];
      return {
        key: `client:${item.client.slug}`,
        label: COLLECTION_LABEL.client,
        years: item.client.years,
        title: item.client.name,
        summary: item.client.summary,
        size: "large",
        ...clientLink(item.client),
        imageSrc: image ? `/content-images/clients/${item.client.slug}/images/${image}` : undefined,
      };
    }
    case "project": {
      if (!item.client) return null;
      const image = getProjectCardImage(item.project);
      return {
        key: `project:${item.client.slug}/${item.project.slug}`,
        label: COLLECTION_LABEL.project,
        years: item.project.year ?? item.client.years,
        title: `${item.client.name} ${item.project.title}`,
        summary: item.project.summary,
        ...clientLink(item.client),
        imageSrc: image
          ? `/content-images/clients/${item.client.slug}/projects/${item.project.slug}/images/${image}`
          : undefined,
      };
    }
    case "skill": {
      const image = getSkillCardImage(item.skill);
      return {
        key: `skill:${item.skill.slug}`,
        label: COLLECTION_LABEL.skill,
        title: item.skill.name,
        summary: item.skill.summary,
        href: `/skills/${item.skill.slug}`,
        imageSrc: image ? `/content-images/skills/${item.skill.slug}/images/${image}` : undefined,
      };
    }
    case "artifact": {
      if (!item.client) return null;
      const image = getArtifactCardImage(item.artifact);
      return {
        key: `artifact:${item.artifact.fullSlug}`,
        label: COLLECTION_LABEL.artifact,
        size: "small",
        years: item.artifact.year,
        title: item.artifact.title,
        summary: item.artifact.summary,
        ...(item.artifact.url ? { href: item.artifact.url, external: true } : clientLink(item.client)),
        imageSrc: image
          ? `/content-images/clients/${item.artifact.client}/projects/${item.artifact.project}/artifacts/${item.artifact.slug}/images/${image}`
          : undefined,
      };
    }
    case "study": {
      if (!item.client) return null;
      return {
        key: `study:${item.study.slug}`,
        label: COLLECTION_LABEL.study,
        title: item.study.title,
        summary: item.study.summary,
        ...clientLink(item.client),
      };
    }
  }
}

const withoutKey = ({ key: _key, ...card }: CollectionCardData) => card;

// Hourly, so the weather and moon in the hero stay current.
export const revalidate = 3600;

export default async function Home() {
  const weather = await getKingstonWeather();
  const currentRole = getCurrentRole();
  const roles = getAllRoles();

  // One row of work: the latest (Active) first, then the featured picks.
  const latest: CollectionCardData[] = getActiveItems().map((item) => ({
    key: item.key,
    label: COLLECTION_LABEL[item.kind],
    years: item.years,
    title: item.title,
    summary: item.summary,
    imageSrc: item.imageSrc,
    href: item.href,
    external: item.external,
    ...(item.kind === "artifact" ? { size: "small" as const } : item.kind === "client" ? { size: "large" as const } : {}),
  }));
  const featured = getFeaturedOnHome()
    .map(toCardData)
    .filter((card): card is CollectionCardData => card !== null);
  const seen = new Set<string>();
  // Newest first: by end year ("Present" leads), then start year. Size comes from the card's type.
  const span = (years?: string) => {
    const [start, end] = (years ?? "").split("–");
    const year = (part?: string) => (part === "Present" ? 9999 : Number.parseInt(part ?? "", 10) || 0);
    return { start: year(start), end: end ? year(end) : year(start) };
  };
  const cards = [...latest, ...featured]
    .filter((card) => !seen.has(card.key) && seen.add(card.key))
    .sort((a, b) => span(b.years).end - span(a.years).end || span(b.years).start - span(a.years).start);

  const allClients = getClientList();

  const services = (currentRole?.skills ?? [])
    .map((slug) => getSkillBySlug(slug))
    .filter((skill): skill is NonNullable<typeof skill> => skill !== null)
    .map((skill) => ({ label: skill.name, href: `/skills/${skill.slug}` }));

  return (
    <main data-canvas="home" className="mx-auto flex w-full max-w-wide flex-1 flex-col gap-20 px-gutter pt-40 pb-20">
      <section className="grid grid-cols-1 items-start gap-gutter sm:grid-cols-12">
        <div className="sm:col-span-6 md:col-span-8">
          <h1 className="type-headline-alt text-ink">
            A world-building Creative Technologist with 20 years cultivating belief and resonance in company
            cultures, product ecosystems, brand experiences, and marketing functions.
          </h1>
          <p className="mt-block max-w-hero type-deck text-muted-home">
            Currently a <span className="text-ink">Fractional Creative Director &amp; Design Engineer</span>, serving
            mission-driven clients locally and worldwide from a brick bungalow in Kingston, NY. I work with founders,
            executives, artists, and innovators who need creative leadership and execution.
          </p>
          <div className="mt-block">
            <TextLink href="/#info">More Information</TextLink>
          </div>
        </div>
        {/* Column 5 at lg: where and when (the globe turning with the day, today's conditions in Kingston).
            Below lg (fewer than six columns of content) it moves under the headline and services: globe and
            conditions are one unit filling one column of the card grid (the whole width on phones, a half from
            sm, a third from md), the globe stretching over the left and the conditions on the right at their
            natural width. The film frame lives in the About block that opens Info. */}
        <div className="order-last col-span-full grid grid-cols-1 gap-gutter sm:grid-cols-12 lg:order-none lg:col-span-2 lg:col-start-9 lg:flex lg:flex-col">
          <div className="flex items-center gap-gutter sm:col-span-6 md:col-span-4 lg:flex-col lg:items-start">
            <Globe className="aspect-[2/1] w-full min-w-0 flex-1 lg:flex-none" />
            <p className="shrink-0 whitespace-nowrap type-caption text-ink">
              {/* Location, weather and moon each lead with a plain text glyph, so they line up as one set. */}
              <span aria-hidden="true">⊙</span> Kingston, NY
              {weather && (
                <>
                  <br />
                  ☼ {weather.temperature}°F, {weather.conditions}
                </>
              )}
              <br />☾ {getMoonPhaseName()}
            </p>
          </div>
        </div>
        {services.length > 0 && (
          // Beside the headline from sm up, 50/50 over the 2-up cards, 8/4 over the 3-up; column 6 at lg; the globe takes column 5
          <NumberedList items={services} label="Services" numbered={false} className="sm:col-span-6 md:col-span-4 lg:col-span-2 lg:col-start-11" />
        )}
      </section>

      {cards.length > 0 && (
        <section id="work" aria-labelledby="work-heading" className="scroll-mt-40">
          <h2 id="work-heading" className="sr-only">
            Work
          </h2>
          {/* Cards run newest first. Size follows the content model on a doubled grid (2 / 4 / 6): an artifact
                is small (one column), a project medium (two), a client large (half the row). */}
          <div className="grid grid-cols-2 items-start gap-gutter sm:grid-cols-4 md:grid-cols-6">
            {cards.map((card) => (
              <CollectionCard key={card.key} {...withoutKey(card)} />
            ))}
          </div>
        </section>
      )}

      <section id="info" aria-labelledby="info-heading" className="scroll-mt-40">
        <h2 id="info-heading" className="sr-only">
          Info
        </h2>
        {/* Info is a spread: the timeline and client list on the left, the bio large on the right with film
            frames set into its lines. Half and half from md; from lg the timeline takes a third (4 of 12),
            a portrait with a caption takes the next sixth, and the bio takes the right half. At md the
            portrait sits under the bio. On phones: bio, portrait, timeline. */}
        <div className="grid grid-cols-1 items-start gap-x-gutter gap-y-section md:grid-cols-2 lg:grid-cols-12">
          {/* Draft bio: Greg to rewrite in his own words. Key phrases at full ink, the rest a step softer. */}
          {/* About, in three parts after dmcg.co's About page: how Greg works, the formats with starting
              prices, and where he comes from. Labels in ink, text in the deck size. */}
          <div className="flex flex-col gap-section md:col-start-2 md:row-start-1 lg:col-span-6 lg:col-start-7">
            <section aria-labelledby="approach" className="flex flex-col gap-item">
              <h3 id="approach" className="type-label text-ink">Approach</h3>
              <p className="type-deck text-muted-home">
                Every engagement starts with <span className="text-ink">listening</span>: to a company&rsquo;s
                creators, crew, and community, to find the world they already share. From that I build{" "}
                <span className="text-ink">a simple, strong core</span>, drawing on art, anthropology, nature,
                history, philosophy, mythology, and the moment we&rsquo;re in, then test it against real decisions in
                weekly sprints. The goal is{" "}
                <span className="text-ink">a company that is what it says it is.</span>
              </p>
            </section>

            <section aria-labelledby="working-together" className="flex flex-col gap-item">
              <h3 id="working-together" className="type-label text-ink">Working Together</h3>
              <ul className="flex flex-col border-t border-border">
                {[
                  { name: "Brand", line: "Identity and narrative systems with a simple, strong core.", price: "$15–20k" },
                  { name: "Web", line: "Websites, designed and built end to end.", price: "$20–25k" },
                  { name: "Product", line: "Product design and prototyping, through to working software.", price: "$25–30k" },
                ].map((format) => (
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
                Each project is a flat fee, with scope, deliverables, and timeline set up front, and worked in weekly
                sprints. Fractional leadership and embedded roles are scoped by the month.
              </p>
            </section>

            <section aria-labelledby="about" className="flex flex-col gap-item">
              <h3 id="about" className="type-label text-ink">About</h3>
              <p className="type-deck text-muted-home">
                I was raised by a single mother on Sesame Street, the Beatles, and hip hop, which may explain why I
                left the woods of New Hampshire{" "}
                <img src="/images/film/sm/000622630031.jpg" alt="Neon sneakers on moss" className="inline-photo" /> for
                Brooklyn&rsquo;s brownstones. I&rsquo;ve made music and traveled the world{" "}
                <img src="/images/film/sm/29510010.jpg" alt="Olive trees from above, long shadows on dirt" className="inline-photo" />.
                Now I&rsquo;m putting down roots{" "}
                <img src="/images/film/sm/000622630002.jpg" alt="Hen and chicks in the weeds by a wall" className="inline-photo" />:
                growing weed, tending a garden, and playing pickup soccer.
              </p>
            </section>
          </div>
          {/* Needs the photographer's name as a credit before it goes live. */}
          <figure className="flex w-1/2 flex-col gap-item md:col-start-2 md:row-start-2 md:w-full lg:col-span-2 lg:col-start-5 lg:row-start-1">
            <img src="/images/portraits/greg-greenhouse.jpg" alt="Greg in an orange vest, standing among harvest bins in a greenhouse" className="w-full" />
            <figcaption className="type-caption text-muted-home">Hudson Cannabis, 2023.</figcaption>
          </figure>
          {/* The timeline: the jobs, one line each. Years, then title and company, then where. The work itself
              lives in the cards above. */}
          <div className="flex flex-col gap-block md:col-start-1 md:row-span-2 md:row-start-1 lg:col-span-4 lg:col-start-1 lg:row-span-1">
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
          {/* The client list, authored in content/client-list.mdx: A to Z, linking out where there's a site. */}
          <p aria-label="Clients" className="type-caption text-muted-home">
            {allClients.map((item, i) => (
              <span key={item.name}>
                {item.url ? (
                  <a href={item.url} className={INLINE_LINK}>
                    {item.name}
                  </a>
                ) : (
                  item.name
                )}
                {i < allClients.length - 1 && ", "}
              </span>
            ))}
          </p>
          </div>
        </div>
      </section>

    </main>
  );
}
