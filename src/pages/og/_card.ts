/**
 * The site's social cards (1200 × 630 PNGs) powered by Satori and Resvg.
 * Exports renderPageCard and renderSiteCard used by the static route builders.
 */
import { generateOgImage } from "@/lib/og";

export interface CardInput {
  title: string;
  section?: string;
  description?: string;
  badge?: string;
}

/**
 * Renders an OG card for a documentation page.
 */
export async function renderPageCard(input: CardInput): Promise<Uint8Array> {
  return generateOgImage({
    title: input.title,
    section: input.section,
    description: input.description,
    badge: input.badge,
  });
}

/**
 * Renders an OG card for the site or a landing page.
 */
export async function renderSiteCard(input: CardInput): Promise<Uint8Array> {
  return generateOgImage({
    title: input.title,
    description: input.description,
    section: input.section,
    badge: input.badge,
  });
}
