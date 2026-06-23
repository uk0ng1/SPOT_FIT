import type { LucideIcon } from 'lucide-react';
import { Sparkline } from './Sparkline';

type StatCardProps = {
  label: string;
  value: string;
  delta: string;
  icon: LucideIcon;
  color: string;
  data: number[];
};

const colors: Record<string, string> = {
  blue: '#2563eb',
  mint: '#16b8b2',
  violet: '#7c5cff',
  green: '#22c55e',
  gray: '#94a3b8',
};

export function StatCard({ label, value, delta, icon: Icon, color, data }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className={`icon-tile ${color}`}><Icon size={25} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span className={delta.startsWith('▼') ? 'down' : ''}>{delta}</span>
      </div>
      <Sparkline data={data} color={colors[color] ?? colors.blue} />
    </article>
  );
}
