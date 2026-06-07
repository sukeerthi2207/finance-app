export function Badge({ children, status }) {
  return <span className={`badge ${status?.toLowerCase?.() || ""}`}>{children}</span>;
}

export function DataTable({ headers, children }) {
  return (
    <div className="glass-panel table-panel">
      <table>
        <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function ModuleTitle({ label, title }) {
  return (
    <section className="module-title">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
    </section>
  );
}

export function GlassPanel({ title, children, wide }) {
  return (
    <article className={`glass-panel ${wide ? "wide" : ""}`}>
      {title && <h2>{title}</h2>}
      {children}
    </article>
  );
}
