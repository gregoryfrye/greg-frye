import { Arrow } from "@/app/components/ui/arrow";
import { CollectionCard } from "@/app/components/ui/collection-card";
import { Years } from "@/app/components/ui/years";
import { INLINE_LINK } from "@/app/components/ui/inline-link";
import { caseStudiesLive } from "@/lib/site";
import {
  COLLECTION_LABEL,
  getAllClients,
  getArtifactCardImage,
  getArtifactsByProject,
  getProjectCardImage,
  getProjectsByClient,
  getRolesByClient,
} from "@/lib/content";

/** Newest first: by end year ("Present" leads), then start year; undated work last. */
const span = (years?: string) => {
  const [start, end] = (years ?? "").split("–");
  const year = (part?: string) => (part === "Present" ? 9999 : Number.parseInt(part ?? "", 10) || 0);
  return { start: year(start), end: end ? year(end) : year(start) };
};

type Link = { href?: string; external: boolean };
/** A client's own case study once they're live; until then its site, or no link. */
const clientLink = (client: { slug: string; url?: string }): Link =>
  caseStudiesLive ? { href: `/work/${client.slug}`, external: false } : { href: client.url, external: Boolean(client.url) };

/**
 * The Work panel's lead: every project and artifact as a card, newest first, in one row that scrolls
 * sideways and snaps card by card. Same cards as the homepage; an artifact is half a project's width.
 */
function WorkRow({ clients }: { clients: ReturnType<typeof getAllClients> }) {
  const cards = clients.flatMap((client) =>
    getProjectsByClient(client.slug).flatMap((project) => {
      const image = getProjectCardImage(project);
      return [
        {
          key: project.fullSlug,
          small: false,
          card: {
            label: COLLECTION_LABEL.project,
            years: project.year ?? client.years,
            title: `${client.name} ${project.title}`,
            summary: project.summary,
            imageSrc: image ? `/content-images/clients/${client.slug}/projects/${project.slug}/images/${image}` : undefined,
            ...clientLink(client),
          },
        },
        ...getArtifactsByProject(client.slug, project.slug).map((artifact) => {
          const art = getArtifactCardImage(artifact);
          return {
            key: artifact.fullSlug,
            small: true,
            card: {
              label: COLLECTION_LABEL.artifact,
              size: "small" as const,
              years: artifact.year ?? project.year ?? client.years,
              title: artifact.title,
              summary: artifact.summary,
              imageSrc: art
                ? `/content-images/clients/${client.slug}/projects/${project.slug}/artifacts/${artifact.slug}/images/${art}`
                : undefined,
              ...(artifact.url ? { href: artifact.url, external: true } : clientLink(client)),
            },
          };
        }),
      ];
    }),
  );
  return (
    <ul aria-label="Projects" className="flex snap-x snap-mandatory items-start gap-gutter overflow-x-auto pb-block">
      {cards.map(({ key, small, card }) => (
        <li key={key} className={`flex shrink-0 snap-start ${small ? "w-1/3 sm:w-1/6 md:w-1/8" : "w-2/3 sm:w-1/3 md:w-1/4"}`}>
          <CollectionCard {...card} />
        </li>
      ))}
    </ul>
  );
}

/**
 * The Work panel: the project row, then every client, newest first, with its projects and artifacts under it. One ruled row
 * per client on the 12-column grid: years (2), the client and its work (6), its roles (4).
 */
export function WorkIndex() {
  const clients = getAllClients().sort(
    (a, b) => span(b.years).end - span(a.years).end || span(b.years).start - span(a.years).start,
  );

  return (
    <div className="flex flex-col gap-section">
    <WorkRow clients={clients} />
    <ol aria-label="All work" className="flex flex-col border-t border-border">
      {clients.map((client) => {
        const link = clientLink(client);
        const projects = getProjectsByClient(client.slug);
        const roles = getRolesByClient(client.slug).map((role) => `${role.title}, ${role.company}`);
        const work = projects.flatMap((project) => [
          {
            key: project.fullSlug,
            label: COLLECTION_LABEL.project,
            title: project.title,
            href: caseStudiesLive ? `/work/${client.slug}#project-${project.slug}` : undefined,
          },
          ...getArtifactsByProject(client.slug, project.slug).map((artifact) => ({
            key: artifact.fullSlug,
            label: COLLECTION_LABEL.artifact,
            title: artifact.title,
            href: artifact.url,
          })),
        ]);
        return (
          <li key={client.slug} className="grid grid-cols-4 gap-x-gutter gap-y-item border-b border-border py-block md:grid-cols-12">
            {client.years ? <Years years={client.years} className="type-caption text-ink md:col-span-2" /> : <span className="md:col-span-2" />}
            <div className="col-span-3 flex flex-col gap-item md:col-span-6">
              {link.href ? (
                <a href={link.href} className="group w-fit type-deck text-ink no-underline">
                  {client.name} <Arrow external={link.external} />
                </a>
              ) : (
                <span className="type-deck text-ink">{client.name}</span>
              )}
              <p className="type-body text-muted-home">{client.summary}</p>
              {work.length > 0 && (
                <ul className="flex flex-col gap-item type-caption">
                  {work.map((item) => (
                    <li key={item.key} className="flex gap-inline">
                      <span className="w-marker shrink-0 text-muted-home">{item.label}</span>
                      {item.href ? (
                        <a href={item.href} className={INLINE_LINK}>
                          {item.title}
                        </a>
                      ) : (
                        <span className="text-ink">{item.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {roles.length > 0 && (
              <p className="col-span-3 col-start-2 type-caption text-muted-home md:col-span-4 md:col-start-auto">{roles.join(" · ")}</p>
            )}
          </li>
        );
      })}
    </ol>
    </div>
  );
}
