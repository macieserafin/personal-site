/** A row of small labels: tech and tags. */
export function Chips({ items }: { items: readonly string[] }) {
  return (
    <div className="chips">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}
