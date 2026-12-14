/**
 * Affiliate program note, in the founder's words.
 *
 * Replaces the former Bronze / Silver / Gold tier cards (removed at the
 * founder's request). The component name and `compact` prop are kept so the
 * homepage and /affiliate call sites stay unchanged. No tiers, rewards or
 * discounts are mentioned.
 */
export const AFFILIATE_PROGRAM_NOTE =
  "We're a newer company, so we're still figuring out how we'd like to structure the affiliate program. We want to do it correctly, and the first time. We're here, and we're building it.";

export function AffiliateTiers({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mt-4" : "mt-8"}>
      <p
        className={`rounded-xl border border-line bg-panel-2 p-5 text-cream leading-relaxed ${
          compact ? "text-base" : "text-lg"
        }`}
      >
        {AFFILIATE_PROGRAM_NOTE}
      </p>
    </div>
  );
}
