import type { ReactNode } from 'react';

type BadgeProps = {
  children: ReactNode;
  tone?: 'blue' | 'mint' | 'violet' | 'green' | 'gray';
};

export function Badge({ children, tone = 'blue' }: BadgeProps) {
  return <span className={`status-badge ${tone}`}>{children}</span>;
}
