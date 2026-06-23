import { ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type FeatureCardProps = {
  title: string;
  body: string;
  icon: LucideIcon;
  tone: string;
};

export function FeatureCard({ title, body, icon: Icon, tone }: FeatureCardProps) {
  return (
    <article className="feature-card">
      <div className={`feature-icon ${tone}`}><Icon size={43} /></div>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
      <ArrowRight size={29} />
    </article>
  );
}
