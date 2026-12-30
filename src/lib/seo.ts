import type { Metadata } from "next";
import { pages, card, type Path } from "../content/search";
import { profiles } from "../content/published";

export const origin = process.env.SITE_RELEASE_ORIGIN || "";
export const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Lohith Annaram",
  homeLocation: { "@type": "City", name: "Hyderabad" },
  sameAs: profiles.map(profile => profile.href),
  ...(origin && { url: origin + "/" }),
};

export function metadataFor(path: Path, variant = false): Metadata {
  const { title, description } = pages[path];
  const { path: image, alt } = card(path);
  const url = origin + path;
  const images = [{ url: origin + image, width: 1200, height: 630, alt }];
  return {
    title, description,
    robots: { index: Boolean(origin) && !variant, follow: Boolean(origin) },
    ...(origin && { alternates: { canonical: url } }),
    openGraph: {
      title, description, type: "website", siteName: "In the Making",
      ...(origin && { url, images }),
    },
    twitter: { card: "summary_large_image", title, description, ...(origin && { images }) },
  };
}
