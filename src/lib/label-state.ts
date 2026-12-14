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
