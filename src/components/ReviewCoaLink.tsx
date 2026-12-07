/** Public C.O.A. link for a product whose review is photo-only (no review card). */
export function ReviewCoaLink({
  coas,
}: {
  coas: { url: string; fileName: string | null }[];
}) {
  if (!coas.length) return null;
  return (
    <section className="mt-3 max-w-xl border border-line bg-panel-2 p-4 rounded-[14px]">
      <p className="text-[11px] uppercase tracking-[0.12em] text-gold">C.O.A.</p>
      <ul className="mt-2 space-y-1 text-sm">
        {coas.map((coa) => (
          <li key={coa.url}>
            <a
              href={coa.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:text-gold-bright underline"
            >
              View C.O.A.{coa.fileName ? ` (${coa.fileName})` : ""}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
