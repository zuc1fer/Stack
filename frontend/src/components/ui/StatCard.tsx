type StatCardProps = {
  label: string;
  value: string;
  tone?: "default" | "warning";
};


export function StatCard({ label, value, tone = "default" }: StatCardProps) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}
