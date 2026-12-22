import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { ReviewThumbCard } from "@/components/ReviewThumbCard";
import { PRODUCT_CATEGORIES, parseCategory } from "@/lib/categories";
import { LABEL_STATES, labelStateSlug, parseLabelState } from "@/lib/label-state";
import { prisma } from "@/lib/prisma";
import { canonicalAlternates } from "@/lib/seo";

const REVIEWS_TITLE = "The Vault";
const REVIEWS_DESCRIPTION =
  "Every approved public review on Green Vault, newest first. Browse flower, vape, and edible reviews grouped by the state printed on the product label. Independent 21+ opinions. Not a store.";

export const metadata = {
  title: REVIEWS_TITLE,
  description: REVIEWS_DESCRIPTION,
  alternates: canonicalAlternates("/reviews"),
  openGraph: {
    title: `${REVIEWS_TITLE} · Green Vault`,
    description: REVIEWS_DESCRIPTION,
  },
  twitter: {
    title: `${REVIEWS_TITLE} · Green Vault`,
    description: REVIEWS_DESCRIPTION,
  },
};
export const dynamic = "force-dynamic";

type StateScope = "nj" | "pa" | "unconfirmed" | null;

function parseScope(input: unknown): StateScope {
  const raw = String(input ?? "").trim().toLowerCase();
  if (raw === "unconfirmed") return "unconfirmed";
  const state = parseLabelState(raw);
  return state ? (labelStateSlug(state) as "nj" | "pa") : null;
}

function reviewsHref(scope: StateScope, categorySlug?: string) {
  const params = new URLSearchParams();
  if (scope) params.set("state", scope);
  if (categorySlug) params.set("category", categorySlug);
  const query = params.toString();
  return query ? `/reviews?${query}` : "/reviews";
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; state?: string }>;
}) {
  const { category: categoryParam = "", state: stateParam = "" } = await searchParams;
  const selected = parseCategory(categoryParam);
  const scope = parseScope(stateParam);

  const reviews = await prisma.review.findMany({
    where: { status: "APPROVED" },
    include: {
      photos: { orderBy: { sortOrder: "asc" }, take: 1 },
      product: { include: { brand: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // State = the state printed on the product label (Product.labelState); null = not confirmed.
  const scopeOf = (review: (typeof reviews)[number]): "nj" | "pa" | "unconfirmed" => {
    const state = parseLabelState(review.product.labelState);
    return state ? (labelStateSlug(state) as "nj" | "pa") : "unconfirmed";
  };
  const inScope = (review: (typeof reviews)[number]) => !scope || scopeOf(review) === scope;
  const inCategory = (review: (typeof reviews)[number]) =>
    !selected || review.product.category === selected.value;

  // Category chips count within the chosen state; state chips count within the chosen category.
  const scoped = reviews.filter(inScope);
  const counts = Object.fromEntries(
    PRODUCT_CATEGORIES.map((item) => [
      item.value,
      scoped.filter((review) => review.product.category === item.value).length,
    ]),
  ) as Record<string, number>;
  const byCategory = reviews.filter(inCategory);
  const stateCount = (key: "nj" | "pa" | "unconfirmed") =>
    byCategory.filter((review) => scopeOf(review) === key).length;
  const unconfirmedTotal = reviews.filter((review) => scopeOf(review) === "unconfirmed").length;

  const coverByProduct = new Map<string, (typeof reviews)[number]["photos"][number]>();
  for (const review of reviews) {
    const cover = review.photos[0];
    if (cover && !coverByProduct.has(review.product.slug)) {
      coverByProduct.set(review.product.slug, cover);
    }
  }

  const sections: { key: "nj" | "pa" | "unconfirmed"; title: string; note?: string }[] = [
    ...LABEL_STATES.map((state) => ({
      key: labelStateSlug(state.value) as "nj" | "pa",
      title: state.label,
    })),
    ...(unconfirmedTotal > 0
      ? [
          {
            key: "unconfirmed" as const,
            title: "State not confirmed",
            note: "The label photo doesn\u2019t clearly show a state yet.",
          },
        ]
      : []),
  ].filter((section) => !scope || section.key === scope);

  const totalShown = sections.reduce(
    (sum, section) => sum + byCategory.filter((r) => scopeOf(r) === section.key).length,
    0,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
      <h1 className="font-display text-4xl">The Vault</h1>
      <p className="mt-3 text-muted max-w-2xl">
        Every approved, public review on Green Vault, newest first. Products are grouped by the
        state printed on their label.
      </p>

      <nav className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filter reviews by state">
        <span className="mr-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">State</span>
        <FilterChip
          href={reviewsHref(null, selected?.slug)}
          label="Both"
          count={byCategory.length}
          active={!scope}
        />
        {LABEL_STATES.map((state) => {
          const key = labelStateSlug(state.value) as "nj" | "pa";
          return (
            <FilterChip
              key={state.value}
              href={reviewsHref(key, selected?.slug)}
              label={state.label}
              count={stateCount(key)}
              active={scope === key}
            />
          );
        })}
        {unconfirmedTotal > 0 ? (
          <FilterChip
            href={reviewsHref("unconfirmed", selected?.slug)}
            label="Not confirmed"
            count={stateCount("unconfirmed")}
            active={scope === "unconfirmed"}
          />
        ) : null}
      </nav>

      <nav className="mt-3 flex flex-wrap items-center gap-2" aria-label="Filter reviews by category">
        <span className="mr-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Type</span>
        <FilterChip href={reviewsHref(scope)} label="All" count={scoped.length} active={!selected} />
        {PRODUCT_CATEGORIES.map((item) => (
          <FilterChip
            key={item.value}
            href={reviewsHref(scope, item.slug)}
            label={item.label}
            count={counts[item.value] ?? 0}
            active={selected?.value === item.value}
          />
        ))}
      </nav>

      <div className="mt-8 space-y-12">
        {reviews.length === 0 ? (
          <EmptyState title="No reviews here yet">
            Be the first.{" "}
            <Link href="/portal/submit" className="text-gold hover:text-gold-bright underline">
              Submit a review
            </Link>
            . Green Vault does not add products on its own.
          </EmptyState>
        ) : (
          sections.map((section) => {
            const items = byCategory.filter((review) => scopeOf(review) === section.key);
            return (
              <section key={section.key} id={section.key} aria-labelledby={`state-${section.key}`}>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3">
                  <h2 id={`state-${section.key}`} className="font-display text-2xl sm:text-3xl">
                    {section.title}
                  </h2>
                  <span className="text-sm tabular-nums text-muted">
                    {items.length} {items.length === 1 ? "review" : "reviews"}
                    {selected ? ` · ${selected.label}` : ""}
                  </span>
                  {section.note ? <span className="text-sm text-muted">{section.note}</span> : null}
                </div>
                {items.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">
                    {selected
                      ? `No ${selected.label.toLowerCase()} reviews from ${section.title} yet.`
                      : `No reviews from ${section.title} yet.`}{" "}
                    {selected ? (
                      <Link
                        href={reviewsHref(scope)}
                        className="text-gold hover:text-gold-bright underline"
                      >
                        Show all types
                      </Link>
                    ) : null}
                  </p>
                ) : (
                  <div className="review-preview-grid mt-5">
                    {items.map((review, index) => {
                      const photo = review.photos[0] ?? null;
                      const fallback = coverByProduct.get(review.product.slug) ?? null;
                      return (
                        <ReviewThumbCard
                          key={review.id}
                          number={index + 1}
                          slug={review.product.slug}
                          strain={review.product.strain}
                          brand={review.product.brand.name}
                          category={review.product.category}
                          photo={photo}
                          fallbackPhoto={photo ? null : fallback}
                          notes={review.notes}
                          priority={section.key === sections[0].key && index < 6}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })
        )}
        {reviews.length > 0 && totalShown === 0 && sections.length === 0 ? (
          <p className="text-muted">Nothing here yet.</p>
        ) : null}
      </div>
    </div>
  );
}

function FilterChip({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
        active
          ? "border-gold bg-gold text-ink"
          : "border-line bg-panel text-cream hover:bg-panel-2 hover:border-gold"
      }`}
    >
      <span>{label}</span>
      <span
        className={`rounded-full px-1.5 text-xs tabular-nums ${
          active ? "bg-white/20 text-ink" : "bg-panel-2 text-muted"
        }`}
      >
        {count}
      </span>
    </Link>
  );
}
