/** State printed on a product's LABEL (not the dispensary or store location). */
export const LABEL_STATES = [
  { value: "NJ", label: "New Jersey", slug: "nj" },
  { value: "PA", label: "Pennsylvania", slug: "pa" },
] as const;

export type LabelStateValue = (typeof LABEL_STATES)[number]["value"];

export function parseLabelState(input: unknown): LabelStateValue | null {
  if (input == null) return null;
  const key = String(input).trim().toLowerCase();
  return LABEL_STATES.find((s) => s.slug === key || s.value.toLowerCase() === key)?.value ?? null;
}

/** "NJ" | "PA" | null (null = label state not confirmed). */
export function normalizeLabelState(input: string | null | undefined): LabelStateValue | null {
  return parseLabelState(input);
}

export function labelStateName(value: string | null | undefined): string | null {
  const v = parseLabelState(value);
  return LABEL_STATES.find((s) => s.value === v)?.label ?? null;
}

export function labelStateSlug(value: LabelStateValue): string {
  return LABEL_STATES.find((s) => s.value === value)!.slug;
}

const UNCONFIRMED_KEYS = new Set(["", "unconfirmed", "not confirmed", "not-confirmed", "unknown"]);

export type LabelStateUpdateResult =
  | { ok: true; labelState: LabelStateValue | null }
  | { ok: false; error: string };

/**
 * Parse an owner-submitted label state. Empty / "Not confirmed" clears it.
 * Only NJ, PA, or not confirmed are accepted.
 */
export function parseLabelStateUpdate(input: unknown): LabelStateUpdateResult {
  if (input == null) return { ok: true, labelState: null };
  const raw = String(input).trim();
  if (UNCONFIRMED_KEYS.has(raw.toLowerCase())) return { ok: true, labelState: null };
  const parsed = parseLabelState(raw);
  if (!parsed) {
    return { ok: false, error: "Choose Not confirmed, New Jersey, or Pennsylvania." };
  }
  return { ok: true, labelState: parsed };
}
