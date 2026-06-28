import type { LucideIcon } from 'lucide-react';

type StatCardProps = {
  label: string;
  value: string;
  delta: string;
  icon: LucideIcon;
  color: string;
  data: number[];
};

export function StatCard({ label, value, delta, icon: Icon, color }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className={`icon-tile ${color}`}><Icon size={25} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span className={delta.startsWith('▼') ? 'down' : ''}>{delta}</span>
      </div>
    </article>
  );
}
