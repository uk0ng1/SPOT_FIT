import { Eye, Heart, MessageSquare } from 'lucide-react';
import { Badge } from '../common/Badge';
import type { brokerProperties } from '../../data/brokerMockData';

type BrokerProperty = (typeof brokerProperties)[number];

export function BrokerPropertyCard({ property }: { property: BrokerProperty }) {
  return (
    <article className="broker-property-card">
      <div className={`store-photo photo-${property.id}`} />
      <div>
        <div className="broker-card-head">
          <strong>{property.name}</strong>
          <Badge tone={property.color === 'mint' ? 'mint' : property.color === 'violet' ? 'violet' : 'blue'}>{property.fit}점</Badge>
        </div>
        <p>{property.industry}</p>
        <dl>
          <div><dt>월세</dt><dd>{property.rent}</dd></div>
          <div><dt>보증금</dt><dd>{property.deposit}</dd></div>
        </dl>
        <div className="mini-metrics">
          <span><Eye size={15} />{property.views}</span>
          <span><Heart size={15} />{property.saves}</span>
          <span><MessageSquare size={15} />{property.inquiries}</span>
        </div>
      </div>
    </article>
  );
}
