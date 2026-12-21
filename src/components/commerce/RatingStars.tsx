export function RatingStars({ sum, count }: { sum: number; count: number }) {
  if (count === 0) return <span className="text-sm text-muted">Sin opiniones</span>;
  const average = sum / count;
  const full = Math.round(average);
  return (
    <span className="text-sm" aria-label={`${average.toFixed(1)} de 5, ${count} opiniones`}>
      <span aria-hidden="true" className="text-accent">{"★".repeat(full)}{"☆".repeat(5 - full)}</span> ({count})
    </span>
  );
}
