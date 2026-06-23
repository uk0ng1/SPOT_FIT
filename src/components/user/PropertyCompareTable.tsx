import { MapPin } from 'lucide-react';
import { properties } from '../../data/userMockData';

type PropertyCompareTableProps = {
  selected: number;
  onSelect: (index: number) => void;
};

export function PropertyCompareTable({ selected, onSelect }: PropertyCompareTableProps) {
  return (
    <div className="property-table">
      <div className="table-head"><span>매물 정보</span><span>보증금</span><span>월세</span><span>관리비</span><span>면적</span><span>월 고정비</span><span>손익분기 매출</span><span>적합도</span></div>
      {properties.map((property, index) => (
        <button className={`property-row ${selected === index ? 'selected' : ''}`} key={property.name} onClick={() => onSelect(index)}>
          <div className={`store-photo photo-${property.rank}`} />
          <div className="property-info">
            <strong><span className={`rank-badge ${property.color}`}>{property.rank}</span>{property.name}</strong>
            <p>{property.location}</p>
            <small><MapPin size={15} /> 도보 {property.rank === 1 ? '2' : property.rank === 2 ? '3' : '5'}분</small>
          </div>
          <dl>
            <div><dt>보증금</dt><dd>{property.deposit}</dd></div>
            <div><dt>월세</dt><dd>{property.rent}</dd></div>
            <div><dt>관리비</dt><dd>{property.fee}</dd></div>
            <div><dt>면적</dt><dd>{property.size}</dd></div>
            <div><dt>월 고정비</dt><dd className="blue-text">{property.fixed}</dd></div>
            <div><dt>손익분기 매출</dt><dd>{property.sales}</dd></div>
          </dl>
          <div className={`fit-score ${property.color}`}>
            <b>{property.fit}점</b>
            <span>{property.status}</span>
          </div>
        </button>
      ))}
      <p className="footnote">* 월 고정비는 월세, 관리비, 예상 인건비를 포함한 추정치입니다.</p>
    </div>
  );
}
