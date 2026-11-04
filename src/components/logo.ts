/**
 * The site's logo, drawn once for every place it appears: the header and the
 * docs layout (Logo.astro) and the social cards (src/pages/og/_card.ts).
 * Replace the drawing here to rebrand them all. Keep it a single-colour
 * mark; each place fills it with its own text colour.
 */
export const logo = {
  /** The drawing's box; callers size it by height and keep the ratio. */
  width: 100,
  height: 100,
  paths: [
    "M 50 8 L 85 28.2 L 50 47.5 L 15 28.2 Z",
    "M 15 34 L 47 52.5 L 47 90 L 15 71.5 Z",
    "M 53 52.5 L 85 34 L 85 49 L 53 67.5 Z",
    "M 53 73.5 L 85 55 L 85 71.5 L 53 90 Z",
  ],
};
