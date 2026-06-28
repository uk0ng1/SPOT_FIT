import { MapPin } from 'lucide-react';
import { properties } from '../data/mockData';

type PropertyCardProps = {
  property: (typeof properties)[number];
  selected?: boolean;
  onSelect?: () => void;
};

export function PropertyCard({ property, selected = false, onSelect }: PropertyCardProps) {
  return (
    <button className={`property-row ${selected ? 'selected' : ''}`} onClick={onSelect} type="button">
      <div className={`store-photo photo-${property.rank}`} />
      <div className="property-info">
        <strong><span className={`rank-badge ${property.color}`}>{property.rank}</span>{property.name}</strong>
        <p>{property.location}</p>
        <small><MapPin size={15} /> 조건 기반 입지 적합도</small>
      </div>
      <dl>
        <div><dt>보증금</dt><dd>{property.deposit}</dd></div>
        <div><dt>월세</dt><dd>{property.rent}</dd></div>
        <div><dt>관리비</dt><dd>{property.fee}</dd></div>
        <div><dt>면적</dt><dd>{property.size}</dd></div>
        <div><dt>월 고정비</dt><dd className="blue-text">{property.fixed}</dd></div>
      </dl>
      <div className={`fit-score ${property.color}`}>
        <b>{property.fit}점</b>
        <span>{property.status}</span>
      </div>
    </button>
  );
}
