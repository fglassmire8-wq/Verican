/**
 * Hand-picked FEATURED reviews for the homepage Affiliate Program box.
 *
 * Ordered list, shown left to right (stacked on phones). To change the picks,
 * edit this list only:
 *   - slug:  the product slug (/product/<slug>)
 *   - photo: file name of the FLOWER photo to show on the card (matched against
 *            the review's photos by file name; it does not change any review's
 *            own photo order, and the label stays the cover everywhere else).
 *
 * Everything else on a card (product name, brand, rating, review text,
 * dispensary, batch ID, C.O.A. link) is read from the database as-is.
 * A slug that is not in the database is skipped; there are no placeholders.
 */
export type FeaturedPick = { slug: string; photo: string };

export const HOMEPAGE_FEATURED: readonly FeaturedPick[] = [
  { slug: "max-ac", photo: "nug-in-palm.jpg" },
  { slug: "mx-fln-indica-14g", photo: "02.jpg" },
  { slug: "funk-bomb-premium-smalls-14g-sativa", photo: "02.jpg" },
];

export const HOMEPAGE_FEATURED_SLUGS: readonly string[] = HOMEPAGE_FEATURED.map((pick) => pick.slug);
