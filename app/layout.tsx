import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { Footer } from "@/app/components/footer";
import { ContactField } from "@/app/components/modules/contact-field";
import { Nav } from "@/app/components/nav";
import { Panels } from "@/app/components/panels";
import { WorkPreview } from "@/app/components/work-index";
import { InfoPreview } from "@/app/components/info/sections";
import { getClientLeadImageUrl, validateContentGraph } from "@/lib/content";
import { contactEmail, isPublicHost } from "@/lib/site";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const host = (await headers()).get("host");
  const description =
    "A world-building Creative Technologist with 20 years cultivating belief and resonance in company cultures, product ecosystems, brand experiences, and marketing functions.";
  // Placeholder share image until a designed one exists: the lead Hudson image.
  const shareImage = getClientLeadImageUrl("hudson-cannabis");
  return {
    metadataBase: new URL(`https://${host ?? "gregfrye.us"}`),
    title: "Greg Frye",
    description,
    openGraph: {
      type: "website",
      siteName: "Greg Frye",
      title: "Greg Frye",
      description,
      ...(shareImage ? { images: [shareImage] } : {}),
    },
    twitter: { card: "summary_large_image" },
    // Review hosts (wip., *.vercel.app, local) stay out of search results.
    ...(isPublicHost(host) ? {} : { robots: { index: false, follow: false } }),
  };
}

validateContentGraph();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a
          href="#content"
          className="sr-only z-20 bg-canvas px-gutter py-nav text-body text-ink focus:not-sr-only focus:fixed focus:top-0 focus:left-0"
        >
          Skip to content
        </a>
        <Nav />
        <div id="content" tabIndex={-1} className="flex flex-1 flex-col">
          {children}
        </div>
        <Footer />
        <ContactField email={contactEmail} />
        <Panels work={<WorkPreview />} info={<InfoPreview />} />
      </body>
    </html>
  );
}
