export function BarList({ title, rows }: { title: string; rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="card">
      <h2 className="mb-3 text-lg">{title}</h2>
      {rows.length === 0 && <p className="text-muted">Todavía no hay datos.</p>}
      <ul className="grid gap-2.5">
        {rows.map((row) => (
          <li key={row.label} className="text-sm">
            <div className="flex justify-between gap-3"><span>{row.label}</span><span>{row.value}</span></div>
            <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-raised">
              <div className="h-2 rounded-full bg-accent" style={{ width: `${(row.value / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
