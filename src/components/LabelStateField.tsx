import { LABEL_STATES, parseLabelState } from "@/lib/label-state";

export function LabelStateField({
  labelState,
  name = "labelState",
}: {
  labelState: string | null;
  name?: string;
}) {
  const confirmed = parseLabelState(labelState) ?? "";
  return (
    <label className="block text-sm">
      <span className="text-[11px] uppercase tracking-[0.16em] text-gold">Label state</span>
      <select
        name={name}
        defaultValue={confirmed}
        className="mt-1 w-full bg-panel border border-line px-3 py-2"
      >
        <option value="">Not confirmed</option>
        {LABEL_STATES.map((state) => (
          <option key={state.value} value={state.value}>
            {state.label}
          </option>
        ))}
      </select>
      <span className="block mt-1 text-xs text-muted">
        State printed on the package label. The Vault groups this product by this value, not the store.
      </span>
    </label>
  );
}
